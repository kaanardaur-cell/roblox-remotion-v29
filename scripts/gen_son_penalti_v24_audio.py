"""
Engine V24 Showcase Audio Generator:
  "90+4'te Son Penaltı!" (SonPenaltiV24)
- 100% Genuine Puck Turkish voiceover via upgraded 3-tier `audio_pipeline_v23.py` (atempo=1.14 snappy viral pace)
- Custom synthesized realistic football SFX:
  * Referee whistle (dual-pea trill)
  * Leather power-kick boom
  * Net swish + goal post rattle
  * Stadium crowd tension bed & MASSIVE goal roar eruption
  * Whip-pan / Crash-zoom transition whooshes
  * Epic Champions-style stadium hype BGM
"""
import asyncio
import math
import struct
import subprocess
import wave
from pathlib import Path

from audio_pipeline_v23 import build_v23_audio_manifest

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio" / "son_penalti_v24"
CROWD_SRC = ROOT / "public" / "audio" / "kerem_town_v22" / "sfx_crowd.wav"
WHISTLE_SRC = ROOT / "public" / "audio" / "kerem_town_v22" / "sfx_whistle.wav"
WHOOSH_SRC = ROOT / "public" / "audio" / "messi_vs_ronaldo_v16" / "sfx_whoosh_swing.wav"
FLASH_SRC = ROOT / "public" / "audio" / "kerem_town_v22" / "sfx_flash.wav"

FPS = 60

LINES = [
    {
        "id": "s01_spot",
        "speaker": "announcer",
        "text": "Dakika doksan artı dört, skor bir bir! Maçın kaderi tek bir penaltıya kaldı!",
        "mood": "hype",
        "style": "Dramatic intense Turkish Champions League football commentator, breathless high-stakes stadium tension",
        "gap": 0.10,
    },
    {
        "id": "s02_breath",
        "speaker": "announcer",
        "text": "Forvet topu noktaya koydu, geriye çekilip derin bir nefes aldı!",
        "mood": "focused",
        "style": "Focused hushed dramatic Turkish sports narrator building suspense before a penalty kick",
        "gap": 0.10,
    },
    {
        "id": "s03_gk",
        "speaker": "announcer",
        "text": "Kaleci eldivenlerini sıktı, gözünü toptan ayırmadan köşeyi bekliyor!",
        "mood": "focused",
        "style": "Tense sharp Turkish football commentator describing the goalkeeper's focus, crisp fast cadence",
        "gap": 0.10,
    },
    {
        "id": "s04_whistle",
        "speaker": "announcer",
        "text": "Hakem düdüğü çaldı! Koştu, sağ ayağıyla topu doksana füze gibi çaktı!",
        "mood": "screaming",
        "style": "Explosive rapid Turkish football announcer erupting as the striker runs up and blasts the penalty",
        "gap": 0.10,
    },
    {
        "id": "s05_goal",
        "speaker": "announcer",
        "text": "Kaleci son anda uçtu ama yetişemedi! Top doksandan ağlarla buluştu, goooool!",
        "mood": "screaming",
        "style": "Ecstatic legendary Turkish football commentator screaming GOOOOOL at a last-minute winner",
        "gap": 0.14,
    },
    {
        "id": "s06_slide",
        "speaker": "announcer",
        "text": "Bütün stadyum yıkıldı! Çimlerde efsane diz kayması geldi!",
        "mood": "hype",
        "style": "Joyful triumphant Turkish sports commentator celebrating a wild knee slide in a roaring stadium",
        "gap": 0.12,
    },
    {
        "id": "s07_cta",
        "speaker": "announcer",
        "text": "Sen olsan bu penaltıyı sağ köşeye mi vururdun, sol köşeye mi? Yorumlara yaz!",
        "mood": "hype",
        "style": "Energetic punchy Turkish viral Shorts outro announcer, clear fast engaging question",
        "gap": 0.10,
    },
]


def write_stereo_wav(path: Path, samples: list[float], sr: int = 48000) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        frames = bytearray()
        for s in samples:
            v = max(-32767, min(32767, int(max(-0.98, min(0.98, s)) * 32767.0)))
            frames.extend(struct.pack("<hh", v, v))
        wf.writeframes(bytes(frames))


def synth_soccer_kick_boom(path: Path, sr: int = 48000) -> None:
    """Crisp punchy leather football strike thump + sub-bass cannon boom."""
    dur = 0.55
    n = int(sr * dur)
    buf = []
    for i in range(n):
        t = i / sr
        attack = min(1.0, t / 0.0025)
        # Leather pop + heavy sub drop
        freq = 210.0 * math.exp(-t * 28.0) + 46.0
        body = math.sin(2 * math.pi * freq * t) * math.exp(-t * 10.5)
        slap = (math.sin(i * 1.37) * math.cos(i * 2.83)) * math.exp(-t * 52.0) * 0.55
        buf.append(attack * (body * 0.85 + slap * 0.45))
    write_stereo_wav(path, buf, sr)


