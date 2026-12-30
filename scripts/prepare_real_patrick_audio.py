import json
import math
import os
import struct
import subprocess
import wave

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
DIR = os.path.join(ROOT, "public", "audio", "patrick_town")
RAW = os.path.join(DIR, "orig_kapustochka_raw.wav")

# 1. Inspect RMS energy every 0.2s of orig_kapustochka_raw.wav to verify exact vocal boundaries
w = wave.open(RAW, "rb")
sr = w.getframerate()
n = w.getnframes()
ch = w.getnchannels()
raw_bytes = w.readframes(n)
w.close()
samples = struct.unpack("<" + "h" * (n * ch), raw_bytes)
mono = [
    sum(samples[i + c] for c in range(ch)) / (ch * 32768.0)
    for i in range(0, len(samples), ch)
]
dur_total = len(mono) / sr
print(f"RAW duration: {dur_total:.2f}s (sr={sr}, ch={ch})")
step = int(sr * 0.25)
for s0 in range(0, len(mono), step):
    seg = mono[s0 : s0 + step]
    rms = math.sqrt(sum(x * x for x in seg) / max(1, len(seg)))
    bar = "#" * int(min(40, rms * 160))
    print(f"{s0/sr:5.2f}s | {rms:.3f} | {bar}")


def extract_clean(start_s: float, end_s: float, out_name: str, extra_af: str = "") -> tuple[str, float, int]:
    out_path = os.path.join(DIR, out_name)
    base_af = (
        "silenceremove=start_periods=1:start_duration=0.015:start_threshold=-38dB,"
        "areverse,silenceremove=start_periods=1:start_duration=0.015:start_threshold=-38dB,areverse,"
        "highpass=f=110,equalizer=f=2800:width_type=o:width=1.4:g=3.0,"
        "acompressor=threshold=-20dB:ratio=3.2:attack=5:release=60,"
        "loudnorm=I=-13:TP=-1.0:LRA=8"
    )
    af = f"{base_af},{extra_af}" if extra_af else base_af
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-ss", f"{start_s:.3f}", "-to", f"{end_s:.3f}",
            "-i", RAW,
            "-af", af,
            "-ar", "48000", "-ac", "2",
            out_path,
        ],
        check=True,
    )
    d = float(
        subprocess.check_output(
            [
                "ffprobe", "-v", "error", "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1", out_path,
            ],
            text=True,
        ).strip()
    )
    f60 = int(math.ceil(d * 60))
    print(f"EXTRACTED {out_name:28s}: {d:.3f}s ({f60:3d}f)")
    return out_path, d, f60


# Extract individual iconic original Stanislav vocal clips
p1_path, _, _ = extract_clean(0.0, 2.2, "real_patrick_1.wav")
p2_path, _, _ = extract_clean(4.8, 7.4, "real_patrick_2.wav")
kap_path, _, _ = extract_clean(8.5, 11.6, "real_kapustochka.wav")
p3_path, _, _ = extract_clean(14.8, 17.4, "real_patrick_3.wav")
gde_path, _, _ = extract_clean(22.0, 24.4, "real_gde_kapustochka.wav")

# Build tight iconic Shot 2 Stan call: "Patrick... Patrick... Kapustochka!" (~3.4s total)
stan_call_path = os.path.join(DIR, "real_stan_call.wav")
subprocess.run(
    [
        "ffmpeg", "-y", "-v", "error",
        "-i", p1_path, "-i", kap_path,
        "-filter_complex",
        "[0:a]atempo=1.10[a0];"
        "anullsrc=r=48000:cl=stereo:d=0.22[gap];"
        "[1:a]atempo=1.08[a1];"
        "[a0][gap][a1]concat=n=3:v=0:a=1,"
        "loudnorm=I=-13:TP=-1.0:LRA=8[out]",
        "-map", "[out]",
        "-ar", "48000", "-ac", "2",
        stan_call_path,
    ],
    check=True,
)
stan_dur = float(
    subprocess.check_output(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", stan_call_path,
        ],
        text=True,
    ).strip()
)
print(f"BUILT real_stan_call.wav            : {stan_dur:.3f}s ({int(math.ceil(stan_dur * 60)):3d}f)")

# Build punchy remix vocal chops with subtle meme slapback echo for the dance drop!
for src, out_n, tempo in [
    (p1_path, "chop_patrick.wav", 1.18),
    (kap_path, "chop_kapustochka.wav", 1.15),
    (gde_path, "chop_gde.wav", 1.12),
]:
    dst = os.path.join(DIR, out_n)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", src,
            "-af", f"atempo={tempo},aecho=0.8:0.75:110:0.32,loudnorm=I=-12:TP=-1.0:LRA=7",
            "-ar", "48000", "-ac", "2", dst,
        ],
        check=True,
    )
    cd = float(
        subprocess.check_output(
            [
                "ffprobe", "-v", "error", "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1", dst,
            ],
            text=True,
        ).strip()
    )
    print(f"CHOP  {out_n:28s}: {cd:.3f}s ({int(math.ceil(cd * 60)):3d}f)")

# Add real_stan_call RMS into vo_rms.json for exact live lip-sync on Stan!
rms_path = os.path.join(DIR, "vo_rms.json")
rms_map = json.load(open(rms_path, encoding="utf-8"))
sw = wave.open(stan_call_path, "rb")
ssr = sw.getframerate()
sn = sw.getnframes()
sch = sw.getnchannels()
sraw = sw.readframes(sn)
sw.close()
ss = struct.unpack("<" + "h" * (sn * sch), sraw)
smono = [(ss[i] + ss[i + 1]) * 0.5 / 32768.0 for i in range(0, len(ss), sch)]
spf = ssr / 60.0
nf = int(math.ceil(len(smono) / spf))
rms_map["real_stan_call"] = [
    0.0
    if int((fi + 1) * spf) <= int(fi * spf)
    else round(
        min(
            1.0,
            math.sqrt(
                sum(x * x for x in smono[int(fi * spf) : min(len(smono), int((fi + 1) * spf))])
                / max(1, min(len(smono), int((fi + 1) * spf)) - int(fi * spf))
            )
            * 3.5,
        ),
        3,
    )
    for fi in range(nf)
]
json.dump(rms_map, open(rms_path, "w", encoding="utf-8"))
print("REAL_PATRICK_AUDIO_READY")
