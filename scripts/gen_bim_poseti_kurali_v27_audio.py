"""
Engine V27 — `@lowkey_turkish` Surreal Fever-Dream Audio & Weird Lo-Fi Generator:
  "BİM POŞETİ KURALI! 🛒⚽" (BimPosetiKuraliV27)

- Target: ~22-24 seconds (EXACT match to @lowkey_turkish's 399K & 235K Reels!)
- Hypnotic, sleepy, deadpan, slightly laid-back 2nd-person ("sen") Turkish `Puck` voiceover
  (ZERO hype announcer energy, ZERO screaming, matter-of-fact surreal deadpan!)
- Weird eerie-chill lo-fi Rhodes chord groove + dry surreal Foley SFX:
  * sfx_scanner_beep.wav   (crisp supermarket/turnstile green barcode BEEP!)
  * sfx_bag_rustle.wav     (plastic BİM bag crinkle over referee's head!)
  * sfx_tiny_whistle.wav   (absurd dry little referee tweet!)
  * sfx_pitch_slide.wav    (cartoonish heavy sliding/skid sound as 22 players slide left!)
  * sfx_hop_pop.wav        (snappy surreal portal "HOP!" launch pop!)
  * sfx_plate_clink.wav    (awkward quiet dinner fork/teapot clink at Meşe Sokağı 14!)
  * bgm_lowkey_lofi.wav    (hypnotic slightly detuned warm lo-fi Rhodes + muted vinyl bass!)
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
OUT_DIR = ROOT / "public" / "audio" / "bim_poseti_kurali_v27"
FPS = 60
VOICE_NAME = "Puck"

INTERACTIONS_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions"
GENCONTENT_MODELS = (
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-pro-preview-tts",
    "gemini-3.1-flash-tts-preview",
)
INTERACTIONS_MODELS = ("gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts")
EXHAUSTED: set[str] = set()

LINES: list[dict[str, Any]] = [
    {
        "id": "b01_turnike",
        "tts_text": "Stada biletsiz giriyorsun. Güvenlik soruyor, bilet nerde kardeş?",
        "caption_text": "Stada biletsiz giriyorsun. Güvenlik soruyor: Bilet nerde kardeş?",
        "style": "çok sakin, uykulu, hipnotize eden, hafif gevşek ve tamamen ölü-suratlı genç Türk dublajı; hiçbir heyecan göstermeden dümdüz okuyan",
        "mode": "default",
        "redWords": ["BİLETSİZ"],
        "gap": 0.04,
    },
    {
        "id": "b02_bim_poset",
        "tts_text": "Cebinden elli kuruşluk BİM poşeti çıkarıyorsun. Üstünde barkod var abi diyorsun. Bip. Yeşil ışık yanıyor. Kanunmuş lan bu.",
        "caption_text": "Cebinden 50 kuruşluk BİM POŞETİ çıkarıyorsun. Üstünde barkod var abi. BİP. YEŞİL IŞIK. KANUNMUŞ LAN BU!",
        "style": "aşırı sakin, uykulu, ölü-suratlı ve hipnotik Türk komedi dublajı; en saçma şeyi bile tamamen normalmiş gibi düz tonda söyleyen",
        "mode": "default",
        "redWords": ["BİM", "POŞETİ", "BİP", "KANUNMUŞ"],
        "gap": 0.05,
    },
    {
        "id": "b03_hakem",
        "tts_text": "Saha. Ördek terliklerle içeri yürüyorsun. Poşeti hakemin kafasına geçiriyorsun. Artık maçı sen yönetiyorsun.",
        "caption_text": "SAHA. Ördek terliklerle içeri yürüyorsun. Poşeti HAKEMİN kafasına geçiriyorsun. Artık maçı SEN yönetiyorsun.",
        "style": "hipnotik, uykulu, ölü-suratlı, hafif gevşek ve sıfır bağırmalı genç Türk anlatıcısı",
        "mode": "default",
        "redWords": ["SAHA", "HAKEMİN", "SEN"],
        "gap": 0.04,
    },
    {
        "id": "b04_sola",
        "tts_text": "Düdüğü çalıyorsun. Ama saha bi tek sola yatıyor. Yirmi iki futbolcu korner direğine kayıyor.",
        "caption_text": "Düdüğü çalıyorsun. Ama saha Bİ TEK SOLA yatıyor. 22 futbolcu korner direğine kayıyor.",
        "style": "sakin, uykulu, tuhaf ve ölü-suratlı hipnotik Türkçe dublaj; sanki rüya anlatır gibi düz tonda",
        "mode": "default",
        "redWords": ["SOLA", "KAYIYOR"],
        "gap": 0.05,
    },
    {
        "id": "b05_mahmut",
        "tts_text": "Hop. Meşe Sokağı on dört. İçeride bi aile. Baba Mahmut sana dönüyor. Tuzu uzat İsmail diyor.",
        "caption_text": "HOP! MEŞE SOKAĞI 14. İçeride bi aile. Baba Mahmut sana dönüyor: Tuzu uzat İSMAİL.",
        "style": "tamamen ifadesiz, uykulu, hipnotik ve kuru komik Türkçe dublaj; son cümlede iyice sakin ve absürt",
        "mode": "goldQuote",
        "redWords": ["HOP", "İSMAİL"],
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


def postprocess_lowkey_wav(raw_wav: Path, clean_wav: Path, tempo: float = 1.28) -> None:
    """Deadpan hypnotic @lowkey_turkish mastering: slightly deeper/warmer, crisp trim, zero shrillness!"""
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


def synth_scanner_beep(path: Path, sr: int = 48000) -> None:
    """Super crisp Turkish BİM / turnstile barcode scanner BEEP + mechanical clack!"""
    dur = 0.28
    n = int(sr * dur)
    out = []
    for i in range(n):
        t = i / sr
        env = min(1.0, t / 0.008) * min(1.0, (dur - t) / 0.03)
        beep = math.sin(2 * math.pi * 2480.0 * t) * 0.62 if t < 0.16 else 0.0
        clack = math.sin(2 * math.pi * 180.0 * (t - 0.15)) * math.exp(-(t - 0.15) * 35.0) * 0.55 if t >= 0.15 else 0.0
        out.append((beep + clack) * env * 0.78)
    write_stereo_wav(path, out, sr)


def synth_bag_rustle(path: Path, sr: int = 48000) -> None:
    """Dry comedic plastic BİM bag crinkle & plop over referee's head!"""
    dur = 0.48
    n = int(sr * dur)
    rng = random.Random(5050)
    prev = 0.0
    out = []
    for i in range(n):
        t = i / sr
        nz = rng.random() * 2 - 1
        hp = nz - prev * 0.85
        prev = nz
        burst = (0.4 + 0.6 * abs(math.sin(2 * math.pi * 11.0 * t))) * math.sin((t / dur) * math.pi)
        plop = math.sin(2 * math.pi * 115.0 * t) * math.exp(-t * 14.0) * 0.5
        out.append((hp * burst * 0.42 + plop) * 0.85)
    write_stereo_wav(path, out, sr)


