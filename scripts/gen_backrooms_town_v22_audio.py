import asyncio
import json
import math
import struct
import subprocess
import wave
from pathlib import Path
import edge_tts

FPS = 60
ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio" / "backrooms_v22"
TMP_DIR = OUT_DIR / "_tmp"
DATA_OUT = ROOT / "src" / "data" / "backroomsV22Data.ts"

OUT_DIR.mkdir(parents=True, exist_ok=True)
TMP_DIR.mkdir(parents=True, exist_ok=True)
DATA_OUT.parent.mkdir(parents=True, exist_ok=True)

VOICES = {
    "leo": ("en-US-AndrewNeural", "+16%", "+3Hz"),
    "npc": ("en-US-ChristopherNeural", "+28%", "-2Hz"),  # Fast, snappy, zero-pause uncanny neighbor!
    "narrator": ("en-US-BrianNeural", "+16%", "+2Hz"),
}

# Tight, high-retention English script with zero-pause snappy neighbor delivery!
# (speaker, text, mood, gap_after_sec, sfx)
LINES = [
    ("leo", "In this town, you can NEVER leave... it's literally a Backrooms neighborhood.", "worried", 0.24, "vineBoom"),
    ("leo", "No way I'm staying here! There's the exit sign right there—I'm sprinting straight out!", "hype", 0.18, "whoosh"),
    ("npc", "Good morning neighbor, lovely day to stay forever!", "cursedSmile", 0.14, "vineBoom"),
    ("leo", "WAIT WHAT?! I just ran straight through the exit! How am I right back in front of you?!", "shocked", 0.2, None),
    ("leo", "Okay, turn left! Nope, same street! Turn right! WHY ARE THE EXACT SAME PEOPLE EVERYWHERE?!", "panicked", 0.2, "klaxon"),
    ("npc", "You look lost neighbor, nobody ever finds the way out!", "cursedSmile", 0.14, "vineBoom"),
    ("leo", "Forget the roads! I'm grabbing a shovel and DIGGING straight through the ground!", "fireRage", 0.2, "bonk"),
    ("narrator", "He dug straight through the damp carpet, jumped into the tunnel, and broke through the bottom!", "curious", 0.18, "whoosh"),
    ("leo", "YES! I escaped! Wait... WHY AM I FALLING OUT OF THE CEILING?!", "screaming", 0.24, "bonk"),
    ("npc", "Welcome back neighbor, you can never leave!", "cursedSmile", 0.22, "vineBoom"),
]

def get_duration_wav(path: Path) -> float:
    with wave.open(str(path), "rb") as wf:
        return wf.getnframes() / float(wf.getframerate())

def extract_rms(wav_path: Path, fps: int = FPS) -> list[float]:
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
    out = []
    for f in range(total_f):
        s0 = int(f * spf)
        s1 = min(len(mono), int((f + 1) * spf))
        if s1 <= s0:
            out.append(0.0)
            continue
        sq = sum(mono[k] * mono[k] for k in range(s0, s1)) / (s1 - s0)
        val = min(1.0, max(0.0, (math.sqrt(sq) - 0.015) * 4.6))
        out.append(round(val, 2))
    return out

def generate_backrooms_hum(out_path: Path, duration_sec: float):
    """Synthesizes authentic eerie Backrooms 60Hz/120Hz/180Hz buzzing fluorescent light drone + subtle dark sub-pad."""
    sr = 48000
    n = int(sr * duration_sec)
    frames = bytearray()
    for i in range(n):
        t = i / sr
        # Classic Backrooms fluorescent lamp buzz (60Hz + 120Hz + 180Hz + subtle 240Hz harmonic)
        flicker = 0.85 + 0.15 * math.sin(2 * math.pi * 0.7 * t)
        buzz = (
            0.22 * math.sin(2 * math.pi * 60.0 * t)
            + 0.30 * math.sin(2 * math.pi * 120.0 * t)
            + 0.12 * math.sin(2 * math.pi * 180.0 * t)
            + 0.06 * math.sin(2 * math.pi * 240.0 * t)
        ) * flicker
        # Eerie low liminal synth drone (D2 + A2 slightly detuned)
        drone = (
            0.26 * math.sin(2 * math.pi * 73.42 * t)
            + 0.16 * math.sin(2 * math.pi * 110.0 * t + 0.4 * math.sin(t))
            + 0.10 * math.sin(2 * math.pi * 146.83 * t * 1.003)
        )
        val = max(-0.95, min(0.95, (buzz * 0.28 + drone * 0.38)))
        s = int(val * 32767)
        frames.extend(struct.pack("<hh", s, s))
    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(bytes(frames))

