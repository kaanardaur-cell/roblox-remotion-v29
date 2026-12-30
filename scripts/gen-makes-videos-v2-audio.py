import asyncio
import json
import math
import os
import struct
import subprocess
import wave
import edge_tts

OUT_DIR = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\makes_videos_v2"
os.makedirs(OUT_DIR, exist_ok=True)

# Snappy, fast-paced viral meta-comedy script (~42-46s total @ 60 FPS, STRICTLY ZERO AURA!)
LINES = [
    ("vo_01", "narrator", "en-US-AndrewMultilingualNeural", "+28%", "+4Hz",
     "In this town, everyone makes In This Town videos!"),
    ("vo_02", "narrator", "en-US-AndrewMultilingualNeural", "+28%", "+4Hz",
     "Every street is a film set, everyone's getting rich... except me."),
    ("vo_03", "narrator", "en-US-AndrewMultilingualNeural", "+28%", "+4Hz",
     "Dave filmed ten seconds in his bedroom—boom, fifty million views and a marble mansion!"),
    ("vo_04", "dave", "en-US-BrianMultilingualNeural", "+26%", "+5Hz",
     "Smash subscribe, bro! This gold car paid itself off in five minutes!"),
    ("vo_05", "narrator", "en-US-AndrewMultilingualNeural", "+28%", "+4Hz",
     "Toby filmed his breakfast toast in his kitchen—boom, three luxury mansions before lunch!"),
    ("vo_06", "narrator", "en-US-AndrewMultilingualNeural", "+28%", "+4Hz",
     "Even Grandma Rose launched a drone in her living room and retired on a rooftop resort!"),
    ("vo_07", "narrator", "en-US-AndrewMultilingualNeural", "+26%", "+2Hz",
     "Me? I'm honestly so sick of this trend! I refuse to sell out."),
    ("vo_08", "chad", "en-US-GuyNeural", "+26%", "-1Hz",
     "Haha! Enjoy your tiny room, bro!"),
    ("vo_09", "narrator", "en-US-AndrewMultilingualNeural", "+26%", "+1Hz",
     "Okay... I have forty-seven cents and rent is due in ten minutes."),
    ("vo_10", "mascot", "en-US-AndrewMultilingualNeural", "+22%", "+1Hz",
     "Alright, fine! Rent wins. Watch me make ONE video."),
    ("vo_11", "mascot", "en-US-AndrewMultilingualNeural", "+20%", "+2Hz",
     "In this town, everyone makes In This Town videos... except me. Wait—did I just create a paradox?"),
    ("vo_12", "narrator", "en-US-AndrewMultilingualNeural", "+28%", "+4Hz",
     "Two seconds later, I broke the algorithm! One billion views and cash raining everywhere!"),
    ("vo_13", "narrator", "en-US-AndrewMultilingualNeural", "+26%", "+3Hz",
     "Now I own the penthouse, the diamond plaque, and half the town."),
    ("vo_14", "narrator", "en-US-AndrewMultilingualNeural", "+24%", "+2Hz",
     "Still sick of this trend... right after part two tomorrow."),
]

async def gen_all():
    meta = []
    for lid, speaker, voice, rate, pitch, text in LINES:
        mp3_path = os.path.join(OUT_DIR, f"{lid}_raw.mp3")
        wav_path = os.path.join(OUT_DIR, f"{lid}.wav")

        if not (os.path.exists(wav_path) and os.path.getsize(wav_path) > 10000):
            for attempt in range(6):
                try:
                    comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch)
                    await comm.save(mp3_path)
                    if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 1000:
                        break
                except Exception as exc:
                    print(f"RETRY {lid} attempt {attempt+1}: {exc}")
                    await asyncio.sleep(1.5)
            af = (
                "silenceremove=start_periods=1:start_duration=0.015:start_threshold=-40dB,"
                "areverse,silenceremove=start_periods=1:start_duration=0.015:start_threshold=-40dB,areverse,"
                "atempo=1.05,"
                "highpass=f=85,equalizer=f=220:width_type=o:width=1.2:g=2.0,"
                "equalizer=f=3200:width_type=o:width=1.4:g=2.3,"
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

        out = subprocess.check_output(
            [
                "ffprobe", "-v", "error", "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1", wav_path,
            ],
            text=True,
        ).strip()
        dur = float(out)
        meta.append({
            "id": lid,
            "speaker": speaker,
            "file": f"audio/makes_videos_v2/{lid}.wav",
            "durationSec": round(dur, 4),
            "frames60": int(math.ceil(dur * 60)),
            "text": text,
        })
        print(f"{lid}: {dur:.3f}s ({int(math.ceil(dur*60))}f) [{speaker}] {text}")

    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)

    rms_map = {}
    for item in meta:
        wp = os.path.join(OUT_DIR, f"{item['id']}.wav")
        w = wave.open(wp, "rb")
        sr = w.getframerate(); n = w.getnframes(); ch = w.getnchannels()
        raw = w.readframes(n); w.close()
        samples = struct.unpack("<" + "h" * (n * ch), raw)
        mono = [(samples[i] + samples[i + 1]) * 0.5 / 32768.0 for i in range(0, len(samples), ch)]
        spf = sr / 60.0
        nframes = int(math.ceil(len(mono) / spf))
        vals = []
        for fidx in range(nframes):
            s0 = int(fidx * spf); s1 = min(len(mono), int((fidx + 1) * spf))
            if s1 <= s0:
                vals.append(0.0)
            else:
                r = math.sqrt(sum(x * x for x in mono[s0:s1]) / (s1 - s0))
                vals.append(round(min(1.0, r * 3.5), 3))
        rms_map[item["id"]] = vals
    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f)
    print("ALL_V2_TTS_AND_RMS_OK", len(meta), "sumSec=", round(sum(m["durationSec"] for m in meta), 2))

asyncio.run(gen_all())
