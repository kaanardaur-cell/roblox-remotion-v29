import json
import math
import os
import shutil
import struct
import subprocess
import wave

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "gf_goggins")
TMP_DIR = os.path.join(OUT_DIR, "_tmp")
os.makedirs(TMP_DIR, exist_ok=True)

VO_LINES = [
    ("vo_01", "en-US-AndrewMultilingualNeural", "+2%", "-2Hz",
     "In this town, everyone has a girlfriend."),
    ("vo_02", "en-US-AndrewMultilingualNeural", "+2%", "-2Hz",
     "Every single street. Every cafe. Holding hands, laughing like the world is perfect."),
    ("vo_03", "en-US-AndrewMultilingualNeural", "+0%", "-3Hz",
     "Except me."),
    ("vo_04", "en-US-AndrewMultilingualNeural", "+2%", "-2Hz",
     "Friday night. Rain pouring down. Walking through empty streets while couples laugh behind warm glowing windows."),
    ("vo_05", "en-US-AndrewMultilingualNeural", "+2%", "-2Hz",
     "Sitting alone at the corner of the bar. Two chairs at every table. Nobody ever takes the second one."),
    ("vo_06", "en-US-AndrewMultilingualNeural", "+2%", "-2Hz",
     "Walking down the cold beach at midnight. Just the dark ocean, the freezing wind, and the noise inside my head."),
    ("vo_07", "en-US-ChristopherNeural", "+4%", "-5Hz",
     "That night, the loneliness turned into pure rage. No more feeling sorry for myself."),
    ("vo_08", "en-US-ChristopherNeural", "+4%", "-5Hz",
     "Four AM. Freezing rain. No shirt. No excuses. Running until my lungs burn. Who's gonna carry the boats?!"),
    ("vo_09", "en-US-ChristopherNeural", "+4%", "-5Hz",
     "Every heartbreak became another rep. Every lonely night became pure fuel. Stay hard."),
    ("vo_10", "en-US-ChristopherNeural", "+3%", "-5Hz",
     "They chased temporary love. I forged an unbreakable mind."),
    ("vo_11", "en-US-AndrewMultilingualNeural", "+0%", "-3Hz",
     "Now the sun is up. Still alone. Still locked in. And I wouldn't trade it for anything."),
]

def run(cmd):
    print("RUN:", " ".join(cmd))
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print("STDERR:", res.stderr[-1000:])
        raise RuntimeError(f"Command failed: {cmd}")
    return res.stdout.strip()

def ffprobe_dur(path):
    out = run([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ])
    return float(out)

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

