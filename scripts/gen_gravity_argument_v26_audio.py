"""
Engine V26 Audio, Foley & BGM Generator for:
  "In This Town, Every Time You Lose An Argument, Your Gravity Doubles"
  (InThisTownGravityArgumentV26)

- Uses genuine calm, deadpan, witty English `Puck` via 5-model Gemini TTS cascade:
  1. gemini-3.8-flash-tts (Interactions API)
  2. gemini-3.8-flash-lite-tts (Interactions API)
  3. gemini-3.1-flash-tts-preview (generateContent API)
  4. gemini-2.5-flash-preview-tts (generateContent API)
  5. gemini-2.5-pro-preview-tts (generateContent API)
- Strictly calm & conversational (NO `!` in TTS input, -16 LUFS, warm EQ -2.2 dB @ 3.2 kHz).
- Synthesizes bespoke Cinema Foley, Sub-Bass Drops & Two-Act Storytelling/Lounge BGM:
  * sfx_spoon_clang.wav    (metal spoon slamming straight through oak table)
  * sfx_plate_slide.wav    (ceramic pancake plate sliding smoothly on kitchen tile)
  * sfx_stomp_crack.wav    (heavy 16G footstep concrete seismic thud + fracture)
  * sfx_rope_creak.wav     (cartoonish taut tether rope stretch)
  * sfx_whoosh.wav         (crisp GPU whip-pan camera transition air whoosh)
  * sfx_record_scratch.wav (comedic freeze/reveal scratch on Nugget trash photo)
  * sfx_sub_drop_4096.wav  (massive 45-85 Hz chest-punch sub-bass drop + wood floor shatter)
  * sfx_couch_land.wav     (sub-bass drop + plush leather sofa thump for Dad's twist)
  * sfx_lounge_hum.wav     (ultra-soft neon/cavern room tone — kept tiny in mix!)
  * bgm_master.wav         (Act 1-3 cheeky pizzicato storytelling -> comedic mute-drop -> Act 4 warm Wrong Club lo-fi groove)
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
OUT_DIR = ROOT / "public" / "audio" / "gravity_argument_v26"
FPS = 60
VOICE_NAME = "Puck"

INTERACTIONS_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions"
INTERACTIONS_MODELS = ("gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts")
GENCONTENT_MODELS = (
    "gemini-3.1-flash-tts-preview",
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-pro-preview-tts",
)
EXHAUSTED: set[str] = set()

LINES: list[dict[str, Any]] = [
    {
        "id": "l01_hook",
        "speaker": "leo",
        "text": "In this town, every time you lose an argument, your personal gravity doubles.",
        "style": "calm, deadpan, witty young American storyteller introducing a bizarre rule at an even conversational volume, never shouting",
        "mood": "deadpan",
        "gap": 0.14,
    },
    {
        "id": "l02_dad",
        "speaker": "leo",
        "text": "My dad lost one debate to my mom about GPS directions in 2019. He has not left that floor tile since. We just slide pancakes under his chin.",
        "style": "dry comedic deadpan storytelling, relaxed conversational pace, amused understatement, even volume",
        "mood": "chill",
        "gap": 0.16,
    },
    {
        "id": "l03_gus",
        "speaker": "leo",
        "text": "My best friend Gus argued with a five-year-old about whether hot dogs are sandwiches. He lost. Now every step he takes cracks the sidewalk like an earthquake.",
        "style": "witty, slightly amused matter-of-fact narrator, crisp clear articulation, calm steady volume, never yelling",
        "mood": "curious",
        "gap": 0.16,
    },
    {
        "id": "l04_teacher",
        "speaker": "leo",
        "text": "Meanwhile, if you win an argument, your gravity gets cut in half. My math teacher won forty debates in a row. We had to tie him to a fire hydrant so he would not float into orbit.",
        "style": "casual deadpan observational comedy, crisp conversational flow, light ironic charm, smooth even volume",
        "mood": "smug",
        "gap": 0.18,
    },
    {
        "id": "l05_nugget",
        "speaker": "leo",
        "text": "Me, I stay at a clean one G because I never argue. Until yesterday, when my neighbor Dave called my dog Nugget mid. I could not let that slide. We debated for four hours straight inside the coffee shop.",
        "style": "conversational storyteller starting calm and slightly defensive in a funny relatable way, steady volume without shouting",
        "mood": "curious",
        "gap": 0.15,
    },
    {
        "id": "l06_smash",
        "speaker": "leo",
        "text": "Right when I was winning, Dave pulled up a photo of Nugget sneezing into a trash can. The whole cafe voted for Dave. My gravity spiked to four thousand ninety-six G, and I punched straight through the floorboards.",
        "style": "tight dramatic storytelling with comedic disbelief, clear enunciated punchlines, steady controlled volume never screaming",
        "mood": "panicked",
        "gap": 0.22,
    },
    {
        "id": "l07_club",
        "speaker": "leo",
        "text": "I landed inside a secret cavern underneath the town. Turns out, every guy who ever lost an argument is down here. Free pizza. Zero taxes. Giant TVs. Nobody can come down here to argue with you.",
        "style": "intrigued relaxed storytelling revealing a hilarious cozy secret, warm witty delivery, calm steady volume",
        "mood": "proud",
        "gap": 0.16,
    },
    {
        "id": "l08_twist",
        "speaker": "leo",
        "text": "Nobody loses by accident anymore. Five minutes later, my dad told my mom she missed the exit in 2019, and boom, right onto the couch. So yeah, hot dogs are sandwiches. Prove me wrong in the comments, I dare you.",
        "style": "cheeky conspiratorial smirk in the voice, playful deadpan finale, smooth confident conversational ending, never loud",
        "mood": "mischievous",
        "gap": 0.14,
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
    raise RuntimeError("GEMINI_API_KEY not found in environment or .env")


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
        print(f"[TTS] {model} ({VOICE_NAME}) try {attempt + 1}: {text[:52]}...", flush=True)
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
                time.sleep(16 if err.code == 429 else 4)
            else:
                raise


def call_gencontent_tts(model: str, text: str, style: str, out_raw: Path, api_key: str) -> None:
    if model in EXHAUSTED:
        raise RuntimeError(f"{model} exhausted")
    prompt = f"Read aloud in a {style} tone (do not shout, keep volume smooth and even): {text}"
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
                time.sleep(22 if err.code == 429 else 5)
            else:
                raise


def synth_puck_line(text: str, style: str, out_raw: Path, api_key: str) -> str:
    clean_text = text.replace("!", ".")
    for model in INTERACTIONS_MODELS:
        if model in EXHAUSTED:
            continue
        try:
            call_interactions_tts(model, clean_text, style, out_raw, api_key)
            return model
        except Exception:
            continue
    for model in GENCONTENT_MODELS:
        if model in EXHAUSTED:
            continue
        try:
            call_gencontent_tts(model, clean_text, style, out_raw, api_key)
            return model
        except Exception:
            continue
    raise RuntimeError("All 5 Gemini Puck TTS models failed or exhausted!")


def postprocess_puck_wav(raw_wav: Path, clean_wav: Path, tempo: float = 1.09) -> None:
    """
    Calm V5/V6 mastering:
    - Trim leading/trailing silence + trim internal dead pauses > 0.24s
    - Snappy conversational tempo (1.09x — punchy yet completely natural!)
    - Warm EQ (-2.2 dB @ 3.2 kHz, gentle high-pass 80 Hz)
    - Smooth broadcast -16 LUFS loudnorm (never harsh or shouting!)
    """
    af = (
        "highpass=f=80,"
        "silenceremove=start_periods=1:start_silence=0.03:start_threshold=-42dB"
        ":stop_periods=-1:stop_duration=0.24:stop_threshold=-40dB,"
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


def synth_spoon_clang(path: Path, sr: int = 48000) -> None:
    dur = 0.85
    n = int(sr * dur)
    rng = random.Random(101)
    out = []
    for i in range(n):
        t = i / sr
        wood_thud = math.sin(2 * math.pi * (140.0 * math.exp(-t * 16.0) + 52.0) * t) * math.exp(-t * 14.0) * 0.72
        metal = (
            math.sin(2 * math.pi * 1840.0 * t) * 0.32
            + math.sin(2 * math.pi * 2790.0 * t) * 0.22
            + math.sin(2 * math.pi * 4120.0 * t) * 0.14
        ) * math.exp(-t * 8.5)
        snap = (rng.random() * 2 - 1) * math.exp(-t * 48.0) * 0.45
        out.append((wood_thud + metal + snap) * 0.85)
    write_stereo_wav(path, out, sr)


def synth_plate_slide(path: Path, sr: int = 48000) -> None:
    dur = 1.15
    n = int(sr * dur)
    rng = random.Random(202)
    lp = 0.0
    out = []
    for i in range(n):
        t = i / sr
        env = math.sin(min(1.0, t / 0.15) * math.pi * 0.5) * math.exp(-max(0.0, t - 0.18) * 3.1)
        nz = rng.random() * 2 - 1
        lp += (nz - lp) * 0.08
        scrape = (lp * 0.55 + math.sin(2 * math.pi * (620.0 - 180.0 * t) * t) * 0.18) * env
        clink = math.sin(2 * math.pi * 2460.0 * t) * math.exp(-((t - 0.82) ** 2) / 0.0008) * 0.26
        out.append((scrape + clink) * 0.65)
    write_stereo_wav(path, out, sr)


def synth_stomp_crack(path: Path, sr: int = 48000) -> None:
    dur = 0.72
    n = int(sr * dur)
    rng = random.Random(303)
    lp = 0.0
    out = []
    for i in range(n):
        t = i / sr
        sub = math.sin(2 * math.pi * (88.0 * math.exp(-t * 10.0) + 38.0) * t) * math.exp(-t * 7.5) * 0.78
        nz = rng.random() * 2 - 1
        lp += (nz - lp) * 0.22
        crack = lp * math.exp(-t * 19.0) * 0.55
        gravel = (rng.random() * 2 - 1) * math.exp(-((t - 0.09) ** 2) / 0.003) * 0.30
        out.append((sub + crack + gravel) * 0.85)
    write_stereo_wav(path, out, sr)


def synth_rope_creak(path: Path, sr: int = 48000) -> None:
    dur = 1.2
    n = int(sr * dur)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / sr
        env = math.sin(min(1.0, t / 0.2) * math.pi * 0.5) * min(1.0, (dur - t) / 0.3)
        f = 220.0 + 75.0 * math.sin(2 * math.pi * 2.4 * t) + 18.0 * math.sin(2 * math.pi * 17.0 * t)
        phase += 2 * math.pi * f / sr
        creak = (math.sin(phase) * 0.45 + math.sin(phase * 2.02) * 0.25) * (0.65 + 0.35 * math.sin(2 * math.pi * 11.0 * t))
        out.append(creak * env * 0.48)
    write_stereo_wav(path, out, sr)


def synth_whoosh(path: Path, sr: int = 48000) -> None:
    dur = 0.36
    n = int(sr * dur)
    rng = random.Random(404)
    lp = 0.0
    out = []
    for i in range(n):
        t = i / sr
        u = t / dur
        env = math.sin(u * math.pi) ** 1.7
        cutoff = 0.04 + 0.22 * math.sin(u * math.pi)
        nz = rng.random() * 2 - 1
        lp += (nz - lp) * cutoff
        tone = math.sin(2 * math.pi * (140.0 + 260.0 * math.sin(u * math.pi)) * t) * 0.14
        out.append((lp * 1.15 + tone) * env * 0.72)
    write_stereo_wav(path, out, sr)


def synth_record_scratch(path: Path, sr: int = 48000) -> None:
    dur = 0.52
    n = int(sr * dur)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / sr
        env = min(1.0, t / 0.02) * math.exp(-t * 5.2)
        f = 920.0 * math.exp(-t * 4.5) + 190.0 * math.sin(2 * math.pi * 19.0 * t)
        phase += 2 * math.pi * max(60.0, f) / sr
        sig = math.tanh((math.sin(phase) + 0.5 * math.sin(phase * 2.3)) * 1.9) * 0.58
        out.append(sig * env)
    write_stereo_wav(path, out, sr)


def synth_sub_drop_4096(path: Path, sr: int = 48000) -> None:
    """Deep cinema 45-85 Hz chest-punch sub-bass drop + oak floorboard explosion!"""
    dur = 2.4
    n = int(sr * dur)
    rng = random.Random(505)
    lp = 0.0
    out = []
    phase = 0.0
    for i in range(n):
        t = i / sr
        freq = 92.0 * math.exp(-t * 2.4) + 42.0
        phase += 2 * math.pi * freq / sr
        sub = math.sin(phase) * min(1.0, t / 0.015) * math.exp(-t * 1.45) * 0.82
        nz = rng.random() * 2 - 1
        lp += (nz - lp) * 0.18
        shatter = lp * math.exp(-t * 8.5) * 0.62
        splinter = (rng.random() * 2 - 1) * math.exp(-((t - 0.16) ** 2) / 0.004) * 0.45
        rumble = math.sin(2 * math.pi * 46.0 * t) * math.exp(-t * 1.8) * 0.32
        out.append(math.tanh((sub + shatter + splinter + rumble) * 1.15) * 0.90)
    write_stereo_wav(path, out, sr)


def synth_couch_land(path: Path, sr: int = 48000) -> None:
    """Punchy sub-bass drop + comedic leather sofa spring bounce."""
    dur = 1.4
    n = int(sr * dur)
    rng = random.Random(606)
    lp = 0.0
    out = []
    phase = 0.0
    for i in range(n):
        t = i / sr
        f = 86.0 * math.exp(-t * 5.0) + 44.0
        phase += 2 * math.pi * f / sr
        sub = math.sin(phase) * math.exp(-t * 2.8) * 0.78
        nz = rng.random() * 2 - 1
        lp += (nz - lp) * 0.12
        thump = lp * math.exp(-t * 16.0) * 0.48
        boing = math.sin(2 * math.pi * (165.0 + 35.0 * math.sin(2 * math.pi * 7.5 * t)) * t) * math.exp(-((t - 0.24) ** 2) / 0.018) * 0.22
        out.append(math.tanh((sub + thump + boing) * 1.1) * 0.85)
    write_stereo_wav(path, out, sr)


def synth_lounge_hum(path: Path, sr: int = 48000) -> None:
    """Ultra-soft cozy underground neon buzz (strictly low amplitude!)."""
    dur = 4.0
    n = int(sr * dur)
    out = []
    for i in range(n):
        t = i / sr
        env = min(1.0, t / 0.35) * min(1.0, (dur - t) / 0.35)
        hum = (math.sin(2 * math.pi * 120.0 * t) * 0.25 + math.sin(2 * math.pi * 240.0 * t) * 0.10) * env
        out.append(hum * 0.25)
    write_stereo_wav(path, out, sr)


def synth_two_act_bgm(
    path: Path,
    total_sec: float,
    mute_start: float,
    mute_end: float,
    lounge_start: float,
    sr: int = 48000,
) -> None:
    """
    Two-Act Viral Storytelling BGM:
    - Acts 1–3 (0..mute_start): Cheeky upbeat Pixar pizzicato marimba & upright bass groove
    - Comedic Mute-Drop (mute_start..mute_end): Sudden silence on Nugget sneeze screenshot -> 4096G smash!
    - Act 4 (lounge_start..end): Warm triumphant jazzy lo-fi VIP lounge Rhodes + chill sub-bass groove!
    """
    n = int(sr * total_sec)
    out = [0.0] * n

    pizz_bpm = 122.0
    pizz_beat = 60.0 / pizz_bpm
    pizz_mel = [261.63, 329.63, 392.00, 329.63, 293.66, 349.23, 440.00, 392.00]
    pizz_bass = [130.81, 130.81, 98.00, 98.00, 110.00, 110.00, 146.83, 98.00]

    lounge_bpm = 96.0
    lounge_beat = 60.0 / lounge_bpm
    # Warm major-7th Rhodes chords (Cmaj7 -> Fmaj7 -> Dm7 -> G9)
    chords = [
        [261.63, 329.63, 392.00, 493.88],
        [174.61, 220.00, 261.63, 329.63],
        [293.66, 349.23, 440.00, 523.25],
        [196.00, 246.94, 293.66, 349.23],
    ]
    lounge_bass = [65.41, 87.31, 73.42, 98.00]

    for i in range(n):
        t = i / sr
        fade_end = min(1.0, max(0.0, (total_sec - t) / 1.2))
        if mute_start <= t < mute_end:
            out[i] = 0.0
            continue

        if t < lounge_start:
            # Cheeky pizzicato storytelling groove
            bp = t / pizz_beat
            bi = int(bp)
            bt = (bp - bi) * pizz_beat
            note_f = pizz_mel[bi % len(pizz_mel)]
            bass_f = pizz_bass[(bi // 2) % len(pizz_bass)]
            pluck = (
                math.sin(2 * math.pi * note_f * t) * 0.55
                + math.sin(2 * math.pi * note_f * 2.0 * t) * 0.20
            ) * math.exp(-bt * 12.5)
            bass = math.sin(2 * math.pi * bass_f * t) * math.exp(-bt * 5.5) * 0.45
            # Light woody rim tick on offbeats
            tick = math.sin(2 * math.pi * 1180.0 * t) * math.exp(-bt * 45.0) * (0.12 if bi % 2 == 1 else 0.05)
            out[i] = (pluck * 0.36 + bass * 0.42 + tick) * fade_end * 0.58
        else:
            # Warm VIP Wrong Club lo-fi lounge groove
            lt = t - lounge_start
            env_in = min(1.0, lt / 0.45)
            bp = lt / lounge_beat
            bi = int(bp)
            bt = (bp - bi) * lounge_beat
            bar_idx = (bi // 4) % len(chords)
            bar_t = ((bp % 4.0) * lounge_beat)
            ch_env = min(1.0, bar_t / 0.04) * math.exp(-bar_t * 0.65)
            rhodes = 0.0
            for cf in chords[bar_idx]:
                rhodes += math.sin(2 * math.pi * cf * t) * 0.16
            bf = lounge_bass[bar_idx]
            sub_bass = math.sin(2 * math.pi * bf * t) * math.exp(-bt * 2.8) * 0.48
            # Soft chill kick on beats 0 and 2
            kick = 0.0
            if bi % 2 == 0 and bt < 0.18:
                kf = 105.0 * math.exp(-bt * 24.0) + 46.0
                kick = math.sin(2 * math.pi * kf * bt) * math.exp(-bt * 16.0) * 0.38
            out[i] = (rhodes * ch_env * 0.55 + sub_bass * 0.48 + kick * 0.45) * env_in * fade_end * 0.62

    write_stereo_wav(path, out, sr)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    tmp_dir = OUT_DIR / "_tmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    api_key = load_gemini_key()
    lead_in_frames = 14
    tail_frames = 42
    cur_frame = lead_in_frames

    items: list[dict[str, Any]] = []
    ffmpeg_inputs: list[str] = []
    filter_parts: list[str] = []

    for i, ln in enumerate(LINES):
        raw_wav = tmp_dir / f"{ln['id']}_raw.wav"
        clean_wav = tmp_dir / f"{ln['id']}_clean.wav"
        if not (clean_wav.exists() and clean_wav.stat().st_size > 12000):
            if i > 0:
                time.sleep(3.5)
            used_model = synth_puck_line(ln["text"], ln["style"], raw_wav, api_key)
            postprocess_puck_wav(raw_wav, clean_wav, tempo=1.09)
            print(f"[DONE] {ln['id']} via {used_model}", flush=True)

        rms = extract_rms_60fps(clean_wav, FPS)
        n_f = len(rms)
        start_f = cur_frame
        end_f = start_f + n_f
        delay_ms = int(round((start_f / float(FPS)) * 1000))
        ffmpeg_inputs.extend(["-i", str(clean_wav)])
        filter_parts.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[a{i}]")

        items.append({
            "id": ln["id"],
            "speaker": ln["speaker"],
            "text": ln["text"],
            "mood": ln["mood"],
            "startFrame": start_f,
            "endFrame": end_f,
            "words": build_weighted_words(ln["text"], start_f, end_f),
            "rms": rms,
        })
        cur_frame = end_f + max(8, int(round(ln["gap"] * FPS)))

    total_frames = cur_frame + tail_frames
    total_sec = total_frames / float(FPS)

    vo_master = OUT_DIR / "vo_master.wav"
    mix_labels = "".join(f"[a{i}]" for i in range(len(items)))
    amix = (
        f"{';'.join(filter_parts)};"
        f"{mix_labels}amix=inputs={len(items)}:duration=longest:normalize=0,"
        f"apad=whole_dur={total_sec:.3f},alimiter=limit=0.95[out]"
    )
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

    # Synthesize all bespoke Foley & Cinema SFX
    synth_spoon_clang(OUT_DIR / "sfx_spoon_clang.wav")
    synth_plate_slide(OUT_DIR / "sfx_plate_slide.wav")
    synth_stomp_crack(OUT_DIR / "sfx_stomp_crack.wav")
    synth_rope_creak(OUT_DIR / "sfx_rope_creak.wav")
    synth_whoosh(OUT_DIR / "sfx_whoosh.wav")
    synth_record_scratch(OUT_DIR / "sfx_record_scratch.wav")
    synth_sub_drop_4096(OUT_DIR / "sfx_sub_drop_4096.wav")
    synth_couch_land(OUT_DIR / "sfx_couch_land.wav")
    synth_lounge_hum(OUT_DIR / "sfx_lounge_hum.wav")

    # Compute exact comedic mute-drop & Act 4 lounge BGM transitions directly from manifest!
    smash_line = items[5]  # l06_smash
    club_line = items[6]   # l07_club
    mute_start_sec = (smash_line["startFrame"] + 15) / float(FPS)
    lounge_start_sec = (club_line["startFrame"] - 4) / float(FPS)
    synth_two_act_bgm(
        OUT_DIR / "bgm_master.wav",
        total_sec=total_sec,
        mute_start=mute_start_sec,
        mute_end=lounge_start_sec,
        lounge_start=lounge_start_sec,
    )

    manifest = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 2),
        "voFile": "audio/gravity_argument_v26/vo_master.wav",
        "bgmFile": "audio/gravity_argument_v26/bgm_master.wav",
        "lines": items,
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    # Clean tmp folder
    for p in tmp_dir.glob("*"):
        p.unlink(missing_ok=True)
    tmp_dir.rmdir()

    print(f"\n=== ALL AUDIO & SFX READY: {total_sec:.2f}s ({total_frames} frames @ {FPS}fps) ===", flush=True)
    for ln in items:
        print(f"  {ln['id']}: [{ln['startFrame']}..{ln['endFrame']}] ({(ln['endFrame']-ln['startFrame'])/FPS:.2f}s)", flush=True)


if __name__ == "__main__":
    main()
