import asyncio
import json
import math
import os
import struct
import subprocess
import wave
import edge_tts

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "patrick_town")
os.makedirs(OUT_DIR, exist_ok=True)

# High-energy snappy English viral lines + iconic Patrick / Kapustuchka meme chants
LINES = [
    ("vo_01", "narrator", "en-US-AndrewMultilingualNeural", "+24%", "+3Hz",
     "In this town, everyone worships a giant rabbit named Patrick!"),
    ("vo_02", "stan", "en-US-GuyNeural", "+20%", "+8Hz",
     "Patrick! Look! Fresh kapustuchka!"),
    ("vo_03", "narrator", "en-US-AndrewMultilingualNeural", "+25%", "+2Hz",
     "He ignores the cabbage... until the beat drops!"),
    ("chant_patrick", "hype", "en-US-AndrewMultilingualNeural", "+15%", "+6Hz",
     "PATRICK!"),
    ("chant_du_da", "hype", "en-US-GuyNeural", "+22%", "+10Hz",
     "DU! DA!"),
    ("chant_kapustuchka", "hype", "en-US-GuyNeural", "+18%", "+8Hz",
     "KAPUSTUCHKA!"),
    ("vo_04", "narrator", "en-US-AndrewMultilingualNeural", "+26%", "+4Hz",
     "Now the entire town is dancing with Patrick!"),
    ("vo_05", "mascot", "en-US-AndrewMultilingualNeural", "+22%", "+2Hz",
     "In this town, Patrick owns the street!"),
]


async def gen_all():
    meta = []
    rms_map = {}

    for lid, speaker, voice, rate, pitch, text in LINES:
        mp3_path = os.path.join(OUT_DIR, f"{lid}_raw.mp3")
        wav_path = os.path.join(OUT_DIR, f"{lid}.wav")

        for attempt in range(5):
            try:
                comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch)
                await comm.save(mp3_path)
                if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 800:
                    break
            except Exception as exc:
                print(f"RETRY {lid}: {exc}", flush=True)
                await asyncio.sleep(1.0)

        af = (
            "silenceremove=start_periods=1:start_duration=0.012:start_threshold=-40dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.012:start_threshold=-40dB,areverse,"
            "highpass=f=85,equalizer=f=220:width_type=o:width=1.2:g=2.0,"
            "equalizer=f=3200:width_type=o:width=1.4:g=2.4,"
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
                [
                    "ffprobe", "-v", "error", "-show_entries", "format=duration",
                    "-of", "default=noprint_wrappers=1:nokey=1", wav_path,
                ],
                text=True,
            ).strip()
        )
        frames60 = int(math.ceil(dur * 60))
        meta.append({
            "id": lid,
            "speaker": speaker,
            "file": f"audio/patrick_town/{lid}.wav",
            "durationSec": round(dur, 4),
            "frames60": frames60,
            "text": text,
        })
        print(f"TTS {lid:18s}: {dur:.3f}s ({frames60:3d}f) | {text}", flush=True)

        vw = wave.open(wav_path, "rb")
        vsr = vw.getframerate()
        vn = vw.getnframes()
        vch = vw.getnchannels()
        vraw = vw.readframes(vn)
        vw.close()
        vs = struct.unpack("<" + "h" * (vn * vch), vraw)
        vmono = [(vs[i] + vs[i + 1]) * 0.5 / 32768.0 for i in range(0, len(vs), vch)]
        vspf = vsr / 60.0
        vnf = int(math.ceil(len(vmono) / vspf))
        vals = []
        for fi in range(vnf):
            s0 = int(fi * vspf)
            s1 = min(len(vmono), int((fi + 1) * vspf))
            vals.append(
                0.0 if s1 <= s0 else round(min(1.0, math.sqrt(sum(x * x for x in vmono[s0:s1]) / (s1 - s0)) * 3.5), 3)
            )
        rms_map[lid] = vals

    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f)
    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
    print("PATRICK_AUDIO_PREP_OK", flush=True)


asyncio.run(gen_all())
