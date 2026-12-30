import json
import math
import os
import struct
import subprocess
import time
import wave

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "lies_real")
TMP_DIR = os.path.join(OUT_DIR, "_tmp")
os.makedirs(TMP_DIR, exist_ok=True)

# Fast, zero-mid-sentence-pause viral storyteller (+26% rate, +9Hz pitch), STRICTLY ZERO "aura"!
VO_LINES = [
    ("vo_01", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "In this town every single lie you tell instantly becomes real"),
    ("vo_02", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Everyone abuses the rules except me"),
    ("vo_03a", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "My neighbor Dave lied and said"),
    ("vo_03b", "en-US-ChristopherNeural", "+20%", "-4Hz", "dave",
     "Bro I have a crazy six pack"),
    ("vo_03c", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Boom six literal soda cans spawned straight onto his chest"),
    ("vo_04a", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Toby bragged"),
    ("vo_04b", "en-US-ChristopherNeural", "+20%", "-4Hz", "toby",
     "My girlfriend is a ten out of ten supermodel"),
    ("vo_04c", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "A flat cardboard cutout spawned next to him and instantly tipped over"),
    ("vo_05", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Chad screamed I am a billionaire so a giant rogue ATM chased him down the block spitting cash"),
    ("vo_06", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Me I only tell the brutal truth so nothing weird ever happens to me"),
    ("vo_07", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Until Mayor Barnaby sued me for ruining the town vibe and dragged me straight to court"),
    ("vo_08", "en-US-GuyNeural", "+18%", "-7Hz", "mayor",
     "Your honor he stole my giant pink monster truck"),
    ("vo_09", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Two seconds later a real pink monster truck crashed straight through the courtroom roof"),
    ("vo_10", "en-US-GuyNeural", "+16%", "-8Hz", "judge",
     "Guilty you are banned from this town forever"),
    ("vo_11", "en-US-BrianNeural", "+24%", "+7Hz", "narrator",
     "So for the first time ever I smiled and told one tiny lie"),
    ("vo_12", "en-US-BrianNeural", "+16%", "+2Hz", "mascot",
     "Actually I am the mayor now and this entire floor is a giant trampoline"),
    ("vo_13", "en-US-BrianNeural", "+26%", "+9Hz", "narrator",
     "Instant promotion now the whole courtroom bounces while I eat free pizza"),
    ("vo_14", "en-US-BrianNeural", "+24%", "+7Hz", "narrator",
     "Honestly I might lie again tomorrow"),
]

DISPLAY_TEXT = {
    "vo_01": "In this town, every single lie you tell instantly becomes real.",
    "vo_02": "Everyone abuses the rules... except me.",
    "vo_03a": "My neighbor Dave lied and said:",
    "vo_03b": "Bro, I have a crazy six pack!",
    "vo_03c": "Boom! Six literal soda cans spawned straight onto his chest.",
    "vo_04a": "Toby bragged:",
    "vo_04b": "My girlfriend is a 10 out of 10 supermodel!",
    "vo_04c": "A flat cardboard cutout spawned next to him and instantly tipped over.",
    "vo_05": "Chad screamed I'm a billionaire, so a giant rogue ATM chased him down the block spitting cash!",
    "vo_06": "Me? I only tell the brutal truth, so nothing weird ever happens to me.",
    "vo_07": "Until Mayor Barnaby sued me for ruining the town vibe and dragged me straight to court.",
    "vo_08": "Your honor, he stole my giant pink monster truck!",
    "vo_09": "Two seconds later, a real pink monster truck crashed straight through the courtroom roof!",
    "vo_10": "Guilty! You are banned from this town forever!",
    "vo_11": "So for the first time ever, I smiled and told one tiny lie.",
    "vo_12": "Actually, I'm the mayor now, and this entire floor is a giant trampoline.",
    "vo_13": "Instant promotion! Now the whole courtroom bounces while I eat free pizza.",
    "vo_14": "Honestly, I might lie again tomorrow.",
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

        # Strip edge silence AND any internal mid-sentence pauses > 50ms + warm broadcast vocal EQ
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
