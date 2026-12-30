"""
Generates genuinely emotional, expressive Turkish voiceover for BuKasabadaKediKulubesiV23
using Gemini 3.8 Flash TTS (`gemini-3.8-flash-tts`) with per-line acting style annotations!
"""
import base64
import json
import os
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from audio_pipeline_v23 import extract_rms_60fps  # noqa: E402

OUT_DIR = ROOT / "public" / "audio" / "kedi_kulubesi_v23"
TMP_DIR = OUT_DIR / "_tmp"
DATA_OUT = ROOT / "src" / "data" / "kediKulubesiV23Data.ts"
FPS = 60

API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions"
VOICE_NAME = "Puck"

LINES = [
    {
        "id": "kk_00",
        "text": "Dev kediler kapıyı kırmadan sadece üç saniye önce, her şeyin normal olduğunu sanıyorduk... Ta ki evimizi basıp bizi kovalayana kadar!",
        "style": "Turkish male narrator, dramatic suspenseful storytelling that suddenly bursts into panicked urgency",
        "mood": "terrified",
        "gap": 0.16,
        "sfx": "vineBoom",
    },
    {
        "id": "kk_01",
        "text": "Arkama bile bakmadan kaçtım! Çünkü bu kasabada herkes devasa kedi kulübelerinde yaşıyor!",
        "style": "Turkish male narrator, breathless and fast panicked storytelling",
        "mood": "panicked",
        "gap": 0.18,
        "sfx": "v11EmergencyKlaxon",
    },
    {
        "id": "kk_02",
        "text": "Bakın şuna! Dışarıdan kocaman bir kedi kulübesi gibi görünüyor, ama asıl olay içeride!",
        "style": "Turkish male narrator, amazed and curious with strong vocal emphasis",
        "mood": "curious",
        "gap": 0.18,
        "sfx": "vineBoom",
    },
    {
        "id": "kk_03",
        "text": "İnanmayacaksınız ama bu dev kedi kulübesinin içinde gerçek evler var! Bütün kasaba kedi evinin içindeki bu minik evlerde yaşıyor!",
        "style": "Turkish male narrator, excited and awe-struck, emphasizing how unbelievable it is",
        "mood": "happy",
        "gap": 0.2,
        "sfx": "v11AuraGain",
    },
    {
        "id": "kk_04",
        "text": "Ama gerçek sahipleri eve döndüğünde işler karışıyor... Bu kediler içindeki evlerden bile daha büyük!",
        "style": "Turkish male narrator, tense suspense turning into sudden shock and fear",
        "mood": "terrified",
        "gap": 0.18,
        "sfx": "v11CrowdGasp",
    },
    {
        "id": "kk_05",
        "text": "Artık normal yemek bile yok... resmen dev kedi mamasıyla beslenmek zorundayız!",
        "style": "Turkish male narrator, disgusted and defeated, comedic misery",
        "mood": "disgusted",
        "gap": 0.18,
        "sfx": "v11CartoonBonk",
    },
    {
        "id": "kk_06",
        "text": "Yetmezmiş gibi her sabah, buz gibi sütle duş alıyorum!",
        "style": "Turkish male narrator, exhausted, shivering and fed up",
        "mood": "exhausted",
        "gap": 0.18,
        "sfx": "slurp",
    },
    {
        "id": "kk_07",
        "text": "Sonunda canıma tak etti! Kediler yine bastığında bu kedi şehrinden son hız kaçtım!",
        "style": "Turkish male narrator, determined and urgent shouting while running away",
        "mood": "panicked",
        "gap": 0.18,
        "sfx": "v11EmergencyKlaxon",
    },
    {
        "id": "kk_08",
        "text": "Oh be! Nihayet kedi olmayan, kocaman ve tertemiz bir ev buldum!",
        "style": "Turkish male narrator, deeply relieved, happy and proud",
        "mood": "proud",
        "gap": 0.22,
        "sfx": "v11AuraGain",
    },
    {
        "id": "kk_09",
        "text": "Bir saniye... bu dev tasma ne?! Burası KÖPEK kulübesi miydi?! EYVAH!",
        "style": "Turkish male narrator, starts confused then escalates into pure comedic terror and a loud panic scream on EYVAH",
        "mood": "screaming",
        "gap": 0.4,
        "sfx": "bassDrop",
    },
]