def generate_sfx():
    sr = 44100

    # 1. Deep 808 vine-boom (1.8s)
    n = int(sr * 1.8)
    samples = []
    phase = 0.0
    for i in range(n):
        t = i / sr
        freq = 115.0 * math.exp(-t * 4.5) + 38.0
        phase += 2 * math.pi * freq / sr
        env = math.exp(-t * 2.2) * (1.0 - math.exp(-t * 160.0))
        sub = math.sin(phase) * 0.92 + math.sin(phase * 2.0) * 0.22 * math.exp(-t * 6.0)
        samples.append(math.tanh(sub * 1.6) * env * 0.9)
    write_wav(os.path.join(OUT_DIR, "vine_boom.wav"), samples, sr)

    # 2. Warm Rain Ambience (25s, filtered brown/pink noise)
    n = int(sr * 25.0)
    rng = lcg(101)
    samples = []
    lp1 = 0.0
    lp2 = 0.0
    for i in range(n):
        t = i / sr
        w = next(rng)
        lp1 = lp1 * 0.86 + w * 0.14
        lp2 = lp2 * 0.97 + lp1 * 0.03
        # Mix steady gentle rain hiss + soft low wash
        fade = min(1.0, t / 0.6) * min(1.0, (25.0 - t) / 0.8)
        samples.append((lp1 * 0.42 + lp2 * 0.35) * fade * 0.48)
    write_wav(os.path.join(OUT_DIR, "rain_ambience.wav"), samples, sr)

    # 3. Night Ocean Waves + Cold Wind (10s)
    n = int(sr * 10.0)
    rng = lcg(202)
    samples = []
    lp = 0.0
    for i in range(n):
        t = i / sr
        w = next(rng)
        lp = lp * 0.94 + w * 0.06
        swell = 0.35 + 0.65 * (0.5 + 0.5 * math.sin(2 * math.pi * 0.22 * t - 0.8)) ** 2
        fade = min(1.0, t / 0.5) * min(1.0, (10.0 - t) / 0.6)
        samples.append(lp * swell * fade * 0.95)
    write_wav(os.path.join(OUT_DIR, "ocean_waves.wav"), samples, sr)

    # 4. Moody Bar Ambience + Glass Clink (9s)
    n = int(sr * 9.0)
    rng = lcg(303)
    samples = []
    lp = 0.0
    for i in range(n):
        t = i / sr
        w = next(rng)
        lp = lp * 0.985 + w * 0.015
        # Soft glass clink at t=2.4s and t=6.1s
        clink = 0.0
        for ct in (2.4, 6.1):
            if t >= ct:
                dt = t - ct
                clink += (math.sin(2 * math.pi * 2650 * dt) * 0.5 + math.sin(2 * math.pi * 4120 * dt) * 0.3) * math.exp(-dt * 12.0) * 0.28
        fade = min(1.0, t / 0.4) * min(1.0, (9.0 - t) / 0.5)
        samples.append((lp * 0.65 + clink) * fade)
    write_wav(os.path.join(OUT_DIR, "bar_ambience.wav"), samples, sr)

    # 5. Heavy Thunderclap (3.2s)
    n = int(sr * 3.2)
    rng = lcg(404)
    samples = []
    lp = 0.0
    for i in range(n):
        t = i / sr
        w = next(rng)
        lp = lp * 0.93 + w * 0.07
        crack = w * math.exp(-t * 14.0) * 0.55
        rumble = lp * math.exp(-t * 1.1) * (0.7 + 0.3 * math.sin(2 * math.pi * 5.0 * t)) * 2.1
        sub = math.sin(2 * math.pi * 46.0 * t) * math.exp(-t * 1.8) * 0.45
        samples.append(math.tanh((crack + rumble + sub) * 1.1) * 0.85)
    write_wav(os.path.join(OUT_DIR, "thunder_crack.wav"), samples, sr)

    # 6. Heavy Iron Barbell Clang (1.1s)
    n = int(sr * 1.1)
    rng = lcg(505)
    samples = []
    for i in range(n):
        t = i / sr
        hit = (
            math.sin(2 * math.pi * 240 * t) * 0.45
            + math.sin(2 * math.pi * 612 * t) * 0.35
            + math.sin(2 * math.pi * 1185 * t) * 0.25
            + math.sin(2 * math.pi * 1940 * t) * 0.15
        ) * math.exp(-t * 6.5)
        thud = math.sin(2 * math.pi * 82 * t) * math.exp(-t * 14.0) * 0.6
        samples.append(math.tanh((hit + thud) * 1.2) * 0.75)
    write_wav(os.path.join(OUT_DIR, "iron_clang.wav"), samples, sr)

    # 7. Warm Golden Sunrise Chime (4.0s)
    n = int(sr * 4.0)
    samples = []
    freqs = [261.63, 329.63, 392.00, 493.88, 523.25]
    for i in range(n):
        t = i / sr
        env = min(1.0, t / 0.8) * math.exp(-max(0.0, t - 0.8) * 0.75)
        val = sum(math.sin(2 * math.pi * f * t) * (0.28 / (idx + 1) ** 0.4) for idx, f in enumerate(freqs))
        samples.append(val * env * 0.75)
    write_wav(os.path.join(OUT_DIR, "sunrise_chime.wav"), samples, sr)
    print("Generated all 7 cinema SFX WAVs.")

