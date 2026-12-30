"""
Engine V24 Audio & Apocalypse SFX Generator for:
  "Fenerbahçe Şampiyon Olsa Ne Olur?!" (FBChampionApocalypseV24)
- Uses energetic snappy Turkish viral voice (`tr-TR-AhmetNeural` fast hype delivery, zero stall)
  when Gemini Free-Tier daily quota is reached, OR Puck when available.
- Custom synthesized Apocalypse & Football SFX:
  * Referee Whistle
  * Leather Power-Kick Boom
  * Goal Net Swish + Stadium Eruption
  * Deep Earthquake Ground-Split Rumble + Magma Crack (`sfx_earthquake.wav`)
  * Sci-Fi UFO Hover & Emerald Tractor Beam Warble (`sfx_ufo_beam.wav`)
  * Thunder Lightning Crack (`sfx_thunder.wav`)
  * Epic Kadıköy Stadium Anthem BGM (`bgm_master.wav`)
"""
import asyncio
import json
import math
import struct
import subprocess
import wave
from pathlib import Path
import edge_tts

from audio_pipeline_v23 import extract_rms_60fps, build_weighted_words

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio" / "fb_champ_apocalypse_v24"
WHISTLE_SRC = ROOT / "public" / "audio" / "son_penalti_v24" / "sfx_whistle.wav"
KICK_SRC = ROOT / "public" / "audio" / "son_penalti_v24" / "sfx_kick.wav"
NET_SRC = ROOT / "public" / "audio" / "son_penalti_v24" / "sfx_goal_net.wav"
CROWD_SRC = ROOT / "public" / "audio" / "son_penalti_v24" / "sfx_crowd.wav"
WHOOSH_SRC = ROOT / "public" / "audio" / "son_penalti_v24" / "sfx_whoosh.wav"
FLASH_SRC = ROOT / "public" / "audio" / "son_penalti_v24" / "sfx_flash.wav"

FPS = 60

