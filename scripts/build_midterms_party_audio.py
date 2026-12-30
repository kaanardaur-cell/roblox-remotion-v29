import json
import math
import os
import struct
import subprocess
import time
import wave

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "midterms_party")
TMP_DIR = os.path.join(OUT_DIR, "_tmp")
os.makedirs(TMP_DIR, exist_ok=True)

# Faster, bright viral meme storyteller (+26% rate, +9Hz pitch), ZERO mid-sentence pauses, ZERO "aura"!
VO_LINES = [
    ("vo_01a", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "In this town everyone is studying for midterms except me"),
    ("vo_01b", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "While they cry over textbooks I'm throwing the biggest party alive"),
    ("vo_02", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "My roommate Dave hasn't slept in four days he chugged twelve energy drinks and started reciting math to a trash can"),
    ("vo_03", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "At two AM the whole town locked themselves inside the quiet library so I rolled a disco ball straight down the center aisle"),
    ("vo_04", "en-US-ChristopherNeural", "+20%", "-4Hz", "chad",
     "Bro are you insane midterms are tomorrow morning you are going to fail so hard"),
    ("vo_05", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Did I open a single textbook nope I stayed on the rooftop dancing till sunrise zero stress pure vibes"),
    ("vo_06", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Exam morning hit like a truck Dave passed out face first on question one and Chad forgot how to spell his own name"),
    ("vo_07", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Me I walked in five minutes late well rested circled C on every single question and handed it to the professor"),
    ("vo_08", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "The professor looked at my paper smiled and gave me one hundred percent"),
    ("vo_09", "en-US-ChristopherNeural", "+16%", "-7Hz", "professor",
     "Best DJ from last night's rooftop party automatic A plus"),
    ("vo_10", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Now Chad is begging me for party invites while I'm already on summer break"),
]

DISPLAY_TEXT = {
    "vo_01a": "In this town, everyone is studying for midterms except me.",
    "vo_01b": "While they cry over textbooks, I'm throwing the biggest party alive!",
    "vo_02": "My roommate Dave hasn't slept in four days. He chugged twelve energy drinks and started reciting math to a trash can.",
    "vo_03": "At 2 AM, the whole town locked themselves inside the quiet library, so I rolled a disco ball straight down the center aisle.",
    "vo_04": "Bro, are you insane? Midterms are tomorrow morning! You are going to fail so hard!",
    "vo_05": "Did I open a single textbook? Nope. I stayed on the rooftop dancing till sunrise. Zero stress, pure vibes!",
    "vo_06": "Exam morning hit like a truck. Dave passed out face first on question one, and Chad forgot how to spell his own name.",
    "vo_07": "Me? I walked in five minutes late, well rested, circled C on every single question, and handed it to the professor.",
    "vo_08": "The professor looked at my paper, smiled, and gave me one hundred percent!",
    "vo_09": "Best DJ from last night's rooftop party. Automatic A plus!",
    "vo_10": "Now Chad is begging me for party invites while I'm already on summer break!",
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

        # Strip edge silence AND any internal mid-sentence pauses > 50ms!
        run([
            "ffmpeg", "-y", "-i", raw_mp3,
            "-af",
            "silenceremove=start_periods=1:start_duration=0.015:start_threshold=-42dB:"
            "stop_periods=-1:stop_duration=0.050:stop_threshold=-38dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.015:start_threshold=-42dB,areverse,"
            "highpass=f=100,equalizer=f=250:width_type=o:width=1.2:g=2.2,"
            "equalizer=f=3800:width_type=o:width=1.3:g=3.2,"
            "acompressor=threshold=-16dB:ratio=4.5:attack=2:release=40,dynaudnorm=p=0.93",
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