def synth_tiny_whistle(path: Path, sr: int = 48000) -> None:
    dur = 0.36
    n = int(sr * dur)
    out = []
    for i in range(n):
        t = i / sr
        env = min(1.0, t / 0.015) * min(1.0, (dur - t) / 0.05)
        tr = 1.0 + 0.04 * math.sin(2 * math.pi * 40.0 * t)
        out.append((math.sin(2 * math.pi * 2900.0 * tr * t) * 0.48 + math.sin(2 * math.pi * 3240.0 * tr * t) * 0.28) * env * 0.55)
    write_stereo_wav(path, out, sr)


def synth_pitch_slide(path: Path, sr: int = 48000) -> None:
    """Surreal cartoonish tilted-ground heavy slide whoosh!"""
    dur = 1.35
    n = int(sr * dur)
    rng = random.Random(5051)
    lp = 0.0
    out = []
    phase = 0.0
    for i in range(n):
        t = i / sr
        u = t / dur
        f = 420.0 * (0.28 ** u)
        phase += 2 * math.pi * f / sr
        lp = lp * 0.90 + (rng.random() * 2 - 1) * 0.10
        env = math.sin(u * math.pi)
        out.append((math.sin(phase) * 0.38 + lp * 0.58) * env * 0.78)
    write_stereo_wav(path, out, sr)


def synth_hop_pop(path: Path, sr: int = 48000) -> None:
    """Snappy cartoon 'HOP!' warp pop into Meşe Sokağı 14!"""
    dur = 0.24
    n = int(sr * dur)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / sr
        u = t / dur
        f = 220.0 * (3.6 ** u)
        phase += 2 * math.pi * f / sr
        env = math.sin(u * math.pi)
        out.append(math.sin(phase) * env * 0.84)
    write_stereo_wav(path, out, sr)


def synth_plate_clink(path: Path, sr: int = 48000) -> None:
    """Awkward quiet Turkish dinner porcelain plate & teapot lid clink!"""
    dur = 0.75
    n = int(sr * dur)
    out = []
    for i in range(n):
        t = i / sr
        s = (
            math.sin(2 * math.pi * 2180.0 * t) * 0.36
            + math.sin(2 * math.pi * 3840.0 * t) * 0.22
            + math.sin(2 * math.pi * 5420.0 * t) * 0.10
        ) * math.exp(-t * 8.5)
        out.append(s * 0.82)
    write_stereo_wav(path, out, sr)