def call_gemini_tts(text: str, style: str, out_raw_wav: Path):
    if not API_KEY:
        raise RuntimeError("GEMINI_API_KEY is not set in environment!")
    models = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"]
    for attempt in range(6):
        model = models[0] if attempt < 3 else models[1]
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
                "speech_config": [{"voice": VOICE_NAME}],
            },
        }
        data = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(
            ENDPOINT,
            data=data,
            headers={
                "x-goog-api-key": API_KEY,
                "Content-Type": "application/json",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            audio_b64 = None
            for step in body.get("steps", []):
                if step.get("type") == "model_output":
                    for part in step.get("content", []):
                        if part.get("type") == "audio" and part.get("data"):
                            audio_b64 = part["data"]
            if not audio_b64:
                raise RuntimeError(f"No audio in Gemini TTS response: {list(body.keys())}")
            out_raw_wav.write_bytes(base64.b64decode(audio_b64))
            return
        except urllib.error.HTTPError as err:
            if attempt == 5:
                raise
            wait_s = 22 if err.code == 429 else 4
            print(f"  Retry {attempt + 1} ({model}, HTTP {err.code}), waiting {wait_s}s...")
            time.sleep(wait_s)
        except (urllib.error.URLError, RuntimeError):
            if attempt == 5:
                raise
            time.sleep(4)


def build_weighted_words(text: str, start_f: int, end_f: int):
    raw = [w for w in text.split() if w.strip()]
    total = max(1, end_f - start_f)
    weights = [max(2, len(w)) for w in raw]
    sum_w = sum(weights)
    cur = start_f
    out = []
    for i, w in enumerate(raw):
        dur = max(4, round((weights[i] / sum_w) * total))
        we = end_f if i == len(raw) - 1 else min(end_f, cur + dur)
        out.append({"word": w, "startFrame": cur, "endFrame": max(cur + 3, we)})
        cur = we
    return out


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TMP_DIR.mkdir(parents=True, exist_ok=True)

    cur_frame = 12
    items = []
    ffmpeg_inputs = []
    filter_parts = []

    for i, ln in enumerate(LINES):
        raw_wav = TMP_DIR / f"line_{i:02d}_raw.wav"
        clean_wav = TMP_DIR / f"line_{i:02d}.wav"
        if not (clean_wav.exists() and clean_wav.stat().st_size > 10000):
            if i > 0:
                time.sleep(6.5)
            call_gemini_tts(ln["text"], ln["style"], raw_wav)

            # Trim leading/trailing dead air & normalize to broadcast -14 LUFS while keeping natural human emotion!
            subprocess.run(
                [
                    "ffmpeg", "-y", "-v", "error", "-i", str(raw_wav),
                    "-af", "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,areverse,loudnorm=I=-14:TP=-1.5:LRA=8",
                    "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(clean_wav),
                ],
                check=True,
            )

        rms = extract_rms_60fps(clean_wav, FPS)
        n_f = len(rms)
        start_f = cur_frame
        end_f = start_f + n_f
        delay_ms = int(round((start_f / float(FPS)) * 1000))
        ffmpeg_inputs.extend(["-i", str(clean_wav)])
        filter_parts.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[a{i}]")

        items.append({
            "id": ln["id"],
            "speaker": "hero",
            "text": ln["text"],
            "mood": ln["mood"],
            "sfx": ln["sfx"],
            "startFrame": start_f,
            "endFrame": end_f,
            "words": build_weighted_words(ln["text"], start_f, end_f),
            "rms": rms,
        })
        cur_frame = end_f + max(8, int(round(ln["gap"] * FPS)))

    total_frames = cur_frame + 42
    total_sec = total_frames / float(FPS)

    vo_master = OUT_DIR / "vo_master.wav"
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

    for f in TMP_DIR.glob("*"):
        f.unlink(missing_ok=True)
    TMP_DIR.rmdir()

    manifest = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 2),
        "voFile": "audio/kedi_kulubesi_v23/vo_master.wav",
        "lines": items,
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    DATA_OUT.write_text(
        """// Auto-generated by scripts/gen_kedi_kulubesi_v23_audio.py (Gemini 3.8 Flash TTS)
import manifestJson from '../../public/audio/kedi_kulubesi_v23/manifest.json';
import type {WordTimingV23} from '../vfx/ViralCaptionsV23';

export interface KediKulubesiLineV23 {
  id: string;
  speaker: 'hero';
  text: string;
  mood: string;
  sfx: string | null;
  startFrame: number;
  endFrame: number;
  words: WordTimingV23[];
  rms: number[];
}

export interface KediKulubesiManifestV23 {
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  voFile: string;
  lines: KediKulubesiLineV23[];
}

export const KEDI_KULUBESI_V23_MANIFEST = manifestJson as KediKulubesiManifestV23;
""",
        encoding="utf-8",
    )
    print(f"GEMINI_38_TTS_OK | {total_frames}f ({total_sec:.2f}s @ {FPS}fps)")
    for it in items:
        print(f"  {it['id']} {it['startFrame']}..{it['endFrame']}f: {it['text']}")


if __name__ == "__main__":
    main()
