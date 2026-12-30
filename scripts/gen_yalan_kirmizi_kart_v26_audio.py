"""
Engine V26 1M-View Viral Turkish Audio, Foley & Dynamic Score Generator for:
  "Bu Kasabada Yalan Söylersen Hakem Seni Hayattan Atıyor! 🟥"
  (BuKasabadaYalanKirmiziKartV26)

- Channel: @Bad0menlarry (1M-View Viral Story Architecture verified via live YouTube audit!)
- Genuine calm, crisp, storytelling Turkish `Puck` via 5-model Gemini TTS cascade:
  1. gemini-3.1-flash-tts-preview (generateContent API)
  2. gemini-2.5-flash-preview-tts (generateContent API)
  3. gemini-2.5-pro-preview-tts (generateContent API)
  4. gemini-3.8-flash-tts (Interactions API)
  5. gemini-3.8-flash-lite-tts (Interactions API)
- Strictly conversational, zero shouting (NO `!` in TTS input, -16 LUFS, warm EQ -2.2 dB @ 3.2 kHz).
- Bespoke Foley & SFX:
  * sfx_whistle.wav       (sharp metallic referee red-card whistle!)
  * sfx_redcard_zap.wav   (heavy crimson card snap + sci-fi beam-out vanish zap!)
  * sfx_sub_drop.wav      (massive emotional / twist 45-85 Hz chest-punch sub-bass drop!)
  * sfx_giant_card.wav    (colossal 6-metre sky red-card slam onto the Referee!)
  * sfx_revive_burst.wav  (sparkling golden chime + town-wide restoration burst!)
  * sfx_whoosh.wav        (crisp camera whip-pan air swoosh)
"""
import base64
import json
import math
import os
import random
import struct
import subprocess
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path
from typing import Any

from audio_pipeline_v23 import build_weighted_words, extract_rms_60fps

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio" / "yalan_kirmizi_kart_v26"
FPS = 60
VOICE_NAME = "Puck"

INTERACTIONS_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions"
GENCONTENT_MODELS = (
    "gemini-3.1-flash-tts-preview",
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-pro-preview-tts",
)
INTERACTIONS_MODELS = ("gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts")
EXHAUSTED: set[str] = set()