def synth_lowkey_lofi_bgm(path: Path, total_sec: float, sr: int = 48000) -> None:
    """
    Signature `@lowkey_turkish` Weird Hypnotic Lo-Fi Fever-Dream Beat:
    - Proper phase-accumulated warm vintage Rhodes Maj7/Min9 chords (zero FM siren bug!)
    - Soft dreamy high Rhodes bell motif + mellow sub-bass
    - Soft muted lo-fi hip-hop kick/brush-snare pocket at 84 BPM (chill, eerie, hypnotic!)
    """
    bpm = 84.0
    beat_sec = 60.0 / bpm
    n = int(sr * total_sec)
    buf = [0.0] * n
    # Hypnotic dreamy indie-lofi chord cycle (Fmaj7 -> Em7 -> Dm9 -> Cmaj7)
    chords = [
        [174.61, 220.00, 261.63, 329.63],
        [164.81, 196.00, 246.94, 293.66],
        [146.83, 174.61, 220.00, 329.63],
        [130.81, 164.81, 196.00, 246.94],
    ]
    basses = [87.31, 82.41, 73.42, 65.41]
    # Sparse hypnotic 4-note music-box / Rhodes motif (weird fever-dream signature!)
    melody = [523.25, 0.0, 493.88, 440.00, 392.00, 0.0, 329.63, 349.23]
    rng = random.Random(42069)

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

        # Gentle true tape-speed pitch drift (proper phase accumulation — ZERO runaway!)
        wobble = 1.0 + 0.0022 * math.sin(2.0 * math.pi * 0.75 * t)

        # Warm electric Rhodes chord struck on beat 0 of every bar
        chord_t = (bp % 4.0) * beat_sec
        c_env = min(1.0, chord_t / 0.045) * math.exp(-chord_t * 0.65)
        rhodes = 0.0
        for ci, cf in enumerate(chords[bar]):
            chord_phases[ci] += (2.0 * math.pi * cf * wobble) / sr
            p = chord_phases[ci]
            rhodes += (math.sin(p) + 0.14 * math.sin(2.0 * p)) * 0.105
        rhodes *= c_env

        # Sparse dreamy lo-fi bell melody on off-beats
        mf = melody[step8]
        mel = 0.0
        if mf > 0.0:
            mel_phase += (2.0 * math.pi * mf * wobble) / sr
            m_env = min(1.0, st8 / 0.015) * math.exp(-st8 * 5.2)
            mel = (math.sin(mel_phase) + 0.12 * math.sin(3.0 * mel_phase)) * m_env * 0.095

        # Soft pillowy lo-fi kick on beats 0 and 2.5
        kick = 0.0
        if bi % 4 == 0 and bt < 0.18:
            kf = 82.0 * math.exp(-bt * 22.0) + 42.0
            kick = math.sin(2.0 * math.pi * kf * bt) * math.exp(-bt * 14.0) * 0.34
        elif bi % 4 == 2 and bt >= beat_sec * 0.5 and (bt - beat_sec * 0.5) < 0.18:
            kt = bt - beat_sec * 0.5
            kf = 82.0 * math.exp(-kt * 22.0) + 42.0
            kick = math.sin(2.0 * math.pi * kf * kt) * math.exp(-kt * 14.0) * 0.28

        # Soft muffled brush snare on beats 1 & 3
        snare = 0.0
        if bi % 2 == 1 and bt < 0.085:
            snare = (rng.random() * 2.0 - 1.0) * math.exp(-bt * 42.0) * 0.12

        # Deep warm round sub-bass (proper phase accumulation!)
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
        postprocess_lowkey_wav(raw, clean, tempo=1.28)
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

    synth_scanner_beep(OUT_DIR / "sfx_scanner_beep.wav")
    synth_bag_rustle(OUT_DIR / "sfx_bag_rustle.wav")
    synth_tiny_whistle(OUT_DIR / "sfx_tiny_whistle.wav")
    synth_pitch_slide(OUT_DIR / "sfx_pitch_slide.wav")
    synth_hop_pop(OUT_DIR / "sfx_hop_pop.wav")
    synth_plate_clink(OUT_DIR / "sfx_plate_clink.wav")
    synth_lowkey_lofi_bgm(OUT_DIR / "bgm_lowkey_lofi.wav", total_sec)

    manifest = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 3),
        "voFile": "audio/bim_poseti_kurali_v27/vo_master.wav",
        "bgmFile": "audio/bim_poseti_kurali_v27/bgm_lowkey_lofi.wav",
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
