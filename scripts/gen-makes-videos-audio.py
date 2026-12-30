import asyncio
import json
import math
import os
import subprocess
import edge_tts

OUT_DIR = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\makes_videos"
os.makedirs(OUT_DIR, exist_ok=True)

# Fast, lively, zero-dead-air meta-comedy script (~52-55s total @ 60 FPS, STRICTLY ZERO AURA!)
LINES = [
    ("vo_01", "narrator", "en-US-AndrewMultilingualNeural", "+18%", "+3Hz",
     "In this town, literally everyone makes In This Town videos."),
    ("vo_02", "narrator", "en-US-AndrewMultilingualNeural", "+18%", "+3Hz",
     "Every single street is a giant film set. Even the pigeons have ring lights... except me."),
    ("vo_03", "narrator", "en-US-AndrewMultilingualNeural", "+19%", "+3Hz",
     "My neighbor Dave filmed a ten-second clip in his driveway—boom, fifty million views and a solid gold sports car!"),
    ("vo_04", "dave", "en-US-BrianMultilingualNeural", "+16%", "+5Hz",
     "Smash subscribe, bro! This gold ride paid itself off in five minutes!"),
    ("vo_05", "narrator", "en-US-AndrewMultilingualNeural", "+19%", "+3Hz",
     "Toby pointed a ring light at his breakfast toast and bought three mansions before lunch!"),
    ("vo_06", "narrator", "en-US-AndrewMultilingualNeural", "+18%", "+3Hz",
     "Even Grandma Rose launched a camera drone, said three words, and retired beside a giant cash fountain!"),
    ("vo_07", "narrator", "en-US-AndrewMultilingualNeural", "+17%", "+1Hz",
     "Me? I'm honestly so sick of hearing in this town every five seconds! I refuse to sell out."),
    ("vo_08", "chad", "en-US-GuyNeural", "+16%", "-2Hz",
     "Haha! Stay broke on that bench, bro!"),
    ("vo_09", "narrator", "en-US-AndrewMultilingualNeural", "+16%", "+0Hz",
     "Okay... my bank account has forty-seven cents and my rent is due in ten minutes."),
    ("vo_10", "mascot", "en-US-AndrewMultilingualNeural", "+14%", "-1Hz",
     "Alright, fine! Rent wins. Watch me make just ONE video."),
    ("vo_11", "mascot", "en-US-AndrewMultilingualNeural", "+13%", "+2Hz",
     "In this town, everyone makes In This Town videos... except me. Wait... did I just create a paradox?"),
    ("vo_12", "narrator", "en-US-AndrewMultilingualNeural", "+19%", "+4Hz",
     "Two seconds later, I crashed the entire algorithm! One billion views and cash raining across the whole city!"),
    ("vo_13", "narrator", "en-US-AndrewMultilingualNeural", "+17%", "+2Hz",
     "Now I own the penthouse, the diamond play button, and literally half the town."),
    ("vo_14", "narrator", "en-US-AndrewMultilingualNeural", "+15%", "+1Hz",
     "I'm still sick of this trend... right after I drop part two tomorrow."),
]

async def gen_all():
    meta = []
    for lid, speaker, voice, rate, pitch, text in LINES:
        mp3_path = os.path.join(OUT_DIR, f"{lid}_raw.mp3")
        wav_path = os.path.join(OUT_DIR, f"{lid}.wav")

        if not (os.path.exists(wav_path) and os.path.getsize(wav_path) > 10000):
            for attempt in range(5):
                try:
                    comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch)
                    await comm.save(mp3_path)
                    if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 1000:
                        break
                except Exception as exc:
                    print(f"RETRY {lid} attempt {attempt+1}: {exc}")
                    await asyncio.sleep(1.5)
            # Warm cinema vocal EQ + trim leading/trailing dead air + -14 LUFS normalize
            af = (
                "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-42dB,"
                "areverse,silenceremove=start_periods=1:start_duration=0.02:start_threshold=-42dB,areverse,"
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

        # Measure exact duration via ffprobe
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
            "file": f"audio/makes_videos/{lid}.wav",
            "durationSec": round(dur, 4),
            "frames60": int(math.ceil(dur * 60)),
            "text": text,
        })
        print(f"{lid}: {dur:.3f}s ({int(math.ceil(dur*60))}f) [{speaker}] {text}")

    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)

    # Extract per-frame 60 FPS lip-sync RMS envelope JSON directly!
    import wave, struct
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
                vals.append(round(min(1.0, r * 3.4), 3))
        rms_map[item["id"]] = vals
    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f)
    print("ALL_TTS_AND_RMS_OK", len(meta))

asyncio.run(gen_all())
