"""
Engine V23 Default Emotional Audio & Word-Timing Pipeline
-------------------------------------------------------
Default Voice Engine: Gemini 3.8 Flash TTS (`gemini-3.8-flash-tts`, voice="Puck")
- Uses per-line emotional `speech_metadata` acting styles so narrations sound genuinely human,
  expressive, and matched to the scene emotion (Turkish, English, or any language).
- Includes rate-limit safe spacing, 429 backoff + `gemini-3.8-flash-lite-tts` fallback,
  and graceful `edge-tts` fallback only if `GEMINI_API_KEY` is unset.
- Broadcast -14 LUFS loudnorm, 60fps mouth-open RMS envelope extraction & master WAV mixing.
"""
import asyncio
import base64
import json
import math
import os
import struct
import subprocess
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path
from typing import Any
import edge_tts

GEMINI_TTS_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions"
DEFAULT_GEMINI_VOICE = "Puck"


def extract_rms_60fps(wav_path: Path, fps: int = 60) -> list[float]:
    with wave.open(str(wav_path), "rb") as wf:
        sr = wf.getframerate()
        nch = wf.getnchannels()
        nframes = wf.getnframes()
        raw = wf.readframes(nframes)
    samples = struct.unpack(f"<{nframes * nch}h", raw)
    mono = (
        [(samples[i] + samples[i + 1]) * 0.5 / 32768.0 for i in range(0, len(samples), 2)]
        if nch == 2
        else [s / 32768.0 for s in samples]
    )
    spf = sr / float(fps)
    total_f = max(1, int(math.ceil(len(mono) / spf)))
    out: list[float] = []
    for f in range(total_f):
        s0 = int(f * spf)
        s1 = min(len(mono), int((f + 1) * spf))
        if s1 <= s0:
            out.append(0.0)
            continue
        sq = sum(mono[k] * mono[k] for k in range(s0, s1)) / (s1 - s0)
        val = min(1.0, max(0.0, (math.sqrt(sq) - 0.015) * 4.8))
        out.append(round(val, 2))
    return out


def build_weighted_words(text: str, start_f: int, end_f: int) -> list[dict[str, Any]]:
    raw = [w for w in text.split() if w.strip()]
    if not raw:
        return []
    total = max(1, end_f - start_f)
    weights = [max(2, len(w)) for w in raw]
    sum_w = sum(weights)
    cur = start_f
    out: list[dict[str, Any]] = []
    for i, w in enumerate(raw):
        dur = max(4, round((weights[i] / sum_w) * total))
        we = end_f if i == len(raw) - 1 else min(end_f, cur + dur)
        out.append({"word": w, "startFrame": cur, "endFrame": max(cur + 3, we)})
        cur = we
    return out


_EXHAUSTED_MODELS: set[str] = set()


def _call_gemini_generate_content_tts_puck(
    model: str,
    text: str,
    style: str,
    out_raw_wav: Path,
    voice: str = DEFAULT_GEMINI_VOICE,
    api_key: str = "",
) -> None:
    if model in _EXHAUSTED_MODELS:
        raise RuntimeError(f"{model} daily quota exhausted")
    prompt = f"Speak in an expressive {style} style: {text}"
    for attempt in range(3):
        print(f"[TTS] {model} ({voice}) attempt {attempt+1}: {text[:45]}...", flush=True)
        req = urllib.request.Request(
            f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
            data=json.dumps({
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {
                    "responseModalities": ["AUDIO"],
                    "speechConfig": {
                        "voiceConfig": {
                            "prebuiltVoiceConfig": {"voiceName": voice},
                        },
                    },
                },
            }).encode("utf-8"),
            headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            part = body.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0]
            inline = part.get("inlineData", {})
            data_b64 = inline.get("data", "")
            if not data_b64:
                raise RuntimeError(f"No inlineData audio in {model} response")
            pcm_bytes = base64.b64decode(data_b64)
            with wave.open(str(out_raw_wav), "wb") as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(24000)
                wf.writeframes(pcm_bytes)
            print(f"[TTS] OK ({model} {voice}) -> {out_raw_wav.name}", flush=True)
            return
        except urllib.error.HTTPError as err:
            err_txt = err.read().decode("utf-8", "ignore")
            print(f"[TTS] {model} HTTP {err.code}: {err_txt[:180]}", flush=True)
            if "per day" in err_txt.lower() or "quota" in err_txt.lower():
                _EXHAUSTED_MODELS.add(model)
                raise
            if attempt == 2:
                raise
            time.sleep(8 if err.code == 429 else 4)
        except (urllib.error.URLError, RuntimeError, TimeoutError, OSError) as err:
            print(f"[TTS] {model} ERR {type(err).__name__}: {err}", flush=True)
            if attempt == 2:
                raise
            time.sleep(4)


