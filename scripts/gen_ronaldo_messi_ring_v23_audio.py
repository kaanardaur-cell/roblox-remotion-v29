"""
Engine V23 Emotional Audio & Fight SFX Generator for:
  "Ronaldo vs Messi — Boks Ringinde Kim Alır?!" (RonaldoVsMessiRingV23)

Uses Gemini 3.8 Flash TTS (`Puck`) via `audio_pipeline_v23.py` for expressive,
high-energy Turkish ringside announcer narration + authentic Ronaldo SIUUU clip
+ synthesized boxing bell, punch hits, crowd roar, shockwave KO, and hype arena BGM.
"""
import asyncio
import json
import math
import shutil
import struct
import subprocess
import wave
from pathlib import Path

from audio_pipeline_v23 import build_v23_audio_manifest

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio" / "ronaldo_messi_ring_v23"
SIUUU_SRC = ROOT / "public" / "audio" / "messi_vs_ronaldo_v16" / "siuuu_clip.wav"
PUNCH_SRC = ROOT / "public" / "audio" / "messi_vs_ronaldo_v16" / "sfx_punch.wav"
DOUBLE_KO_SRC = ROOT / "public" / "audio" / "messi_vs_ronaldo_v16" / "sfx_double_ko.wav"
WHOOSH_SRC = ROOT / "public" / "audio" / "messi_vs_ronaldo_v16" / "sfx_whoosh.wav"
CROWD_SRC = ROOT / "public" / "audio" / "kerem_town_v22" / "sfx_crowd.wav"
FLASH_SRC = ROOT / "public" / "audio" / "kerem_town_v22" / "sfx_flash.wav"

FPS = 60

LINES = [
    {
        "id": "s01_hook",
        "speaker": "announcer",
        "text": "Ronaldo mu alır, Messi mi? İkisi de bugün boks ringinde kozlarını paylaşıyor!",
        "mood": "hype",
        "style": "Explosive Turkish UFC and boxing ring announcer, hyped energetic fast delivery, stadium excitement",
        "gap": 0.14,
    },
    {
        "id": "s02_siuuu",
        "speaker": "announcer",
        "text": "Zil çaldı! Ronaldo daha ilk saniyeden efsane siüü patlamasıyla ringi salladı!",
        "mood": "hype",
        "style": "Fast breathless Turkish sports commentator, thrilled high energy, punchy emphasis on Zil çaldı and siüü",
        "gap": 0.65,  # Leaves crisp pocket for authentic SIUUU audio blast!
    },
    {
        "id": "s03_cr7_combo",
        "speaker": "announcer",
        "text": "Cristiano inanılmaz hızlı! Üçlü roket kombosuyla Messi'yi köşeye sıkıştırdı!",
        "mood": "angry",
        "style": "Intense rapid-fire Turkish boxing commentator calling a fierce punch combination, dramatic excitement",
        "gap": 0.16,
    },
    {
        "id": "s04_messi_counter",
        "speaker": "announcer",
        "text": "Ama Messi bambaşka! Çalım atar gibi yumruktan sıyrıldı, yıldırım gibi kontra aparkatı patlattı!",
        "mood": "hype",
        "style": "Amazed shocked Turkish football commentator erupting at an unbelievable counter-punch, snappy fast pace",
        "gap": 0.16,
    },
    {
        "id": "s05_cr7_kick",
        "speaker": "announcer",
        "text": "Ronaldo çıldırdı! Ringin ortasında uçan röveşata tekmesiyle ortalığı yıktı!",
        "mood": "screaming",
        "style": "Wildly hyped Turkish ringside commentator losing his mind at a flying bicycle kick, loud dynamic energy",
        "gap": 0.16,
    },
    {
        "id": "s06_worldcup",
        "speaker": "announcer",
        "text": "Durun bir saniye! Messi cebinden Dünya Kupası'nı çıkardı, Ronaldo'nun gözleri kamaştı!",
        "mood": "shocked",
        "style": "Comedic stunned Turkish commentator gasping in hilarious disbelief at a plot twist, expressive delivery",
        "gap": 0.16,
    },
    {
        "id": "s07_clash",
        "speaker": "announcer",
        "text": "İkisi de son gücüyle aynı anda vurdu! Ring patladı, hakem bile havaya uçtu!",
        "mood": "screaming",
        "style": "Peak climax Turkish announcer shouting in awe as the ring explodes and the referee flies away, epic energy",
        "gap": 0.22,
    },
    {
        "id": "s08_cta",
        "speaker": "announcer",
        "text": "İkisi de yıkılmadı, kazananı sen seçiyorsun! Ronaldo diyorsan beğen, Messi diyorsan yorumlara yaz!",
        "mood": "hype",
        "style": "Confident punchy Turkish viral Shorts outro announcer, urgent engaging call-to-action, crisp clear ending",
        "gap": 0.12,
    },
]


