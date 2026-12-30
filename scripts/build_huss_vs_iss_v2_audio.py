import json
import math
import os
import struct
import subprocess
import time
import wave

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "huss_vs_iss_v2")
TMP_DIR = os.path.join(OUT_DIR, "_tmp")
os.makedirs(TMP_DIR, exist_ok=True)

# Fast zero-pause viral narrator (+26%, +9Hz), cocky/humbled Blue HUSS Guy, deadpan Mascot, ZERO "aura"!
VO_LINES = [
    ("vo_01", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "In this town the blue huss guy came back for a rematch with a giant golden megaphone"),
    ("vo_02", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "The whole town ran for cover except me"),
    ("vo_03", "en-US-ChristopherNeural", "+20%", "-5Hz", "blueHuss",
     "Yo bro I trained in the mountains taste Super Huss two point oh"),
    ("vo_04", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "He blasted Dave's coffee and Toby's entire bench straight down the street"),
    ("vo_05a", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Me I calmly whispered one"),
    ("vo_05b", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "and everything snapped right back while delivering me a free pizza"),
    ("vo_06", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Blue huss guy snapped rolled out a giant speaker tower and challenged me in front of the whole town"),
    ("vo_07", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "His mega blast shook the entire stadium and pushed the score to ninety nine zero"),
    ("vo_08", "en-US-ChristopherNeural", "+20%", "-5Hz", "blueHuss",
     "Bro you are completely cooked bow down to the huss king"),
    ("vo_09", "en-US-BrianNeural", "+24%", "+7Hz", "narrator",
     "I set down my tea adjusted my sunglasses and charged the forbidden triple"),
    ("vo_10", "en-US-BrianNeural", "+16%", "+2Hz", "mascot",
     "Cute megaphone watch this"),
    ("vo_11", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Both sound waves collided in mid air until my triple blast shattered his golden megaphone"),
    ("vo_12", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "He flew across the arena and crash landed straight into a rubber duck kiddie pool"),
    ("vo_13", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Two seconds later he walked over bowed down and begged me for one lesson"),
    ("vo_14", "en-US-ChristopherNeural", "+16%", "-2Hz", "blueHuss",
     "Okay you win please teach me how to do it"),
    ("vo_15", "en-US-BrianNeural", "+24%", "+7Hz", "narrator",
     "He took a deep breath tried his hardest and made this noise"),
]

DISPLAY_TEXT = {
    "vo_01": "In this town, the Blue HUSS Guy came back for a rematch with a giant golden megaphone!",
    "vo_02": "The whole town ran for cover... except me.",
    "vo_03": "Yo bro, I trained in the mountains! Taste Super HUSS 2.0!",
    "vo_04": "He blasted Dave's coffee and Toby's entire bench straight down the street!",
    "vo_05a": "Me? I calmly whispered one...",
    "vo_05b": "and everything snapped right back while delivering me a free pizza!",
    "vo_06": "Blue HUSS Guy snapped, rolled out a giant speaker tower, and challenged me in front of the whole town!",
    "vo_07": "His mega blast shook the entire stadium and pushed the score to 99 to 0!",
    "vo_08": "Bro, you are completely cooked! Bow down to the HUSS King!",
    "vo_09": "I set down my tea, adjusted my sunglasses, and charged the forbidden triple...",
    "vo_10": "Cute megaphone. Watch this.",
    "vo_11": "Both sound waves collided in mid air until my triple ISS shattered his golden megaphone!",
    "vo_12": "He flew across the arena and crash landed straight into a rubber duck kiddie pool!",
    "vo_13": "Two seconds later, he walked over, bowed down, and begged me for one lesson.",
    "vo_14": "Okay, you win... please teach me how to do it!",
    "vo_15": "He took a deep breath, tried his hardest, and made this noise...",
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

        run([
            "ffmpeg", "-y", "-i", raw_mp3,
            "-af",
            "silenceremove=start_periods=1:start_duration=0.015:start_threshold=-42dB:"
            "stop_periods=-1:stop_duration=0.050:stop_threshold=-38dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.015:start_threshold=-42dB,areverse,"
            "highpass=f=85,equalizer=f=220:width_type=o:width=1.2:g=2.0,"
            "equalizer=f=3400:width_type=o:width=1.4:g=2.2,"
            "acompressor=threshold=-16dB:ratio=4.2:attack=2:release=45,dynaudnorm=p=0.93",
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