def synth_net_swish_and_roar(path: Path, sr: int = 48000) -> None:
    """Crisp nylon net whip swish bursting into a triumphant stadium boom."""
    dur = 1.4
    n = int(sr * dur)
    buf = []
    for i in range(n):
        t = i / sr
        nz = math.sin(i * 0.83) * math.cos(i * 1.91) * math.sin(i * 3.17)
        swish = nz * math.exp(-((t - 0.10) ** 2) / 0.008) * 0.72
        thump = math.sin(2 * math.pi * (82.0 * math.exp(-t * 6.0) + 38.0) * t) * math.exp(-t * 4.5) * 0.65
        swell = nz * min(1.0, t / 0.35) * math.exp(-max(0.0, t - 0.4) * 1.4) * 0.28
        buf.append(swish + thump + swell)
    write_stereo_wav(path, buf, sr)


def synth_stadium_anthem_bgm(path: Path, total_sec: float, sr: int = 48000) -> None:
    """Dramatic Champions-style orchestral synth pulse + rising stadium drums (128 BPM)."""
    bpm = 128.0
    beat_sec = 60.0 / bpm
    n = int(sr * total_sec)
    buf = [0.0] * n
    # Heroic minor-to-triumphant chord progression (Dm -> Bb -> F -> C)
    roots = [73.42, 58.27, 87.31, 65.41]
    fifths = [110.0, 87.31, 130.81, 98.0]
    leads = [293.66, 349.23, 392.0, 440.0, 392.0, 349.23, 329.63, 293.66]

    for i in range(n):
        t = i / sr
        bp = t / beat_sec
        bi = int(bp)
        bf = bp - bi
        bt = bf * beat_sec

        # Cinematic stadium heartbeat kick
        kick = 0.0
        if bt < 0.24:
            kf = 125.0 * math.exp(-bt * 20.0) + 44.0
            kick = math.sin(2 * math.pi * kf * bt) * math.exp(-bt * 10.0) * 0.58

        # Crisp marching stadium snare on off-beats
        snare = 0.0
        if bi % 2 == 1 and bt < 0.14:
            nz = math.sin(i * 0.713) * math.cos(i * 2.13)
            snare = nz * math.exp(-bt * 24.0) * 0.28

        # Pulsing epic string-synth bass + fifth
        bar = (bi // 4) % len(roots)
        r_f = roots[bar]
        f_f = fifths[bar]
        pulse = 0.55 + 0.45 * math.exp(-((bp * 2.0) % 1.0) * 4.0)
        pad = (
            math.sin(2 * math.pi * r_f * t) * 0.5
            + math.sin(2 * math.pi * f_f * t) * 0.32
            + math.sin(2 * math.pi * r_f * 2.0 * t) * 0.18
        ) * pulse * 0.34

        # Bright anthem arpeggio shimmer
        lf = leads[(bi // 2) % len(leads)]
        arp = math.sin(2 * math.pi * lf * t) * math.exp(-bt * 4.5) * 0.12

        fade = min(1.0, t / 0.3) * min(1.0, max(0.0, (total_sec - t) / 0.55))
        buf[i] = (kick + snare + pad + arp) * 0.65 * fade

    raw = path.with_suffix(".raw.wav")
    write_stereo_wav(raw, buf, sr)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(raw),
            "-af", "lowpass=f=8200,loudnorm=I=-21:TP=-2.0:LRA=7",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(path),
        ],
        check=True,
    )
    raw.unlink(missing_ok=True)


def copy_norm(src: Path, dst: Path, gain_db: float = 0.0) -> None:
    if not src.exists():
        return
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(src),
            "-af", f"volume={gain_db}dB",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(dst),
        ],
        check=True,
    )


async def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest = await build_v23_audio_manifest(
        out_dir=OUT_DIR,
        public_rel_dir="audio/son_penalti_v24",
        voices={"announcer": "Puck"},
        lines=LINES,
        fps=FPS,
        lead_in_frames=8,
        tail_frames=36,
        target_tempo=1.16,
    )

    total_sec = manifest["totalSeconds"]
    synth_soccer_kick_boom(OUT_DIR / "sfx_kick.wav")
    synth_net_swish_and_roar(OUT_DIR / "sfx_goal_net.wav")
    synth_stadium_anthem_bgm(OUT_DIR / "bgm_master.wav", total_sec)

    copy_norm(WHISTLE_SRC, OUT_DIR / "sfx_whistle.wav", gain_db=1.0)
    copy_norm(CROWD_SRC, OUT_DIR / "sfx_crowd.wav", gain_db=-1.0)
    copy_norm(WHOOSH_SRC, OUT_DIR / "sfx_whoosh.wav", gain_db=-2.0)
    copy_norm(FLASH_SRC, OUT_DIR / "sfx_flash.wav", gain_db=-3.0)

    print("V24_AUDIO_READY:", OUT_DIR)
    print(f"Total: {manifest['totalFrames']} frames ({total_sec:.2f}s @ {FPS}fps)")
    for ln in manifest["lines"]:
        print(f"  {ln['id']}: [{ln['startFrame']}..{ln['endFrame']}] ({(ln['endFrame']-ln['startFrame'])/FPS:.2f}s)")


if __name__ == "__main__":
    asyncio.run(main())