LINES: list[dict[str, Any]] = [
    {
        "id": "l01_hook",
        "speaker": "kerem",
        "tts_text": "Bu kasabada ne zaman yalan söylesen, gökten bir hakem iniyor ve kırmızı kart gösterip seni haritadan siliyor.",
        "caption_text": "Bu kasabada ne zaman YALAN SÖYLESEN, gökten bir HAKEM iniyor ve KIRMIZI KART gösterip seni haritadan siliyor!",
        "style": "merak uyandıran, akıcı, sakin ve karizmatik genç Türk hikaye anlatıcısı; kesinlikle bağırmadan, net İstanbul Türkçesiyle",
        "mood": "curious",
        "gap": 0.12,
    },
    {
        "id": "l02_roblox_kid",
        "speaker": "kerem",
        "tts_text": "Geçen gün mahalledeki çocuk, benim amcam Roblox'un sahibi diye salladı. Hakem saniyesinde inip kırmızı kartı çekti, çocuktan geriye sadece ayakkabıları kaldı.",
        "caption_text": "Geçen gün mahalledeki çocuk 'amcam ROBLOX'un sahibi' diye salladı. Hakem saniyesinde KIRMIZI KARTI çekti, geriye sadece AYAKKABILARI kaldı!",
        "style": "kuru komik, tempolu ve doğal Türkçe hikaye anlatıcısı; hiç bağırmadan espriyi net veren sohbet tonu",
        "mood": "amused",
        "gap": 0.12,
    },
    {
        "id": "l03_halisaha",
        "speaker": "kerem",
        "tts_text": "Halı sahada arkadaşım Emre boş kaleye kaçırıp, güneş gözüme girdi dedi. Hava geceydi. Emre de kırmızı kartı yiyip yok oldu.",
        "caption_text": "Halı sahada arkadaşım Emre boş kaleye kaçırıp 'GÜNEŞ GÖZÜME GİRDİ' dedi. Hava GECEYDİ! Emre de kırmızı kartı yiyip YOK OLDU!",
        "style": "hafif gülümseyen, akıcı ve komik Türk hikaye anlatıcısı; doğal ritimde, bağırmadan",
        "mood": "amused",
        "gap": 0.12,
    },
    {
        "id": "l04_okul_bakkal",
        "speaker": "kerem",
        "tts_text": "Okulda Mert, köpeğim ödevimi yedi dedi, köpeği bile yoktu. Bakkal amca ise valla gelişine veriyorum yeğenim dedi, kendi dükkanında kırmızı kartla silindi.",
        "caption_text": "Okulda Mert 'köpeğim ödevimi yedi' dedi, KÖPEĞİ BİLE YOKTU! Bakkal amca 'valla gelişine veriyorum' dedi, kendi dükkanında SİLİNDİ!",
        "style": "hızlı, akıcı, komik ve samimi genç Türk hikaye anlatıcısı; eşit ses düzeyinde",
        "mood": "curious",
        "gap": 0.16,
    },
    {
        "id": "l05_anne",
        "speaker": "kerem",
        "tts_text": "Ben ise iki yıldır hiç yalan söylemedim. Ta ki dün akşam annem çok yorgunken, bana gülümseyip iyiyim evladım merak etme diyene kadar. O an hakem evin ortasında belirdi.",
        "caption_text": "Ben ise 2 yıldır hiç yalan söylemedim. Ta ki dün akşam annem çok yorgunken 'İYİYİM EVLADIM' diyene kadar... O an HAKEM evin ortasında belirdi!",
        "style": "sakin, samimi ve duygusal genç Türk hikaye anlatıcısı; kesinlikle bağırmadan, net İstanbul Türkçesiyle",
        "mood": "worried",
        "gap": 0.14,
    },
    {
        "id": "l06_soru",
        "speaker": "kerem",
        "tts_text": "Hakem tam kartı anneme çıkaracakken önüne atladım ve herkesin unuttuğu tek soruyu sordum. Hocam, sen hayatında hiç yalan söylemedin mi? Hakem refleksle, hayır asla dedi.",
        "caption_text": "Tam kartı anneme çıkaracakken önüne atladım ve tek soruyu sordum: 'HOCAM, SEN HİÇ YALAN SÖYLEMEDİN Mİ?' Hakem refleksle 'HAYIR ASLA!' dedi...",
        "style": "zeki bir ters köşe hazırlayan, gerilimi yükselten ama kontrollü ve sakin Türkçe anlatıcı",
        "mood": "focused",
        "gap": 0.22,
    },
    {
        "id": "l07_twist_cta",
        "speaker": "kerem",
        "tts_text": "Ve gökten altı metrelik dev bir kırmızı kart bu sefer hakemin kendisine indi. Hakem kendi kuralından atılınca kaybolan herkes geri döndü. Peki sen bu soruyu kime sorardın? Bölüm iki için abone olup yoruma yaz.",
        "caption_text": "Ve gökten 6 METRELİK DEV KIRMIZI KART bu sefer HAKEMİN KENDİSİNE İNDİ! Hakem oyundan atılınca herkes GERİ DÖNDÜ! Sen bu soruyu kime sorardın? Bölüm 2 için ABONE OLUP yoruma yaz!",
        "style": "tatmin edici büyük finali keyifle anlatan, sıcak ve samimi genç Türk hikaye anlatıcısı; kesinlikle bağırmadan",
        "mood": "happy",
        "gap": 0.10,
    },
]


def load_gemini_key() -> str:
    env_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if env_key:
        return env_key
    for candidate in (ROOT / ".env", ROOT.parent / ".env"):
        if candidate.exists():
            for raw in candidate.read_text(encoding="utf-8", errors="ignore").splitlines():
                line = raw.strip()
                if line.startswith("GEMINI_API_KEY="):
                    val = line.split("=", 1)[1].strip().strip('"').strip("'")
                    if val:
                        return val
    raise RuntimeError("GEMINI_API_KEY not found")