def call_gemini_tts_puck(
    text: str,
    style: str,
    out_raw_wav: Path,
    voice: str = DEFAULT_GEMINI_VOICE,
    api_key: str | None = None,
) -> None:
    key = (api_key or os.environ.get("GEMINI_API_KEY", "")).strip()
    if not key:
        raise RuntimeError("GEMINI_API_KEY is not set")

    models = [m for m in ("gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts") if m not in _EXHAUSTED_MODELS]
    for model in models:
        for attempt in range(2):
            print(f"[TTS] {model} attempt {attempt+1}: {text[:45]}...", flush=True)
            payload = {
                "model": model,
                "input": [{
                    "type": "user_input",
                    "content": [{
                        "type": "text",
                        "text": text,
                        "annotations": [{
                            "type": "speech_metadata",
                            "style": style,
                        }],
                    }],
                }],
                "response_format": {"type": "audio"},
                "generation_config": {
                    "speech_config": [{"voice": voice}],
                },
            }
            req = urllib.request.Request(
                GEMINI_TTS_ENDPOINT,
                data=json.dumps(payload).encode("utf-8"),
                headers={"x-goog-api-key": key, "Content-Type": "application/json"},
                method="POST",
            )
            try:
                with urllib.request.urlopen(req, timeout=30) as resp:
                    body = json.loads(resp.read().decode("utf-8"))
                audio_b64 = None
                for step in body.get("steps", []):
                    if step.get("type") == "model_output":
                        for part in step.get("content", []):
                            if part.get("type") == "audio" and part.get("data"):
                                audio_b64 = part["data"]
                if not audio_b64:
                    raise RuntimeError("No audio returned from Gemini TTS")
                out_raw_wav.write_bytes(base64.b64decode(audio_b64))
                print(f"[TTS] OK -> {out_raw_wav.name}", flush=True)
                return
            except urllib.error.HTTPError as err:
                err_txt = err.read().decode("utf-8", "ignore")
                print(f"[TTS] HTTP {err.code}: {err_txt[:180]}", flush=True)
                if "per day" in err_txt.lower() or err.code in (400, 403, 404):
                    _EXHAUSTED_MODELS.add(model)
                    break
                if attempt == 0:
                    time.sleep(10 if err.code == 429 else 3)
            except (urllib.error.URLError, RuntimeError, TimeoutError, OSError) as err:
                print(f"[TTS] ERR {type(err).__name__}: {err}", flush=True)
                if attempt == 0:
                    time.sleep(3)

    # Seamless 3rd & 4th genuine Puck models with independent quotas!
    for gc_model in ("gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts"):
        if gc_model in _EXHAUSTED_MODELS:
            continue
        try:
            _call_gemini_generate_content_tts_puck(gc_model, text, style, out_raw_wav, voice=voice, api_key=key)
            return
        except Exception:
            continue
    raise RuntimeError("All 4 Gemini Puck TTS models failed or exhausted")


async def _fallback_edge_tts(
    tmp_dir: Path,
    idx: int,
    voice: str,
    rate: str,
    pitch: str,
    text: str,
    atempo: float,
) -> Path:
    mp3_path = tmp_dir / f"line_{idx:02d}.mp3"
    wav_path = tmp_dir / f"line_{idx:02d}.wav"
    comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
    await comm.save(str(mp3_path))
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(mp3_path),
            "-af", f"silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,areverse,atempo={atempo:.2f},loudnorm=I=-14:TP=-1.5:LRA=8",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(wav_path),
        ],
        check=True,
    )
    return wav_path


