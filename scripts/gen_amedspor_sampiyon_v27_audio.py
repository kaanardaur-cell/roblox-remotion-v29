"""
Engine V27 — Surreal Deadpan Turkish Football Fever-Dream Audio Generator:
  "AMEDSPOR ŞAMPİYON OLSA NE OLUR?! (Deniz Undav Edition)" (AmedsporSampiyonV27)

- Target: ~25–28s @ 60 FPS (tight `@lowkey_turkish`-style pacing, ZERO filler!)
- Calm, deadpan, hypnotic Turkish `Puck` voiceover (zero hype-announcer screaming!)
- Chill hypnotic warm Rhodes + subtle Anatolian-tinged lo-fi beat (proper phase accumulation!)
- Dry surreal Foley SFX:
  * sfx_whistle.wav      (crisp 90+5 final whistle!)
  * sfx_melon_whoosh.wav (absurd swooshing landing of Deniz Undav's giant flying Diyarbakır watermelon!)
  * sfx_poof_morph.wav   (cartoon pop as Süper Lig trophy turns into a watermelon!)
  * sfx_sizzle_smoke.wav (juicy ciğer mangal sizzle on center circle!)
  * sfx_halay_davul.wav  (soft punchy hypnotic halay davul rhythm on On Gözlü Köprü!)
  * sfx_crunch_plate.wav (deadpan quiet UCL pitch-side ciğer dürüm bite!)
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
OUT_DIR = ROOT / "public" / "audio" / "amedspor_sampiyon_v27"
FPS = 60
VOICE_NAME = "Puck"

GENCONTENT_MODELS = (
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-pro-preview-tts",
    "gemini-3.1-flash-tts-preview",
)
EXHAUSTED: set[str] = set()

LINES: list[dict[str, Any]] = [
    {
        "id": "a01_sampiyon",
        "tts_text": "Amedspor Süper Lig şampiyonu oluyor. Doksan artı beş, hakem düdüğü çalıyor. Diyarbakır'da yerçekimi iptal oluyor.",
        "caption_text": "AMEDSPOR Süper Lig ŞAMPİYONU oluyor. 90+5, düdük çalıyor. Diyarbakır'da YERÇEKİMİ iptal oluyor.",
        "style": "sakin, hafif uykulu, ölü-suratlı ve hipnotize eden genç Türk dublajı; en absürt futbol olayını bile tamamen normalmiş gibi düz ve bağırmadan okuyan",
        "mode": "default",
        "redWords": ["AMEDSPOR", "ŞAMPİYONU", "YERÇEKİMİ"],
        "gap": 0.04,
    },
    {
        "id": "a02_undav",
        "tts_text": "Stuttgart'tan Deniz Undav sahaya iniyor. Özel jetle değil, dev Diyarbakır karpuzunun üstünde. Formayı giyiyor, ben buradayım diyor.",
        "caption_text": "Stuttgart'tan DENİZ UNDAV sahaya iniyor. Jetle değil, DEV KARPUZUN üstünde. Formayı giyiyor: Ben buradayım.",
        "style": "sakin, ölü-suratlı, hipnotik ve kuru komik Türkçe dublaj; kesinlikle bağırmadan düz tonda anlatan",
        "mode": "default",
        "redWords": ["DENİZ", "UNDAV", "KARPUZUN"],
        "gap": 0.05,
    },
    {
        "id": "a03_kupa_mangal",
        "tts_text": "TFF kupayı uzatıyor. Kupa bi anda karpuza dönüşüyor. Taraftar orta sahada mangal yakıyor. Dumanı uzaydan gözüküyor.",
        "caption_text": "TFF kupayı uzatıyor. Kupa bi anda KARPUZA dönüşüyor. Orta sahada MANGAL yanıyor. Dumanı UZAYDAN gözüküyor.",
        "style": "aşırı sakin, uykulu, ifadesiz ve rüya gibi hipnotik genç Türk komedi anlatıcısı",
        "mode": "default",
        "redWords": ["KARPUZA", "MANGAL", "UZAYDAN"],
        "gap": 0.05,
    },
    {
        "id": "a04_kopru_halay",
        "tts_text": "On Gözlü Köprü'de halay başlıyor. Deniz Undav en başta mendil sallıyor. Dicle Nehri yeşil kırmızı akıyor.",
        "caption_text": "ON GÖZLÜ KÖPRÜ'DE halay başlıyor. Deniz Undav mendil sallıyor. Dicle YEŞİL KIRMIZI akıyor.",
        "style": "hipnotik, sakin, kuru komik ve sıfır bağırmalı genç Türk dublajı",
        "mode": "default",
        "redWords": ["HALAY", "YEŞİL", "KIRMIZI"],
        "gap": 0.05,
    },
    {
        "id": "a05_madrid_twist",
        "tts_text": "Ertesi hafta Şampiyonlar Ligi. Real Madrid deplasmana geliyor. Taburede ciğer dürüm yiyip hakeme dönüyorlar. Rövanşa çıkmıyoruz hocam.",
        "caption_text": "Ertesi hafta ŞAMPİYONLAR LİGİ. REAL MADRID deplasmana geliyor. Taburede ciğer yiyip dönüyorlar: RÖVANŞA ÇIKMIYORUZ HOCAM.",
        "style": "tamamen ölü-suratlı, uykulu, hipnotik ve kuru komik Türkçe dublaj; son cümlede iyice sakin ve absürt",
        "mode": "goldQuote",
        "redWords": ["REAL", "MADRID", "RÖVANŞA", "ÇIKMIYORUZ"],
        "gap": 0.06,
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
    prompt = f"Aşağıdaki Türkçe metni {style} tarzında, kesinlikle bağırmadan, düz ve hipnotik ses tonuyla oku: {text}"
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
        print(f"[TTS] {model} ({VOICE_NAME}) try {attempt + 1}: {text[:52]}...", flush=True)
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
    raise RuntimeError("All Gemini Puck TTS models failed!")


def postprocess_lowkey_wav(raw_wav: Path, clean_wav: Path, tempo: float = 1.24) -> None:
    af = (
        "highpass=f=75,"
        "silenceremove=start_periods=1:start_silence=0.02:start_threshold=-40dB"
        ":stop_periods=-1:stop_duration=0.08:stop_threshold=-35dB,"
        "areverse,silenceremove=start_periods=1:start_silence=0.02:start_threshold=-40dB,areverse,"
        f"atempo={tempo:.3f},"
        "equalizer=f=220:t=q:w=1.2:g=+1.8,"
        "equalizer=f=3400:t=q:w=1.4:g=-2.6,"
        "loudnorm=I=-16:TP=-1.5:LRA=6"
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
    dur = 0.42
    n = int(sr * dur)
    out = []
    for i in range(n):
        t = i / sr
        env = min(1.0, t / 0.015) * min(1.0, (dur - t) / 0.06)
        tr = 1.0 + 0.038 * math.sin(2 * math.pi * 42.0 * t)
        out.append((math.sin(2 * math.pi * 2880.0 * tr * t) * 0.46 + math.sin(2 * math.pi * 3210.0 * tr * t) * 0.25) * env * 0.56)
    write_stereo_wav(path, out, sr)


def synth_melon_whoosh(path: Path, sr: int = 48000) -> None:
    """Flying watermelon swoosh + heavy cartoonish thump landing!"""
    dur = 0.85
    n = int(sr * dur)
    rng = random.Random(2121)
    lp = 0.0
    phase = 0.0
    out = []
    for i in range(n):
        t = i / sr
        u = t / dur
        f = 540.0 * (0.18 ** u)
        phase += 2 * math.pi * f / sr
        lp = lp * 0.88 + (rng.random() * 2 - 1) * 0.12
        thump = math.sin(2 * math.pi * 72.0 * (t - 0.62)) * math.exp(-(t - 0.62) * 18.0) * 0.72 if t >= 0.62 else 0.0
        env = math.sin(min(1.0, u / 0.78) * math.pi) if u < 0.78 else 0.0
        out.append((math.sin(phase) * 0.34 + lp * 0.44) * env * 0.68 + thump)
    write_stereo_wav(path, out, sr)


def synth_poof_morph(path: Path, sr: int = 48000) -> None:
    dur = 0.26
    n = int(sr * dur)
    phase = 0.0
    out = []
    for i in range(n):
        t = i / sr
        u = t / dur
        f = 240.0 * (3.4 ** u)
        phase += 2 * math.pi * f / sr
        out.append(math.sin(phase) * math.sin(u * math.pi) * 0.82)
    write_stereo_wav(path, out, sr)


def synth_sizzle_smoke(path: Path, sr: int = 48000) -> None:
    """Juicy Turkish ciğer mangal charcoal sizzle!"""
    dur = 1.4
    n = int(sr * dur)
    rng = random.Random(2122)
    prev = 0.0
    out = []
    for i in range(n):
        t = i / sr
        nz = rng.random() * 2 - 1
        hp = nz - prev * 0.84
        prev = nz
        pop = (rng.random() * 2 - 1) * 0.65 if rng.random() > 0.996 else 0.0
        env = min(1.0, t / 0.12) * min(1.0, (dur - t) / 0.25)
        out.append((hp * 0.28 + pop * 0.4) * env * 0.82)
    write_stereo_wav(path, out, sr)


def synth_halay_davul(path: Path, sr: int = 48000) -> None:
    """Punchy rhythmic halay davul (dum-tek-dum) on On Gözlü Köprü!"""
    dur = 2.4
    n = int(sr * dur)
    rng = random.Random(2123)
    out = [0.0] * n
    # Classic upbeat halay pulse hits in seconds
    hits = [(0.0, True), (0.30, False), (0.60, True), (0.75, True), (1.05, False), (1.20, True), (1.50, False), (1.80, True), (1.95, True)]
    for i in range(n):
        t = i / sr
        s = 0.0
        for ht, is_dum in hits:
            dt = t - ht
            if 0.0 <= dt < 0.22:
                if is_dum:
                    f = 115.0 * math.exp(-dt * 16.0) + 52.0
                    s += math.sin(2 * math.pi * f * dt) * math.exp(-dt * 11.0) * 0.62
                else:
                    s += (rng.random() * 2 - 1) * math.exp(-dt * 38.0) * 0.28
        fade = min(1.0, t / 0.05) * min(1.0, (dur - t) / 0.2)
        out[i] = s * fade
    write_stereo_wav(path, out, sr)


def synth_crunch_plate(path: Path, sr: int = 48000) -> None:
    dur = 0.55
    n = int(sr * dur)
    out = []
    for i in range(n):
        t = i / sr
        s = (
            math.sin(2 * math.pi * 1920.0 * t) * 0.34
            + math.sin(2 * math.pi * 3420.0 * t) * 0.20
        ) * math.exp(-t * 9.0)
        out.append(s * 0.78)
    write_stereo_wav(path, out, sr)


def synth_anatolian_lowkey_bgm(path: Path, total_sec: float, sr: int = 48000) -> None:
    """
    Hypnotic Chill Lo-Fi Rhodes with subtle Anatolian Hijaz/Kurdi flavor (zero loud EDM, proper phase accumulation!):
    - Dreamy warm vintage Rhodes chords (Dm9 -> Cmaj7 -> Bbmaj7 -> A7b9)
    - Soft hypnotic plucked oud/bell motif + pillowy lo-fi boom-bap pocket at 86 BPM
    """
    bpm = 86.0
    beat_sec = 60.0 / bpm
    n = int(sr * total_sec)
    buf = [0.0] * n
    chords = [
        [146.83, 174.61, 220.00, 261.63],  # Dm7
        [130.81, 164.81, 196.00, 246.94],  # Cmaj7
        [116.54, 146.83, 174.61, 220.00],  # Bbmaj7
        [110.00, 146.83, 174.61, 207.65],  # A7sus/alt
    ]
    basses = [73.42, 65.41, 58.27, 55.00]
    melody = [440.00, 0.0, 466.16, 440.00, 392.00, 0.0, 349.23, 329.63]
    rng = random.Random(21021)

    chord_phases = [0.0, 0.0, 0.0, 0.0]
    bass_phase = 0.0
    mel_phase = 0.0

    for i in range(n):
        t = i / sr
        bp = t / beat_sec
        bi = int(bp)
        bt = (bp - bi) * beat_sec
        bar = (bi // 4) % len(chords)
        step8 = int(bp * 2.0) % len(melody)
        st8 = ((bp * 2.0) - int(bp * 2.0)) * (beat_sec * 0.5)

        wobble = 1.0 + 0.0020 * math.sin(2.0 * math.pi * 0.68 * t)

        chord_t = (bp % 4.0) * beat_sec
        c_env = min(1.0, chord_t / 0.04) * math.exp(-chord_t * 0.68)
        rhodes = 0.0
        for ci, cf in enumerate(chords[bar]):
            chord_phases[ci] += (2.0 * math.pi * cf * wobble) / sr
            p = chord_phases[ci]
            rhodes += (math.sin(p) + 0.14 * math.sin(2.0 * p)) * 0.105
        rhodes *= c_env

        mf = melody[step8]
        mel = 0.0
        if mf > 0.0:
            mel_phase += (2.0 * math.pi * mf * wobble) / sr
            m_env = min(1.0, st8 / 0.012) * math.exp(-st8 * 5.8)
            mel = (math.sin(mel_phase) + 0.18 * math.sin(2.0 * mel_phase)) * m_env * 0.092

        kick = 0.0
        if bi % 4 == 0 and bt < 0.18:
            kf = 82.0 * math.exp(-bt * 22.0) + 42.0
            kick = math.sin(2.0 * math.pi * kf * bt) * math.exp(-bt * 14.0) * 0.34
        elif bi % 4 == 2 and bt >= beat_sec * 0.5 and (bt - beat_sec * 0.5) < 0.18:
            kt = bt - beat_sec * 0.5
            kf = 82.0 * math.exp(-kt * 22.0) + 42.0
            kick = math.sin(2.0 * math.pi * kf * kt) * math.exp(-kt * 14.0) * 0.28

        snare = 0.0
        if bi % 2 == 1 and bt < 0.085:
            snare = (rng.random() * 2.0 - 1.0) * math.exp(-bt * 42.0) * 0.12

        bass_phase += (2.0 * math.pi * basses[bar] * wobble) / sr
        bass = math.sin(bass_phase) * 0.24 * (0.62 + 0.38 * math.exp(-chord_t * 1.4))

        fade = min(1.0, t / 0.25) * min(1.0, max(0.0, (total_sec - t) / 0.45))
        buf[i] = (rhodes + mel + kick + snare + bass) * 0.72 * fade

    raw = path.with_suffix(".raw.wav")
    write_stereo_wav(raw, buf, sr)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(raw),
            "-af", "lowpass=f=3600,loudnorm=I=-22:TP=-2.0:LRA=6",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(path),
        ],
        check=True,
    )
    raw.unlink(missing_ok=True)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    tmp_dir = OUT_DIR / "_tmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    api_key = load_gemini_key()

    cur = 6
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
        postprocess_lowkey_wav(raw, clean, tempo=1.24)
        rms = extract_rms_60fps(clean, FPS)
        sf = cur
        ef = sf + len(rms)
        delay_ms = int(round((sf / FPS) * 1000))
        ff_in.extend(["-i", str(clean)])
        flt.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[a{i}]")
        items.append({
            "id": ln["id"],
            "text": ln["caption_text"],
            "ttsText": ln["tts_text"],
            "mode": ln["mode"],
            "redWords": ln["redWords"],
            "startFrame": sf,
            "endFrame": ef,
            "words": build_weighted_words(ln["caption_text"], sf, ef),
            "rms": rms,
        })
        cur = ef + max(5, int(round(ln["gap"] * FPS)))

    total_frames = cur + 24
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
    synth_melon_whoosh(OUT_DIR / "sfx_melon_whoosh.wav")
    synth_poof_morph(OUT_DIR / "sfx_poof_morph.wav")
    synth_sizzle_smoke(OUT_DIR / "sfx_sizzle_smoke.wav")
    synth_halay_davul(OUT_DIR / "sfx_halay_davul.wav")
    synth_crunch_plate(OUT_DIR / "sfx_crunch_plate.wav")
    synth_anatolian_lowkey_bgm(OUT_DIR / "bgm_anatolian_lowkey.wav", total_sec)

    manifest = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 3),
        "voFile": "audio/amedspor_sampiyon_v27/vo_master.wav",
        "bgmFile": "audio/amedspor_sampiyon_v27/bgm_anatolian_lowkey.wav",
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
