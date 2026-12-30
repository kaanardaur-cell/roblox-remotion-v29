import asyncio
import json
import math
import os
import struct
import subprocess
import wave
import edge_tts

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
SRC_MP3 = os.path.join(ROOT, "out", "8yKohRBJGJk_after_except_me.mp3")
OUT_DIR = os.path.join(ROOT, "public", "audio", "huss_phonk")
os.makedirs(OUT_DIR, exist_ok=True)

TRACK_WAV = os.path.join(OUT_DIR, "huss_phonk_track.wav")
CLIMAX_WAV = os.path.join(OUT_DIR, "huss_phonk_climax.wav")

# 1. Convert & normalize main HUSS Phonk track (-14 LUFS, 48kHz stereo)
subprocess.run(
    [
        "ffmpeg", "-y", "-i", SRC_MP3,
        "-af", "loudnorm=I=-14:TP=-1.0:LRA=9",
        "-ar", "48000", "-ac", "2", TRACK_WAV,
    ],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)

# Extract climax loop slice (from 2.25s onward -> ~5.5s hardest phonk drop for Mascot's Golden ISS! counter-edit)
subprocess.run(
    [
        "ffmpeg", "-y", "-ss", "2.25", "-i", TRACK_WAV,
        "-t", "5.5", "-af", "afade=t=in:st=0:d=0.015",
        "-ar", "48000", "-ac", "2", CLIMAX_WAV,
    ],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)

# 2. Analyze exact per-frame RMS & beat peaks of huss_phonk_track.wav
w = wave.open(TRACK_WAV, "rb")
sr = w.getframerate()
n = w.getnframes()
ch = w.getnchannels()
raw = w.readframes(n)
w.close()
samples = struct.unpack("<" + "h" * (n * ch), raw)
mono = [(samples[i] + samples[i + 1]) * 0.5 / 32768.0 for i in range(0, len(samples), ch)]
fps = 60.0
spf = sr / fps
total_track_frames = int(math.ceil(len(mono) / spf))
beat_rms = []
for fidx in range(total_track_frames):
    s0 = int(fidx * spf)
    s1 = min(len(mono), int((fidx + 1) * spf))
    if s1 <= s0:
        beat_rms.append(0.0)
    else:
        r = math.sqrt(sum(x * x for x in mono[s0:s1]) / (s1 - s0))
        beat_rms.append(round(min(1.0, r * 3.2), 3))

with open(os.path.join(OUT_DIR, "beat_rms.json"), "w", encoding="utf-8") as f:
    json.dump(beat_rms, f)

# Print onset peaks in first 6 seconds (intro HUSS! HUSS! HUSS! + drop) and major peaks
print(f"TRACK_DUR={len(mono)/sr:.4f}s total_frames={total_track_frames}")
print("--- FIRST 240 FRAMES (0..4.0s) ---")
for f in range(0, min(240, total_track_frames), 2):
    bar = "#" * int(beat_rms[f] * 36)
    print(f"f={f:3d} ({f/60:4.2f}s) rms={beat_rms[f]:.3f} {bar}")

# 3. Generate the 3 crisp TTS voiceover lines
LINES = [
    ("vo_01", "narrator", "en-US-AndrewMultilingualNeural", "+24%", "+3Hz",
     "In this town, everyone blasts HUSS phonk nonstop... except me."),
    ("vo_02", "mascot", "en-US-AndrewMultilingualNeural", "+22%", "+1Hz",
     "My tea just spilled. Okay—watch how a REAL edit hits."),
    ("vo_03", "mascot", "en-US-AndrewMultilingualNeural", "+20%", "+0Hz",
     "Stay quiet next time."),
]

async def gen_tts():
    meta = []
    rms_map = {}
    for lid, speaker, voice, rate, pitch, text in LINES:
        mp3_path = os.path.join(OUT_DIR, f"{lid}_raw.mp3")
        wav_path = os.path.join(OUT_DIR, f"{lid}.wav")
        for attempt in range(5):
            try:
                comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch)
                await comm.save(mp3_path)
                if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 1000:
                    break
            except Exception as exc:
                print(f"RETRY {lid}: {exc}")
                await asyncio.sleep(1.2)
        af = (
            "silenceremove=start_periods=1:start_duration=0.015:start_threshold=-40dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.015:start_threshold=-40dB,areverse,"
            "highpass=f=85,equalizer=f=220:width_type=o:width=1.2:g=2.0,"
            "equalizer=f=3200:width_type=o:width=1.4:g=2.2,"
            "acompressor=threshold=-18dB:ratio=3:attack=4:release=55,"
            "loudnorm=I=-14:TP=-1.0:LRA=9"
        )
        subprocess.run(
            ["ffmpeg", "-y", "-i", mp3_path, "-af", af, "-ar", "48000", "-ac", "2", wav_path],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if os.path.exists(mp3_path):
            os.remove(mp3_path)

        dur = float(
            subprocess.check_output(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", wav_path],
                text=True,
            ).strip()
        )
        meta.append({"id": lid, "speaker": speaker, "file": f"audio/huss_phonk/{lid}.wav", "durationSec": round(dur, 4), "frames60": int(math.ceil(dur * 60)), "text": text})
        print(f"TTS {lid}: {dur:.3f}s ({int(math.ceil(dur*60))}f) {text}")

        vw = wave.open(wav_path, "rb")
        vsr = vw.getframerate(); vn = vw.getnframes(); vch = vw.getnchannels()
        vraw = vw.readframes(vn); vw.close()
        vs = struct.unpack("<" + "h" * (vn * vch), vraw)
        vmono = [(vs[i] + vs[i + 1]) * 0.5 / 32768.0 for i in range(0, len(vs), vch)]
        vspf = vsr / 60.0
        vnf = int(math.ceil(len(vmono) / vspf))
        vals = []
        for fi in range(vnf):
            s0 = int(fi * vspf); s1 = min(len(vmono), int((fi + 1) * vspf))
            vals.append(0.0 if s1 <= s0 else round(min(1.0, math.sqrt(sum(x * x for x in vmono[s0:s1]) / (s1 - s0)) * 3.4), 3))
        rms_map[lid] = vals

    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f)
    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
    print("PHONK_AUDIO_PREP_OK")

asyncio.run(gen_tts())