def call_gencontent_tts(model: str, text: str, style: str, out_raw: Path, api_key: str) -> None:
    if model in EXHAUSTED:
        raise RuntimeError(f"{model} exhausted")
    prompt = f"Aşağıdaki Türkçe metni {style} tarzında, bağırmadan, akıcı ve dengeli ses tonuyla oku: {text}"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE_NAME}},
            },
        },
    }
    for attempt in range(3):
        print(f"[TTS] {model} ({VOICE_NAME}) try {attempt + 1}: {text[:54]}...", flush=True)
        req = urllib.request.Request(
            f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
            data=json.dumps(payload).encode("utf-8"),
            headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            part = body.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0]
            inline = part.get("inlineData", {})
            data_b64 = inline.get("data", "")
            if not data_b64:
                raise RuntimeError(f"Empty inlineData from {model}")
            pcm = base64.b64decode(data_b64)
            with wave.open(str(out_raw), "wb") as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(24000)
                wf.writeframes(pcm)
            print(f"[TTS] OK ({model}) -> {out_raw.name}", flush=True)
            return
        except urllib.error.HTTPError as err:
            txt = err.read().decode("utf-8", "ignore")
            print(f"[TTS] {model} HTTP {err.code}: {txt[:200]}", flush=True)
            if "per day" in txt.lower() or "rpd" in txt.lower() or err.code in (400, 403, 404):
                EXHAUSTED.add(model)
                raise
            if attempt < 2:
                time.sleep(22 if err.code == 429 else 5)
            else:
                raise


def call_interactions_tts(model: str, text: str, style: str, out_raw: Path, api_key: str) -> None:
    if model in EXHAUSTED:
        raise RuntimeError(f"{model} exhausted")
    payload = {
        "model": model,
        "input": [{
            "type": "user_input",
            "content": [{
                "type": "text",
                "text": text,
                "annotations": [{"type": "speech_metadata", "style": style}],
            }],
        }],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": [{"voice": VOICE_NAME}]},
    }
    for attempt in range(2):
        print(f"[TTS] {model} ({VOICE_NAME}) try {attempt + 1}: {text[:54]}...", flush=True)
        req = urllib.request.Request(
            INTERACTIONS_ENDPOINT,
            data=json.dumps(payload).encode("utf-8"),
            headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            audio_b64 = None
            for step in body.get("steps", []):
                if step.get("type") == "model_output":
                    for part in step.get("content", []):
                        if part.get("type") == "audio" and part.get("data"):
                            audio_b64 = part["data"]
            if not audio_b64:
                raise RuntimeError(f"Empty audio payload from {model}")
            out_raw.write_bytes(base64.b64decode(audio_b64))
            print(f"[TTS] OK ({model}) -> {out_raw.name}", flush=True)
            return
        except urllib.error.HTTPError as err:
            txt = err.read().decode("utf-8", "ignore")
            print(f"[TTS] {model} HTTP {err.code}: {txt[:200]}", flush=True)
            if "per day" in txt.lower() or "rpd" in txt.lower() or err.code in (400, 403, 404):
                EXHAUSTED.add(model)
                raise
            if attempt == 0:
                time.sleep(20 if err.code == 429 else 4)
            else:
                raise


def synth_puck_line(text: str, style: str, out_raw: Path, api_key: str) -> str:
    clean_text = text.replace("!", ".")
    for model in GENCONTENT_MODELS:
        if model in EXHAUSTED:
            continue
        try:
            call_gencontent_tts(model, clean_text, style, out_raw, api_key)
            return model
        except Exception:
            continue
    for model in INTERACTIONS_MODELS:
        if model in EXHAUSTED:
            continue
        try:
            call_interactions_tts(model, clean_text, style, out_raw, api_key)
            return model
        except Exception:
            continue
    raise RuntimeError("All 5 Gemini Puck TTS models failed or exhausted!")


def postprocess_puck_wav(raw_wav: Path, clean_wav: Path, tempo: float = 1.22) -> None:
    af = (
        "highpass=f=80,"
        "silenceremove=start_periods=1:start_silence=0.03:start_threshold=-42dB"
        ":stop_periods=-1:stop_duration=0.14:stop_threshold=-38dB,"
        "areverse,silenceremove=start_periods=1:start_silence=0.03:start_threshold=-42dB,areverse,"
        f"atempo={tempo:.3f},"
        "equalizer=f=3200:t=q:w=1.4:g=-2.2,"
        "loudnorm=I=-16:TP=-1.5:LRA=7"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(raw_wav),
            "-af", af, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(clean_wav),
        ],
        check=True,
    )


def write_stereo_wav(path: Path, samples: list[float], sr: int = 48000) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        buf = bytearray()
        for s in samples:
            v = max(-32767, min(32767, int(max(-0.98, min(0.98, s)) * 32767.0)))
            buf.extend(struct.pack("<hh", v, v))
        wf.writeframes(bytes(buf))