async def build_v23_audio_manifest(
    out_dir: Path,
    public_rel_dir: str,
    voices: dict[str, Any],
    lines: list[dict[str, Any]],
    fps: int = 60,
    lead_in_frames: int = 12,
    tail_frames: int = 36,
    target_tempo: float = 1.14,
) -> dict[str, Any]:
    """
    Generates emotional Gemini 3.8 Flash TTS (`Puck` by default) audio for every line,
    normalizes to -14 LUFS, extracts 60fps mouth RMS, and outputs `vo_master.wav` + `manifest.json`.
    """
    out_dir.mkdir(parents=True, exist_ok=True)
    tmp_dir = out_dir / "_tmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    cur_frame = lead_in_frames
    items = []
    ffmpeg_inputs: list[str] = []
    filter_parts: list[str] = []

    for i, ln in enumerate(lines):
        raw_wav = tmp_dir / f"line_{i:02d}_raw.wav"
        clean_wav = tmp_dir / f"line_{i:02d}.wav"

        if not (clean_wav.exists() and clean_wav.stat().st_size > 10000):
            if api_key and len(_EXHAUSTED_MODELS) < 4:
                if i > 0:
                    time.sleep(2.5)
                voice_cfg = voices.get(ln["speaker"], DEFAULT_GEMINI_VOICE)
                gemini_voice = voice_cfg if isinstance(voice_cfg, str) else DEFAULT_GEMINI_VOICE
                style = ln.get(
                    "style",
                    f"expressive natural storytelling matching {ln.get('mood', 'engaged')} emotion",
                )
                try:
                    call_gemini_tts_puck(ln["text"], style, raw_wav, voice=gemini_voice, api_key=api_key)
                    subprocess.run(
                        [
                            "ffmpeg", "-y", "-v", "error", "-i", str(raw_wav),
                            "-af", f"silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,areverse,atempo={target_tempo:.2f},loudnorm=I=-14:TP=-1.5:LRA=8",
                            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(clean_wav),
                        ],
                        check=True,
                    )
                except Exception as exc:
                    print(f"[TTS] Gemini TTS unavailable ({exc}); falling back to fast energetic edge-tts!", flush=True)
                    await _fallback_edge_tts(tmp_dir, i, "tr-TR-AhmetNeural", "+18%", "+4Hz", ln["text"], 1.04)
            else:
                v_cfg = voices.get(ln["speaker"], ("tr-TR-AhmetNeural", "+16%", "+4Hz", 1.04))
                if not isinstance(v_cfg, (tuple, list)):
                    v_cfg = ("tr-TR-AhmetNeural", "+16%", "+4Hz", 1.04)
                await _fallback_edge_tts(tmp_dir, i, v_cfg[0], v_cfg[1], v_cfg[2], ln["text"], v_cfg[3])

        rms = extract_rms_60fps(clean_wav, fps)
        n_f = len(rms)
        start_f = cur_frame
        end_f = start_f + n_f
        delay_ms = int(round((start_f / float(fps)) * 1000))
        ffmpeg_inputs.extend(["-i", str(clean_wav)])
        filter_parts.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[a{i}]")

        items.append({
            "id": ln.get("id", f"v23_{i:02d}"),
            "speaker": ln["speaker"],
            "text": ln["text"],
            "mood": ln.get("mood", "happy"),
            "sfx": ln.get("sfx"),
            "startFrame": start_f,
            "endFrame": end_f,
            "words": build_weighted_words(ln["text"], start_f, end_f),
            "rms": rms,
        })
        gap_f = max(8, int(round(ln.get("gap", 0.18) * fps)))
        cur_frame = end_f + gap_f

    total_frames = cur_frame + tail_frames
    total_sec = total_frames / float(fps)

    vo_master = out_dir / "vo_master.wav"
    mix_labels = "".join(f"[a{i}]" for i in range(len(items)))
    amix = f"{';'.join(filter_parts)};{mix_labels}amix=inputs={len(items)}:duration=longest:normalize=0,apad=whole_dur={total_sec:.3f},alimiter=limit=0.95[out]"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            *ffmpeg_inputs,
            "-filter_complex", amix,
            "-map", "[out]",
            "-t", f"{total_sec:.3f}",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            str(vo_master),
        ],
        check=True,
    )

    for f in tmp_dir.glob("*"):
        f.unlink(missing_ok=True)
    tmp_dir.rmdir()

    manifest = {
        "fps": fps,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 2),
        "voFile": f"{public_rel_dir}/vo_master.wav",
        "lines": items,
    }
    (out_dir / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return manifest