async def synth_one(sem: asyncio.Semaphore, idx: int, speaker: str, text: str) -> Path:
    mp3_path = TMP_DIR / f"line_{idx:02d}.mp3"
    wav_path = TMP_DIR / f"line_{idx:02d}.wav"
    if wav_path.exists() and wav_path.stat().st_size > 2000:
        return wav_path
    voice, rate, pitch = VOICES[speaker]
    async with sem:
        for attempt in range(5):
            try:
                await asyncio.sleep(0.15)
                comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
                await comm.save(str(mp3_path))
                if mp3_path.exists() and mp3_path.stat().st_size > 1000:
                    break
            except Exception:
                if attempt == 4:
                    raise
                await asyncio.sleep(0.8 * (attempt + 1))
    af_chain = (
        "silenceremove=start_periods=1:start_silence=0.03:start_threshold=-42dB:"
        "stop_periods=-1:stop_duration=0.055:stop_threshold=-36dB,"
        "areverse,silenceremove=start_periods=1:start_silence=0.03:start_threshold=-42dB,areverse,"
        "atempo=1.10,loudnorm=I=-14:TP=-1.5:LRA=7"
        if speaker == "npc"
        else "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse,loudnorm=I=-14:TP=-1.5:LRA=7"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(mp3_path),
            "-af", af_chain,
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(wav_path),
        ],
        check=True,
    )
    return wav_path

async def main():
    sem = asyncio.Semaphore(2)
    wavs = await asyncio.gather(*(synth_one(sem, i, sp, txt) for i, (sp, txt, _, _, _) in enumerate(LINES)))

    cur_frame = 12
    items = []
    ffmpeg_inputs = []
    filter_parts = []
    for i, ((speaker, text, mood, gap, sfx), wpath) in enumerate(zip(LINES, wavs)):
        rms = extract_rms(wpath, FPS)
        n_f = len(rms)
        start_f = cur_frame
        end_f = start_f + n_f
        delay_ms = int(round((start_f / float(FPS)) * 1000))
        ffmpeg_inputs.extend(["-i", str(wpath)])
        filter_parts.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[a{i}]")
        items.append({
            "id": f"br_{i:02d}",
            "speaker": speaker,
            "text": text,
            "mood": mood,
            "sfx": sfx,
            "startFrame": start_f,
            "endFrame": end_f,
            "rms": rms,
        })
        cur_frame = end_f + max(7, int(round(gap * FPS)))

    total_frames = cur_frame + 24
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

    hum_wav = OUT_DIR / "backrooms_hum.wav"
    generate_backrooms_hum(hum_wav, total_sec + 1.0)

    # Clean up _tmp so public/ doesn't bloat!
    for f in TMP_DIR.glob("*"):
        f.unlink(missing_ok=True)
    TMP_DIR.rmdir()

    manifest = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 2),
        "voFile": "audio/backrooms_v22/vo_master.wav",
        "humFile": "audio/backrooms_v22/backrooms_hum.wav",
        "lines": items,
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    DATA_OUT.write_text(
        """// Auto-generated by scripts/gen_backrooms_town_v22_audio.py
import manifestJson from '../../public/audio/backrooms_v22/manifest.json';

export interface BackroomsLineV22 {
  id: string;
  speaker: 'leo' | 'npc' | 'narrator';
  text: string;
  mood: string;
  sfx: string | null;
  startFrame: number;
  endFrame: number;
  rms: number[];
}

export interface BackroomsManifestV22 {
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  voFile: string;
  humFile: string;
  lines: BackroomsLineV22[];
}

export const BACKROOMS_V22_MANIFEST = manifestJson as BackroomsManifestV22;
""",
        encoding="utf-8",
    )
    print(f"BACKROOMS_V22_AUDIO_OK | {total_frames}f ({total_sec:.2f}s @ {FPS}fps)")
    for it in items:
        print(f"  {it['id']} [{it['speaker']}] {it['startFrame']}..{it['endFrame']}f: {it['text']}")

if __name__ == "__main__":
    asyncio.run(main())