def ensure_bgm():
    # BGM 1: Dreamcore (reuse existing if present, else download)
    bgm1 = os.path.join(OUT_DIR, "bgm_dreamcore.mp3")
    candidates = [
        os.path.join(ROOT, "public", "audio", "drinks_beer", "bgm_dreamcore.mp3"),
        os.path.join(ROOT, "public", "audio", "time_speed", "bgm_dreamcore.mp3"),
        os.path.join(ROOT, "public", "audio", "cursed_sounds", "bgm_dreamcore.mp3"),
    ]
    found = next((c for c in candidates if os.path.exists(c)), None)
    if found:
        shutil.copyfile(found, bgm1)
        print("Reused existing Dreamcore BGM:", found)
    elif not os.path.exists(bgm1):
        raw1 = os.path.join(TMP_DIR, "dreamcore_raw.mp3")
        run(["yt-dlp", "-x", "--audio-format", "mp3", "--audio-quality", "192K",
             "-o", raw1, "https://www.youtube.com/watch?v=ZFwBUTOrJwc"])
        shutil.copyfile(raw1, bgm1)

    # BGM 2: https://youtube.com/shorts/vPr_LyP4SVE
    bgm2 = os.path.join(OUT_DIR, "bgm_dark_anthem.mp3")
    raw2_tmpl = os.path.join(TMP_DIR, "dark_anthem_raw.%(ext)s")
    run([
        "yt-dlp", "-x", "--audio-format", "mp3", "--audio-quality", "192K",
        "--force-overwrites",
        "-o", raw2_tmpl, "https://youtube.com/shorts/vPr_LyP4SVE"
    ])
    raw2 = os.path.join(TMP_DIR, "dark_anthem_raw.mp3")
    dur2 = ffprobe_dur(raw2)
    print(f"Downloaded Dark Anthem raw duration: {dur2:.2f}s")

    # Ensure >= 56.0s seamless track with smooth crossfade loop if shorter than 56s
    if dur2 < 56.0:
        # Crossfade loop using ffmpeg acrossfade
        reps = math.ceil(58.0 / max(1.0, dur2 - 1.5)) + 1
        inputs = []
        for _ in range(reps):
            inputs.extend(["-i", raw2])
        # Chain acrossfade filters
        if reps == 2:
            fc = "[0:a][1:a]acrossfade=d=1.2:c1=tri:c2=tri,atrim=0:56,afade=t=in:st=0:d=0.6,afade=t=out:st=54.2:d=1.8,dynaudnorm[out]"
        else:
            parts = []
            prev = "[0:a]"
            for k in range(1, reps):
                nxt = f"[{k}:a]"
                out_lbl = f"[cf{k}]"
                parts.append(f"{prev}{nxt}acrossfade=d=1.2:c1=tri:c2=tri{out_lbl}")
                prev = out_lbl
            parts.append(f"{prev}atrim=0:56,afade=t=in:st=0:d=0.6,afade=t=out:st=54.2:d=1.8,dynaudnorm[out]")
            fc = ";".join(parts)
        run(["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[out]", "-b:a", "192k", bgm2])
    else:
        run([
            "ffmpeg", "-y", "-i", raw2,
            "-af", "atrim=0:56,afade=t=in:st=0:d=0.6,afade=t=out:st=54.2:d=1.8,dynaudnorm",
            "-b:a", "192k", bgm2
        ])
    print(f"Built BGM 2 ({ffprobe_dur(bgm2):.2f}s): {bgm2}")

def generate_vo():
    import time
    results = []
    for vid, voice, rate, pitch, text in VO_LINES:
        raw_mp3 = os.path.join(TMP_DIR, f"{vid}_raw.mp3")
        out_wav = os.path.join(OUT_DIR, f"{vid}.wav")
        if not (os.path.exists(out_wav) and os.path.getsize(out_wav) > 4000):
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
            # Warm cinema vocal EQ + trim leading/trailing silence tightly
            run([
                "ffmpeg", "-y", "-i", raw_mp3,
                "-af",
                "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB,"
                "areverse,silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB,areverse,"
                "highpass=f=80,equalizer=f=180:width_type=o:width=1.2:g=2.5,"
                "equalizer=f=3000:width_type=o:width=1.4:g=1.5,"
                "acompressor=threshold=-18dB:ratio=3:attack=5:release=60,dynaudnorm",
                "-ar", "44100", "-ac", "1", out_wav,
            ])
        dur = ffprobe_dur(out_wav)
        results.append({"id": vid, "duration": round(dur, 4), "text": text})
        print(f"  {vid}: {dur:.3f}s — {text}")

    # Extract per-frame 60 FPS RMS envelopes for lip-sync
    rms_map = {}
    for item in results:
        wav_path = os.path.join(OUT_DIR, f"{item['id']}.wav")
        with wave.open(wav_path, "rb") as wf:
            sr = wf.getframerate()
            n_frames = wf.getnframes()
            raw = wf.readframes(n_frames)
            vals = struct.unpack(f"<{n_frames}h", raw)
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
    print("Saved vo_rms.json and vo_manifest.json")

if __name__ == "__main__":
    if not os.path.exists(os.path.join(OUT_DIR, "sunrise_chime.wav")):
        generate_sfx()
    if not (os.path.exists(os.path.join(OUT_DIR, "bgm_dreamcore.mp3")) and os.path.exists(os.path.join(OUT_DIR, "bgm_dark_anthem.mp3"))):
        ensure_bgm()
    generate_vo()
    print("ALL AUDIO READY!")