def synth_whistle(path: Path, sr: int = 48000) -> None:
    dur = 0.52
    n = int(sr * dur)
    out = []
    for i in range(n):
        t = i / sr
        env = min(1.0, t / 0.02) * min(1.0, (dur - t) / 0.07)
        trill = 1.0 + 0.048 * math.sin(2 * math.pi * 44.0 * t)
        s = (
            math.sin(2 * math.pi * 2820.0 * trill * t) * 0.52
            + math.sin(2 * math.pi * 3190.0 * trill * t) * 0.34
            + math.sin(2 * math.pi * 5640.0 * t) * 0.10
        )
        out.append(s * env * 0.58)
    write_stereo_wav(path, out, sr)


def synth_redcard_zap(path: Path, sr: int = 48000) -> None:
    """Snappy card whip + sci-fi upward beam vanish zap!"""
    dur = 0.72
    n = int(sr * dur)
    rng = random.Random(20261)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / sr
        # Crisp card-flick transient at t=0..0.09s
        snap = (rng.random() * 2 - 1) * math.exp(-t * 42.0) * 0.58
        thud = math.sin(2 * math.pi * (140.0 * math.exp(-t * 22.0) + 46.0) * t) * math.exp(-t * 14.0) * 0.65
        # Ascending sci-fi vanish laser beam t=0.06..0.68s
        zap = 0.0
        if t >= 0.05:
            u = min(1.0, (t - 0.05) / 0.62)
            freq = 320.0 * (4.6 ** u) + 55.0 * math.sin(2 * math.pi * 34.0 * t)
            phase += 2 * math.pi * freq / sr
            zenv = math.sin(u * math.pi) * (1.0 - 0.25 * u)
            zap = (math.sin(phase) * 0.48 + math.sin(phase * 1.5) * 0.22) * zenv
        out.append((snap + thud + zap) * 0.85)
    write_stereo_wav(path, out, sr)


def synth_sub_drop(path: Path, sr: int = 48000) -> None:
    """Deep cinematic tension sub-bass hit for Mom / Referee reveal!"""
    dur = 1.6
    n = int(sr * dur)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / sr
        u = t / dur
        f = 88.0 * (0.48 ** u)
        phase += 2 * math.pi * f / sr
        env = min(1.0, t / 0.025) * math.exp(-t * 2.2)
        out.append(math.tanh(math.sin(phase) * 1.5) * env * 0.82)
    write_stereo_wav(path, out, sr)


def synth_giant_card(path: Path, sr: int = 48000) -> None:
    """Colossal 6-metre sky red-card descent whoosh + earthquake slam + referee vanish!"""
    dur = 1.9
    n = int(sr * dur)
    rng = random.Random(20262)
    lp = 0.0
    out = []
    phase = 0.0
    for i in range(n):
        t = i / sr
        # Descending whoosh 0..0.38s
        whoosh = 0.0
        if t < 0.42:
            u = t / 0.42
            lp = lp * 0.88 + (rng.random() * 2 - 1) * 0.12
            whoosh = lp * math.sin(u * math.pi) * 0.72
        # Massive slam at t=0.36s
        slam = 0.0
        if t >= 0.35:
            dt = t - 0.35
            sf = 120.0 * math.exp(-dt * 12.0) + 38.0
            slam = math.sin(2 * math.pi * sf * dt) * math.exp(-dt * 3.2) * 0.88
            crack = (rng.random() * 2 - 1) * math.exp(-dt * 24.0) * 0.55
            slam += crack
        # Upward beam zap at t=0.65..1.65s
        zap = 0.0
        if t >= 0.62:
            u = min(1.0, (t - 0.62) / 1.05)
            f = 240.0 * (5.2 ** u)
            phase += 2 * math.pi * f / sr
            zap = math.sin(phase) * math.sin(u * math.pi) * 0.42
        out.append(math.tanh((whoosh + slam + zap) * 1.15) * 0.88)
    write_stereo_wav(path, out, sr)


