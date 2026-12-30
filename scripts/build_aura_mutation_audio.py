import json
import math
import os
import struct
import subprocess
import time
import wave

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "aura_mutation")
TMP_DIR = os.path.join(OUT_DIR, "_tmp")
os.makedirs(TMP_DIR, exist_ok=True)

# Viral "In This Town" punchy fast storyteller voice (en-US-BrianNeural +14% rate, +4Hz pitch)
VO_LINES = [
    ("vo_01", "en-US-BrianNeural", "+14%", "+4Hz",
     "In this town, every time you lose aura, your body mutates. And I started weak, at ten aura."),
    ("vo_02", "en-US-BrianNeural", "+14%", "+4Hz",
     "Dave waved at someone who wasn't waving at him. Minus fifty thousand aura."),
    ("vo_03", "en-US-BrianNeural", "+14%", "+4Hz",
     "Toby pulled a door that clearly said push. His brain shut down and became a toaster."),
    ("vo_04", "en-US-BrianNeural", "+14%", "+4Hz",
     "Chad tripped on flat air in front of the whole street. Now the town is nine hundred percent cooked."),
    ("vo_05", "en-US-BrianNeural", "+14%", "+4Hz",
     "Me? I stopped being weak and locked in. Sunglasses on. Zero eye contact. One million aura. Untouchable!"),
    ("vo_06", "en-US-BrianNeural", "+14%", "+4Hz",
     "Until midnight, on security camera, the cashier handed me my bag and said:"),
    ("vo_07", "en-US-JennyNeural", "+10%", "+3Hz",
     "Enjoy your food!"),
    ("vo_08", "en-US-BrianNeural", "+0%", "-2Hz",
     "You too."),
    ("vo_09", "en-US-BrianNeural", "+14%", "+4Hz",
     "Minus one billion aura. I didn't even make it to the door."),
]


def run(cmd):
    print("RUN:", " ".join(cmd))
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print("STDERR:", res.stderr[-1000:])
        raise RuntimeError(f"Command failed: {cmd}")
    return res.stdout.strip()


def ffprobe_dur(path):
    return float(run([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ]))


def generate_vo():
    results = []
    for vid, voice, rate, pitch, text in VO_LINES:
        raw_mp3 = os.path.join(TMP_DIR, f"{vid}_viral_raw.mp3")
        out_wav = os.path.join(OUT_DIR, f"{vid}.wav")
        last_err = None
        for attempt in range(4):
            try:
                run([
                    "edge-tts",
                    "--voice", voice,
                    f"--rate={rate}",
                    f"--pitch={pitch}",
                    "--text", text,
                    "--write-media", raw_mp3,
                ])
                last_err = None
                break
            except Exception as e:
                last_err = e
                time.sleep(1.5 * (attempt + 1))
        if last_err is not None:
            raise last_err
        # Crisp, punchy viral TikTok/Shorts vocal processing
        run([
            "ffmpeg", "-y", "-i", raw_mp3,
            "-af",
            "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB,areverse,"
            "highpass=f=100,equalizer=f=280:width_type=o:width=1.2:g=2.5,"
            "equalizer=f=4200:width_type=o:width=1.3:g=3.0,"
            "acompressor=threshold=-16dB:ratio=4:attack=3:release=45,dynaudnorm",
            "-ar", "44100", "-ac", "1", out_wav,
        ])
        dur = ffprobe_dur(out_wav)
        results.append({"id": vid, "duration": round(dur, 4), "text": text})
        print(f"  {vid}: {dur:.3f}s — {text}")

    rms_map = {}
    for item in results:
        wav_path = os.path.join(OUT_DIR, f"{item['id']}.wav")
        with wave.open(wav_path, "rb") as wf:
            sr = wf.getframerate()
            n_frames = wf.getnframes()
            vals = struct.unpack(f"<{n_frames}h", wf.readframes(n_frames))
        spf = max(1, int(sr / 60))
        env = []
        peak = 1e-6
        for start in range(0, len(vals), spf):
            chunk = vals[start:start + spf]
            if not chunk:
                continue
            r = math.sqrt(sum((x / 32768.0) ** 2 for x in chunk) / len(chunk))
            env.append(r)
            if r > peak:
                peak = r
        rms_map[item["id"]] = [round(min(1.0, (x / peak) * 1.15), 3) for x in env]

    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f)
    with open(os.path.join(OUT_DIR, "vo_manifest.json"), "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)
    print("VIRAL VOICEOVER READY!")


if __name__ == "__main__":
    generate_vo()