def write_mono_wav(path: Path, samples: list[float], sr: int = 48000) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        frames = bytearray()
        for s in samples:
            v = max(-32767, min(32767, int(s * 32767.0)))
            frames.extend(struct.pack("<hh", v, v))
        wf.writeframes(bytes(frames))


def synth_boxing_bell(path: Path, sr: int = 48000) -> None:
    """Crisp metallic 3-ring championship boxing bell (DING-DING-DING!)."""
    dur = 1.65
    n = int(sr * dur)
    buf = [0.0] * n
    strikes = [0.0, 0.24, 0.48]
    partials = [
        (880.0, 1.0, 3.2),
        (1768.0, 0.62, 4.4),
        (2642.0, 0.44, 5.8),
        (3535.0, 0.28, 7.2),
        (4610.0, 0.18, 9.5),
    ]
    for st in strikes:
        i0 = int(st * sr)
        for i in range(i0, n):
            t = (i - i0) / sr
            attack = min(1.0, t / 0.004)
            val = 0.0
            for freq, amp, decay in partials:
                val += amp * math.exp(-decay * t) * math.sin(2 * math.pi * freq * t)
            buf[i] += attack * val * 0.34
    write_mono_wav(path, [max(-0.95, min(0.95, x)) for x in buf], sr)


def synth_powerup_whoosh(path: Path, sr: int = 48000) -> None:
    """Anime aura power-up bass swell + shimmer for Messi World Cup & clash."""
    dur = 1.05
    n = int(sr * dur)
    buf = []
    phase = 0.0
    for i in range(n):
        t = i / sr
        env = math.sin(min(1.0, t / dur) * math.pi) ** 0.75
        freq = 110.0 + 520.0 * (t / dur) ** 1.6
        phase += 2 * math.pi * freq / sr
        sub = math.sin(2 * math.pi * (65.0 + 40.0 * t) * t)
        shimmer = math.sin(phase) * 0.45 + math.sin(phase * 2.02) * 0.25
        buf.append((sub * 0.5 + shimmer * 0.5) * env * 0.65)
    write_mono_wav(path, buf, sr)


