import math
import os
import struct
import subprocess
import wave

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "gf_goggins")
TMP_DIR = os.path.join(OUT_DIR, "_tmp")
os.makedirs(TMP_DIR, exist_ok=True)

def run(cmd):
    print("RUN:", " ".join(cmd))
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print("STDERR:", res.stderr[-1200:])
        raise RuntimeError(f"Command failed: {cmd}")
    return res.stdout.strip()

def ffprobe_dur(path):
    return float(run([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ]))

def write_wav(path, samples, sr=44100):
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        buf = bytearray()
        for s in samples:
            v = max(-1.0, min(1.0, s))
            buf.extend(struct.pack("<h", int(v * 32767)))
        wf.writeframes(bytes(buf))

def lcg(seed):
    s = seed & 0xFFFFFFFF
    while True:
        s = (1664525 * s + 1013904223) & 0xFFFFFFFF
        yield (s / 2147483648.0) - 1.0

def build_new_bgm():
    raw_tmpl = os.path.join(TMP_DIR, "new_bgm_qHAfUicdHak.%(ext)s")
    raw_mp3 = os.path.join(TMP_DIR, "new_bgm_qHAfUicdHak.mp3")
    bgm2 = os.path.join(OUT_DIR, "bgm_dark_anthem.mp3")

    run([
        "yt-dlp", "--no-playlist", "-x", "--audio-format", "mp3", "--audio-quality", "192K",
        "--force-overwrites",
        "-o", raw_tmpl,
        "https://www.youtube.com/watch?v=qHAfUicdHak",
    ])
    dur = ffprobe_dur(raw_mp3)
    print(f"Downloaded qHAfUicdHak duration: {dur:.2f}s")

    # Trim cleanly to 56.5s (with smooth fade-in & fade-out, loop if shorter)
    if dur >= 56.5:
        run([
            "ffmpeg", "-y", "-i", raw_mp3,
            "-af", "atrim=0:56.5,afade=t=in:st=0:d=0.45,afade=t=out:st=54.6:d=1.9,dynaudnorm",
            "-b:a", "192k", bgm2,
        ])
    else:
        reps = math.ceil(58.0 / max(1.0, dur - 1.2)) + 1
        inputs = []
        for _ in range(reps):
            inputs.extend(["-i", raw_mp3])
        parts = []
        prev = "[0:a]"
        for k in range(1, reps):
            nxt = f"[{k}:a]"
            lbl = f"[cf{k}]"
            parts.append(f"{prev}{nxt}acrossfade=d=1.2:c1=tri:c2=tri{lbl}")
            prev = lbl
        parts.append(f"{prev}atrim=0:56.5,afade=t=in:st=0:d=0.45,afade=t=out:st=54.6:d=1.9,dynaudnorm[out]")
        run(["ffmpeg", "-y", *inputs, "-filter_complex", ";".join(parts), "-map", "[out]", "-b:a", "192k", bgm2])
    print(f"Updated bgm_dark_anthem.mp3 ({ffprobe_dur(bgm2):.2f}s)")

def build_anime_haaaa_sfx():
    # Intense anime power-up aura roar / energy surge ("HAAAA!!" energy whoosh + electric crackle + sub swell)
    sr = 44100
    dur = 2.2
    n = int(sr * dur)
    rng = lcg(777)
    samples = []
    lp = 0.0
    bp = 0.0
    phase1 = 0.0
    phase2 = 0.0
    for i in range(n):
        t = i / sr
        w = next(rng)
        # Rising anime energy wind + plasma hum
        f1 = 110.0 + 210.0 * (1.0 - math.exp(-t * 2.4))
        f2 = f1 * 1.503
        phase1 += 2 * math.pi * f1 / sr
        phase2 += 2 * math.pi * f2 / sr
        lp = lp * 0.91 + w * 0.09
        bp = bp * 0.78 + (w - lp) * 0.22
        env = min(1.0, t / 0.14) * math.exp(-max(0.0, t - 0.9) * 1.65)
        trem = 0.75 + 0.25 * math.sin(2 * math.pi * 24.0 * t)
        aura = (math.sin(phase1) * 0.35 + math.sin(phase2) * 0.22 + lp * 1.3 + bp * 0.45) * trem
        sub = math.sin(2 * math.pi * 55.0 * t) * 0.45 * math.exp(-t * 1.2)
        samples.append(math.tanh((aura + sub) * 1.15) * env * 0.82)
    out_wav = os.path.join(OUT_DIR, "anime_haaaa_aura.wav")
    write_wav(out_wav, samples, sr)
    print("Generated anime_haaaa_aura.wav")

if __name__ == "__main__":
    build_new_bgm()
    build_anime_haaaa_sfx()
    print("DONE!")