def synth_revive_burst(path: Path, sr: int = 48000) -> None:
    """Sparkling magical golden restoration chord when everyone returns!"""
    dur = 1.65
    n = int(sr * dur)
    notes = [523.25, 659.25, 783.99, 1046.50, 1318.51]  # C major 9 sparkling chime!
    out = []
    for i in range(n):
        t = i / sr
        s = 0.0
        for idx, nf in enumerate(notes):
            dt = t - idx * 0.065
            if dt >= 0:
                s += (
                    math.sin(2 * math.pi * nf * dt) * 0.22
                    + math.sin(2 * math.pi * nf * 2.0 * dt) * 0.07
                ) * math.exp(-dt * 2.8)
        out.append(s * 0.88)
    write_stereo_wav(path, out, sr)


def synth_whoosh(path: Path, sr: int = 48000) -> None:
    dur = 0.26
    n = int(sr * dur)
    rng = random.Random(20263)
    lp = 0.0
    out = []
    for i in range(n):
        t = i / sr
        u = t / dur
        lp = lp * 0.84 + (rng.random() * 2 - 1) * 0.16
        out.append(lp * math.sin(u * math.pi) * 0.68)
    write_stereo_wav(path, out, sr)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    tmp_dir = OUT_DIR / "_tmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    api_key = load_gemini_key()

    cur = 10
    ff_in: list[str] = []
    flt: list[str] = []
    items: list[dict[str, Any]] = []
    models_used: dict[str, str] = {}

    for i, ln in enumerate(LINES):
        raw = tmp_dir / f"raw_{i:02d}.wav"
        clean = tmp_dir / f"clean_{i:02d}.wav"
        if not raw.exists():
            used = synth_puck_line(ln["tts_text"], ln["style"], raw, api_key)
            models_used[ln["id"]] = used
        else:
            models_used[ln["id"]] = "cached"
        postprocess_puck_wav(raw, clean, tempo=1.22)
        rms = extract_rms_60fps(clean, FPS)
        sf = cur
        ef = sf + len(rms)
        delay_ms = int(round((sf / FPS) * 1000))
        ff_in.extend(["-i", str(clean)])
        flt.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[a{i}]")
        items.append({
            "id": ln["id"],
            "speaker": ln["speaker"],
            "text": ln["caption_text"],
            "ttsText": ln["tts_text"],
            "mood": ln["mood"],
            "sfx": None,
            "startFrame": sf,
            "endFrame": ef,
            "words": build_weighted_words(ln["caption_text"], sf, ef),
            "rms": rms,
        })
        cur = ef + max(6, int(round(ln["gap"] * FPS)))

    total_frames = cur + 28
    total_sec = total_frames / FPS
    labels = "".join(f"[a{i}]" for i in range(len(items)))
    amix = (
        f"{';'.join(flt)};"
        f"{labels}amix=inputs={len(items)}:duration=longest:normalize=0,"
        f"apad=whole_dur={total_sec:.3f},alimiter=limit=0.95[out]"
    )
    vo_master = OUT_DIR / "vo_master.wav"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", *ff_in,
            "-filter_complex", amix, "-map", "[out]",
            "-t", f"{total_sec:.3f}", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            str(vo_master),
        ],
        check=True,
    )

    synth_whistle(OUT_DIR / "sfx_whistle.wav")
    synth_redcard_zap(OUT_DIR / "sfx_redcard_zap.wav")
    synth_sub_drop(OUT_DIR / "sfx_sub_drop.wav")
    synth_giant_card(OUT_DIR / "sfx_giant_card.wav")
    synth_revive_burst(OUT_DIR / "sfx_revive_burst.wav")
    synth_whoosh(OUT_DIR / "sfx_whoosh.wav")

    manifest = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 3),
        "voFile": "audio/yalan_kirmizi_kart_v26/vo_master.wav",
        "bgmFile": "song/TEMPOREX - Numbers-(147k).mp3",
        "modelsUsed": models_used,
        "lines": items,
    }
    (OUT_DIR / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(f"\n=== DONE: {total_sec:.2f}s ({total_frames} frames @ {FPS}fps) ===", flush=True)
    for it in items:
        print(f"  {it['id']}: [{it['startFrame']}..{it['endFrame']}] ({(it['endFrame']-it['startFrame'])/FPS:.2f}s)", flush=True)
        w_str = " ".join(f"{w['word']}@{w['startFrame']}" for w in it["words"])
        print(f"    {w_str}", flush=True)


if __name__ == "__main__":
    main()
