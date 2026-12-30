import json
import math
import os
import struct
import subprocess
import time
import wave

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "huss_vs_iss")
TMP_DIR = os.path.join(OUT_DIR, "_tmp")
os.makedirs(TMP_DIR, exist_ok=True)

# Faster, brighter viral meme storyteller (+26% rate, +9Hz pitch, NO mid-sentence pauses!)
VO_LINES = [
    ("vo_01", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "In this town the guy in blue owned the word huss and everybody obeyed him"),
    ("vo_02", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Every morning he walked down the block yelled huss and the entire neighborhood froze like statues"),
    ("vo_03", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "At the neon lounge one word made the terrified bartender hand over everything for free"),
    ("vo_04", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Everyone bowed to the blue beanie except me because I stayed silent and invented a deadlier sound"),
    ("vo_05", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "I trained on the midnight beach in pouring rain sharpening one syllable until the sky cracked open"),
    ("vo_06", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Next day at Aura Market the guy in blue cut straight in front of my line and laughed"),
    ("vo_07", "en-US-ChristopherNeural", "+22%", "-4Hz", "rival",
     "Bro nice goofy sunglasses nobody cares about your little snake noise watch a real king"),
    ("vo_08", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "I didn't even blink I adjusted my glasses stepped outside and challenged him for the entire town"),
    ("vo_09", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "He blasted huss with a million aura and the entire street started shaking"),
    ("vo_10", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Then I took one calm breath and dropped a max power iss iss iss straight through his beam"),
    ("vo_11", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "The soundwave shattered his aura bar past nine thousand and launched his blue beanie straight into orbit"),
    ("vo_12", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Now the whole town chants iss iss iss even the guy in blue bought sunglasses and switched sides"),
    ("vo_13", "en-US-ChristopherNeural", "+20%", "-3Hz", "rival",
     "Okay bro you win teach me the way"),
]

DISPLAY_TEXT = {
    "vo_01": "In this town, the guy in blue owned the word HUSS, and everybody obeyed him.",
    "vo_02": "Every morning he walked down the block, yelled HUSS, and the entire neighborhood froze like statues.",
    "vo_03": "At the neon lounge, one word made the terrified bartender hand over everything for free.",
    "vo_04": "Everyone bowed to the blue beanie. Except me. I stayed silent and invented a deadlier sound.",
    "vo_05": "I trained on the midnight beach in pouring rain, sharpening one syllable until the sky cracked open.",
    "vo_06": "Next day at Aura Market, the guy in blue cut straight in front of my line and laughed.",
    "vo_07": "Bro, nice goofy sunglasses. Nobody cares about your little snake noise. Watch a real king!",
    "vo_08": "I didn't even blink. I adjusted my glasses, stepped outside, and challenged him for the entire town.",
    "vo_09": "He blasted HUSS with a million aura, and the entire street started shaking.",
    "vo_10": "Then I took one calm breath and dropped a max power ISS ISS ISS straight through his beam!",
    "vo_11": "The soundwave shattered his aura bar past nine thousand and launched his blue beanie straight into orbit!",
    "vo_12": "Now the whole town chants ISS ISS ISS. Even the guy in blue bought sunglasses and switched sides.",
    "vo_13": "Okay bro, you win. Teach me the way.",
}


def run(cmd):
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Command failed: {' '.join(cmd)}\n{res.stderr[-800:]}")
    return res.stdout.strip()


def ffprobe_dur(path):
    return float(run([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path,
    ]))


def main():
    results = []
    for vid, voice, rate, pitch, speaker, tts_text in VO_LINES:
        raw_mp3 = os.path.join(TMP_DIR, f"{vid}_raw.mp3")
        out_wav = os.path.join(OUT_DIR, f"{vid}.wav")
        last_err = None
        for attempt in range(4):
            try:
                run([
                    "edge-tts",
                    "--voice", voice,
                    f"--rate={rate}",
                    f"--pitch={pitch}",
                    "--text", tts_text,
                    "--write-media", raw_mp3,
                ])
                last_err = None
                break
            except Exception as e:
                last_err = e
                time.sleep(1.5 * (attempt + 1))
        if last_err is not None:
            raise last_err

        # Strip both edge silence AND any internal pauses > 55ms between words!
        run([
            "ffmpeg", "-y", "-i", raw_mp3,
            "-af",
            "silenceremove=start_periods=1:start_duration=0.015:start_threshold=-42dB:"
            "stop_periods=-1:stop_duration=0.055:stop_threshold=-38dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.015:start_threshold=-42dB,areverse,"
            "highpass=f=95,equalizer=f=260:width_type=o:width=1.2:g=2.5,"
            "equalizer=f=4000:width_type=o:width=1.3:g=2.8,"
            "acompressor=threshold=-16dB:ratio=4:attack=3:release=45,dynaudnorm=p=0.92",
            "-ar", "44100", "-ac", "1", out_wav,
        ])
        dur = ffprobe_dur(out_wav)
        results.append({
            "id": vid,
            "speaker": speaker,
            "duration": round(dur, 4),
            "text": DISPLAY_TEXT[vid],
        })
        print(f"  {vid} ({speaker}): {dur:.3f}s")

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
    total_speech = sum(r["duration"] for r in results)
    print(f"DONE! Total pure speech: {total_speech:.2f}s across {len(results)} lines.")


if __name__ == "__main__":
    main()