LINES = [
    {
        "id": "s01_hook",
        "text": "Fenerbahçe şampiyon olsa ne olur? Dakika doksan artı beş, skor bir bir, Chobani Stadyumu'nda son penaltı!",
        "mood": "hype",
        "gap": 0.10,
    },
    {
        "id": "s02_greenwood",
        "text": "Bunu atarsa Fenerbahçe şampiyon! Greenwood topun başına geçti, hakem düdüğü çaldı!",
        "mood": "focused",
        "gap": 0.12,
    },
    {
        "id": "s03_goal",
        "text": "Greenwood koştu, sol köşeye füze gibi çaktı! Kaleci uçtu ama yetişemedi, gol! Fenerbahçe şampiyon!",
        "mood": "screaming",
        "gap": 0.16,
    },
    {
        "id": "s04_earthquake",
        "text": "Ama o da ne? Fenerbahçe şampiyon olunca dünya dayanamadı, Chobani Stadyumu'nun ortasında yer yarılmaya başladı!",
        "mood": "shocked",
        "gap": 0.12,
    },
    {
        "id": "s05_aliens",
        "text": "Yetmezmiş gibi gökyüzünden uzaylılar indi! Uçan daireler yeşil ışınlarla stadyumu bastı!",
        "mood": "terrified",
        "gap": 0.12,
    },
    {
        "id": "s06_chaos",
        "text": "Fenerli taraftarlar hiçbir şeyi umursamadan sahaya atladı! Meşaleler, lavlar, uzaylılar, Kadıköy'de tam kıyamet koptu!",
        "mood": "screaming",
        "gap": 0.14,
    },
    {
        "id": "s07_cta",
        "text": "Sence Fenerbahçe gerçekten şampiyon olursa ilk ne olur? Yorumlara yaz!",
        "mood": "hype",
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


def synth_earthquake_rumble(path: Path, sr: int = 48000) -> None:
    """Deep sub-bass seismic ground-split rumble + rock cracking."""
    dur = 3.2
    n = int(sr * dur)
    buf = []
    for i in range(n):
        t = i / sr
        env = min(1.0, t / 0.25) * min(1.0, (dur - t) / 0.5)
        sub = math.sin(2 * math.pi * (38.0 + 12.0 * math.sin(t * 5.0)) * t) * 0.58
        grit = (math.sin(i * 0.37) * math.cos(i * 1.19) * math.sin(i * 2.41)) * 0.42
        crack = math.sin(i * 3.91) * math.exp(-((t - 0.55) ** 2) / 0.015) * 0.55
        buf.append((sub + grit * (0.6 + 0.4 * math.sin(t * 9)) + crack) * env * 0.78)
    write_stereo_wav(path, buf, sr)


def synth_ufo_beam(path: Path, sr: int = 48000) -> None:
    """Iconic sci-fi descending UFO warble + shimmering emerald tractor beam hum."""
    dur = 3.0
    n = int(sr * dur)
    buf = []
    phase = 0.0
    for i in range(n):
        t = i / sr
        env = min(1.0, t / 0.3) * min(1.0, (dur - t) / 0.45)
        freq = 320.0 + 160.0 * math.sin(2 * math.pi * 6.2 * t) - 70.0 * (t / dur)
        phase += 2 * math.pi * freq / sr
        warble = math.sin(phase) * 0.5 + math.sin(phase * 1.5) * 0.25
        sub = math.sin(2 * math.pi * 72.0 * t) * 0.35
        buf.append((warble + sub) * env * 0.62)
    write_stereo_wav(path, buf, sr)


def synth_thunder_crack(path: Path, sr: int = 48000) -> None:
    """Sharp sky lightning thunderclap."""
    dur = 1.6
    n = int(sr * dur)
    buf = []
    for i in range(n):
        t = i / sr
        nz = math.sin(i * 0.91) * math.cos(i * 2.33) * math.sin(i * 4.11)
        snap = nz * math.exp(-t * 9.5) * 0.85
        roll = (math.sin(2 * math.pi * 48.0 * t) * 0.5 + nz * 0.5) * math.exp(-t * 2.4) * 0.45
        buf.append((snap + roll) * 0.78)
    write_stereo_wav(path, buf, sr)


def synth_epic_bgm(path: Path, total_sec: float, sr: int = 48000) -> None:
    """Stadium anthem shifting into intense apocalyptic bass drop after goal!"""
    bpm = 132.0
    beat_sec = 60.0 / bpm
    n = int(sr * total_sec)
    buf = [0.0] * n
    roots = [73.42, 65.41, 58.27, 65.41]
    leads = [293.66, 329.63, 349.23, 440.0, 392.0, 349.23, 329.63, 293.66]

    for i in range(n):
        t = i / sr
        bp = t / beat_sec
        bi = int(bp)
        bf = bp - bi
        bt = bf * beat_sec

        kick = 0.0
        if bt < 0.22:
            kf = 132.0 * math.exp(-bt * 22.0) + 42.0
            kick = math.sin(2 * math.pi * kf * bt) * math.exp(-bt * 10.5) * 0.62

        snare = 0.0
        if bi % 2 == 1 and bt < 0.14:
            nz = math.sin(i * 0.713) * math.cos(i * 2.13)
            snare = nz * math.exp(-bt * 24.0) * 0.3

        bar = (bi // 4) % len(roots)
        rf = roots[bar]
        chaos_boost = 1.35 if t > total_sec * 0.44 else 1.0
        pulse = 0.55 + 0.45 * math.exp(-((bp * 2.0) % 1.0) * 4.2)
        bass = math.tanh((math.sin(2 * math.pi * rf * t) + 0.45 * math.sin(4 * math.pi * rf * t)) * 1.5 * chaos_boost) * 0.3 * pulse

        lf = leads[(bi // 2) % len(leads)]
        arp = math.sin(2 * math.pi * lf * t) * math.exp(-bt * 4.5) * 0.12

        fade = min(1.0, t / 0.3) * min(1.0, max(0.0, (total_sec - t) / 0.55))
        buf[i] = (kick + snare + bass + arp) * 0.64 * fade

    raw = path.with_suffix(".raw.wav")
    write_stereo_wav(raw, buf, sr)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(raw),
            "-af", "lowpass=f=8000,loudnorm=I=-21:TP=-2.0:LRA=7",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(path),
        ],
        check=True,
    )
    raw.unlink(missing_ok=True)


def copy_sfx(src: Path, dst: Path) -> None:
    if src.exists():
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(src), "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(dst)],
            check=True,
        )


async def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    tmp_dir = OUT_DIR / "_tmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    cur = 8
    ff_in, flt, items = [], [], []

    for i, ln in enumerate(LINES):
        mp3 = tmp_dir / f"l_{i:02d}.mp3"
        wav = tmp_dir / f"l_{i:02d}.wav"
        comm = edge_tts.Communicate(ln["text"], voice="tr-TR-AhmetNeural", rate="+20%", pitch="+4Hz")
        await comm.save(str(mp3))
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error", "-i", str(mp3),
                "-af", "silenceremove=start_periods=1:start_silence=0.03:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_silence=0.03:start_threshold=-42dB,areverse,atempo=1.06,loudnorm=I=-14:TP=-1.5:LRA=8",
                "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(wav),
            ],
            check=True,
        )
        rms = extract_rms_60fps(wav, FPS)
        sf = cur
        ef = sf + len(rms)
        delay_ms = int(round((sf / FPS) * 1000))
        ff_in.extend(["-i", str(wav)])
        flt.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[a{i}]")
        items.append({
            "id": ln["id"],
            "speaker": "announcer",
            "text": ln["text"],
            "mood": ln["mood"],
            "sfx": None,
            "startFrame": sf,
            "endFrame": ef,
            "words": build_weighted_words(ln["text"], sf, ef),
            "rms": rms,
        })
        cur = ef + max(7, int(round(ln["gap"] * FPS)))

    total_frames = cur + 32
    total_sec = total_frames / FPS
    labels = "".join(f"[a{i}]" for i in range(len(items)))
    amix = f"{';'.join(flt)};{labels}amix=inputs={len(items)}:duration=longest:normalize=0,apad=whole_dur={total_sec:.3f},alimiter=limit=0.95[out]"
    vo_master = OUT_DIR / "vo_master.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", *ff_in, "-filter_complex", amix, "-map", "[out]", "-t", f"{total_sec:.3f}", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(vo_master)],
        check=True,
    )

    for p in tmp_dir.glob("*"):
        p.unlink(missing_ok=True)
    tmp_dir.rmdir()

    manifest = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 3),
        "voFile": "audio/fb_champ_apocalypse_v24/vo_master.wav",
        "lines": items,
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    synth_earthquake_rumble(OUT_DIR / "sfx_earthquake.wav")
    synth_ufo_beam(OUT_DIR / "sfx_ufo_beam.wav")
    synth_thunder_crack(OUT_DIR / "sfx_thunder.wav")
    synth_epic_bgm(OUT_DIR / "bgm_master.wav", total_sec)

    copy_sfx(WHISTLE_SRC, OUT_DIR / "sfx_whistle.wav")
    copy_sfx(KICK_SRC, OUT_DIR / "sfx_kick.wav")
    copy_sfx(NET_SRC, OUT_DIR / "sfx_goal_net.wav")
    copy_sfx(CROWD_SRC, OUT_DIR / "sfx_crowd.wav")
    copy_sfx(WHOOSH_SRC, OUT_DIR / "sfx_whoosh.wav")
    copy_sfx(FLASH_SRC, OUT_DIR / "sfx_flash.wav")

    print(f"FB_APOCALYPSE_AUDIO_OK: {total_frames} frames ({total_sec:.2f}s @ {FPS}fps)")
    for ln in items:
        print(f"  {ln['id']}: [{ln['startFrame']}..{ln['endFrame']}] ({(ln['endFrame']-ln['startFrame'])/FPS:.2f}s)")


if __name__ == "__main__":
    asyncio.run(main())