def synth_hype_arena_bgm(path: Path, total_sec: float, sr: int = 48000) -> None:
    """High-energy championship fight trap/phonk-inspired stadium beat (138 BPM, punchy kick + dark synth bass + hi-hat)."""
    bpm = 138.0
    beat_sec = 60.0 / bpm
    n = int(sr * total_sec)
    buf = [0.0] * n
    bass_notes = [55.0, 55.0, 65.41, 61.74, 55.0, 55.0, 73.42, 65.41]  # A1-C2-B1-D2 tense arena riff
    lead_notes = [220.0, 261.63, 246.94, 293.66, 329.63, 293.66, 261.63, 246.94]

    for i in range(n):
        t = i / sr
        beat_pos = t / beat_sec
        beat_idx = int(beat_pos)
        b_frac = beat_pos - beat_idx
        bt = b_frac * beat_sec

        # Punchy 808 stadium kick on beats 0, 1.5, 2, 3
        kick = 0.0
        if beat_idx % 4 in (0, 2) or (beat_idx % 4 == 3 and b_frac < 0.5):
            if bt < 0.22:
                k_freq = 135.0 * math.exp(-bt * 24.0) + 42.0
                kick = math.sin(2 * math.pi * k_freq * bt) * math.exp(-bt * 11.0) * 0.65

        # Crisp snare clap on beats 1 and 3
        snare = 0.0
        if beat_idx % 4 in (1, 3) and bt < 0.14:
            # Deterministic metallic noise via prime sine sum
            nz = math.sin(i * 0.713) * math.sin(i * 1.931) * math.cos(i * 3.17)
            snare = (nz * 0.7 + math.sin(2 * math.pi * 195.0 * bt) * 0.3) * math.exp(-bt * 22.0) * 0.42

        # Driving 16th-note hi-hat
        sub16 = (beat_pos * 4.0) % 1.0
        hat_t = sub16 * (beat_sec * 0.25)
        hat = 0.0
        if hat_t < 0.04:
            hnz = math.sin(i * 2.71) * math.cos(i * 4.19)
            hat = hnz * math.exp(-hat_t * 90.0) * 0.12

        # Gritty arena synth bass
        b_freq = bass_notes[(beat_idx // 2) % len(bass_notes)]
        bass_env = math.exp(-bt * 3.2) * 0.4 + 0.6
        bass_raw = math.sin(2 * math.pi * b_freq * t) + 0.45 * math.sin(4 * math.pi * b_freq * t)
        bass = math.tanh(bass_raw * 1.8) * 0.28 * bass_env

        # Epic brass-synth tension stabs every 2 beats
        l_freq = lead_notes[(beat_idx // 2) % len(lead_notes)]
        lead_env = math.exp(-bt * 5.0)
        lead = (math.sin(2 * math.pi * l_freq * t) + 0.3 * math.sin(6 * math.pi * l_freq * t)) * lead_env * 0.11

        # Fade out cleanly over last 0.6s
        fade = min(1.0, t / 0.35) * min(1.0, max(0.0, (total_sec - t) / 0.6))
        buf[i] = max(-0.92, min(0.92, (kick + snare + hat + bass + lead) * 0.62 * fade))

    raw_tmp = path.with_suffix(".raw.wav")
    write_mono_wav(raw_tmp, buf, sr)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(raw_tmp),
            "-af", "lowpass=f=7500,loudnorm=I=-21:TP=-2.0:LRA=7",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            str(path),
        ],
        check=True,
    )
    raw_tmp.unlink(missing_ok=True)


def normalize_copy_sfx(src: Path, dst: Path, gain_db: float = 0.0) -> None:
    if not src.exists():
        return
    af = f"volume={gain_db}dB" if abs(gain_db) > 0.01 else "anull"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(src),
            "-af", af,
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            str(dst),
        ],
        check=True,
    )


async def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    manifest = await build_v23_audio_manifest(
        out_dir=OUT_DIR,
        public_rel_dir="audio/ronaldo_messi_ring_v23",
        voices={"announcer": "Puck"},
        lines=LINES,
        fps=FPS,
        lead_in_frames=10,
        tail_frames=42,
    )

    total_sec = manifest["totalSeconds"]
    synth_boxing_bell(OUT_DIR / "sfx_bell.wav")
    synth_powerup_whoosh(OUT_DIR / "sfx_powerup.wav")
    synth_hype_arena_bgm(OUT_DIR / "bgm_master.wav", total_sec)

    # Copy / normalize battle-tested authentic SFX & Ronaldo SIUUU clip
    normalize_copy_sfx(SIUUU_SRC, OUT_DIR / "sfx_siuuu.wav", gain_db=1.5)
    normalize_copy_sfx(PUNCH_SRC, OUT_DIR / "sfx_punch.wav", gain_db=1.0)
    normalize_copy_sfx(DOUBLE_KO_SRC, OUT_DIR / "sfx_double_ko.wav", gain_db=1.5)
    normalize_copy_sfx(WHOOSH_SRC, OUT_DIR / "sfx_whoosh.wav", gain_db=-1.0)
    normalize_copy_sfx(CROWD_SRC, OUT_DIR / "sfx_crowd.wav", gain_db=-2.0)
    normalize_copy_sfx(FLASH_SRC, OUT_DIR / "sfx_flash.wav", gain_db=-2.0)

    print("GENERATED:", OUT_DIR)
    print(f"Total: {manifest['totalFrames']} frames ({total_sec:.2f}s @ {FPS}fps)")
    for ln in manifest["lines"]:
        print(f"  {ln['id']}: [{ln['startFrame']}..{ln['endFrame']}] ({(ln['endFrame']-ln['startFrame'])/FPS:.2f}s) -> {ln['text']}")


if __name__ == "__main__":
    asyncio.run(main())
