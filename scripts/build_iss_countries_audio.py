import json
import math
import os
import struct
import subprocess
import time
import wave

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "iss_countries")
TMP_DIR = os.path.join(OUT_DIR, "_tmp")
os.makedirs(TMP_DIR, exist_ok=True)

# Fast zero-pause viral narrator (+26%, +9Hz), distinct supporting voices, ZERO "aura"!
VO_LINES = [
    ("vo_01a", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "In this town every single time you say"),
    ("vo_01b", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "you instantly teleport to a random country"),
    ("vo_02", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Everyone abuses free vacations except me"),
    ("vo_03a", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "My neighbor Dave whispered"),
    ("vo_03b", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "and spawned right under a Tokyo Torii gate slurping giant ramen under cherry blossoms"),
    ("vo_04a", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Toby sneezed"),
    ("vo_04b", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "landed in Rome broke dry spaghetti in half and got chased by an angry Italian chef"),
    ("vo_04c", "en-US-GuyNeural", "+22%", "-3Hz", "italianChef",
     "Mamma mia you broke the pasta"),
    ("vo_05a", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Chad tried to teleport to Paris"),
    ("vo_05b", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "instead he landed beside a camel in Egypt getting chased by a mummy"),
    ("vo_06a", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Even Grandma Rose accidentally said it"),
    ("vo_06b", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "and started juggling a soccer ball on Copacabana beach"),
    ("vo_07a", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Me I stay home zero jet lag until Chad grabbed my coat and screamed"),
    ("vo_07b", "en-US-ChristopherNeural", "+20%", "-4Hz", "chad",
     "Come with me bro"),
    ("vo_07c", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Boom we spawned in Paris holding baguettes under the Eiffel Tower"),
    ("vo_08a", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Chad panicked yelled it again"),
    ("vo_08b", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "and dropped us straight into Istanbul with Cappadocia balloons in the sky"),
    ("vo_08c", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "The Turkish ice cream master tricked Chad three times in a row while calmly serving me hot Turkish tea and baklava"),
    ("vo_08d", "en-US-GuyNeural", "+16%", "-7Hz", "turkishChef",
     "Too slow my friend"),
    ("vo_09", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Chad got mad and spammed it ten times to escape"),
    ("vo_10", "en-US-BrianNeural", "+24%", "+7Hz", "narrator",
     "Now Chad is stuck in Antarctica with four disappointed penguins"),
    ("vo_11", "en-US-BrianNeural", "+24%", "+7Hz", "narrator",
     "Meanwhile I am still in Istanbul drinking free Turkish tea honestly I might say it once more"),
]

DISPLAY_TEXT = {
    "vo_01a": "In this town, every single time you say...",
    "vo_01b": "you instantly teleport to a random country!",
    "vo_02": "Everyone abuses free vacations... except me.",
    "vo_03a": "My neighbor Dave whispered...",
    "vo_03b": "and spawned right under a Tokyo Torii gate slurping giant ramen under cherry blossoms!",
    "vo_04a": "Toby sneezed...",
    "vo_04b": "landed in Rome, broke dry spaghetti in half, and got chased by an angry Italian chef!",
    "vo_04c": "Mamma mia! You broke the pasta!",
    "vo_05a": "Chad tried to teleport to Paris...",
    "vo_05b": "instead he landed beside a camel in Egypt getting chased by a mummy!",
    "vo_06a": "Even Grandma Rose accidentally said it...",
    "vo_06b": "and started juggling a soccer ball on Copacabana beach!",
    "vo_07a": "Me? I stay home, zero jet lag. Until Chad grabbed my coat and screamed:",
    "vo_07b": "Come with me, bro!",
    "vo_07c": "Boom! We spawned in Paris holding baguettes under the Eiffel Tower!",
    "vo_08a": "Chad panicked, yelled it again...",
    "vo_08b": "and dropped us straight into Istanbul with Cappadocia balloons in the sky!",
    "vo_08c": "The Turkish ice cream master tricked Chad three times in a row while calmly serving me hot Turkish tea and baklava!",
    "vo_08d": "Too slow, my friend!",
    "vo_09": "Chad got mad and spammed it ten times to escape!",
    "vo_10": "Now Chad is stuck in Antarctica with four disappointed penguins.",
    "vo_11": "Meanwhile I'm still in Istanbul drinking free Turkish tea. Honestly, I might say it once more.",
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
