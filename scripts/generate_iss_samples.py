import os
import subprocess
import time
import wave
import numpy as np

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "iss_samples")
TMP_DIR = os.path.join(OUT_DIR, "_tmp")
os.makedirs(TMP_DIR, exist_ok=True)


def run(cmd):
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Command failed: {' '.join(cmd)}\n{res.stderr[-800:]}")
    return res.stdout.strip()


def tts(voice: str, rate: str, pitch: str, text: str, out_mp3: str):
    for attempt in range(4):
        try:
            run([
                "edge-tts",
                "--voice", voice,
                f"--rate={rate}",
                f"--pitch={pitch}",
                "--text", text,
                "--write-media", out_mp3,
            ])
            return
        except Exception:
            if attempt == 3:
                raise
            time.sleep(1.2 * (attempt + 1))


def load_wav_mono(path: str):
    with wave.open(path, "rb") as wf:
        sr = wf.getframerate()
        n = wf.getnframes()
        data = np.frombuffer(wf.readframes(n), dtype=np.int16).astype(np.float32) / 32768.0
    return sr, data


def save_wav_mono(path: str, sr: int, data: np.ndarray):
    peak = np.max(np.abs(data)) + 1e-8
    norm = np.clip(data / peak * 0.90, -1.0, 1.0)
    pcm = (norm * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def to_clean_wav(in_mp3: str, out_wav: str, extra_af: str = ""):
    af = [
        "silenceremove=start_periods=1:start_duration=0.008:start_threshold=-40dB",
        "areverse",
        "silenceremove=start_periods=1:start_duration=0.008:start_threshold=-40dB",
        "areverse",
        "highpass=f=100",
        "equalizer=f=3200:width_type=o:width=1.4:g=2.5",
        "equalizer=f=7500:width_type=o:width=1.5:g=-2.5",
        "acompressor=threshold=-16dB:ratio=3.5:attack=2:release=40",
        "dynaudnorm=p=0.90",
    ]
    if extra_af:
        af.append(extra_af)
    run(["ffmpeg", "-y", "-i", in_mp3, "-af", ",".join(af), "-ar", "44100", "-ac", "1", out_wav])


def main():
    # Clean base 1: Turkish Ahmet "ıs!" (crisp single /ɯs/ — slower rate so vowel + sss are rich and punchy!)
    r_slow = os.path.join(TMP_DIR, "tr_is_slow.mp3")
    tts("tr-TR-AhmetNeural", "-18%", "+6Hz", "ıs!", r_slow)
    w_slow = os.path.join(TMP_DIR, "tr_is_slow.wav")
    to_clean_wav(r_slow, w_slow)

    r_fast = os.path.join(TMP_DIR, "tr_is_fast.mp3")
    tts("tr-TR-AhmetNeural", "+6%", "+14Hz", "ıs!", r_fast)
    w_fast = os.path.join(TMP_DIR, "tr_is_fast.wav")
    to_clean_wav(r_fast, w_fast)

    r_high = os.path.join(TMP_DIR, "tr_is_high.mp3")
    tts("tr-TR-AhmetNeural", "+10%", "+28Hz", "ıs!", r_high)
    w_high = os.path.join(TMP_DIR, "tr_is_high.wav")
    to_clean_wav(r_high, w_high)

    # Also build a rich single "ısss!" by slicing the clean "ıss" from "ıssız" (before the "ız") or lengthening the sss tail!
    sr, d_slow = load_wav_mono(w_slow)
    # 1. Single punchy "ISS!" (~0.30s — crisp, thick, clean!)
    v1 = os.path.join(OUT_DIR, "iss_1_tek_net.wav")
    # Stretch slightly with crisp vocal + sss preservation (atempo=0.82)
    run([
        "ffmpeg", "-y", "-i", w_slow,
        "-af", "atempo=0.82,equalizer=f=240:width_type=o:width=1.2:g=2.5,dynaudnorm=p=0.90",
        "-ar", "44100", "-ac", "1", v1,
    ])

    # 2. Triple rhythmic viral "ISS! ISS! ISS!" (huss_080.wav ritminde, doğal erkek sesi, ~0.78s!)
    v2 = os.path.join(OUT_DIR, "iss_2_uclu_klasik.wav")
    run([
        "ffmpeg", "-y",
        "-i", w_fast, "-i", w_fast, "-i", w_fast,
        "-filter_complex",
        "[0:a]asetrate=44100*0.98,aresample=44100,apad=pad_dur=0.055[a0];"
        "[1:a]asetrate=44100*1.04,aresample=44100,apad=pad_dur=0.055[a1];"
        "[2:a]asetrate=44100*1.12,aresample=44100[a2];"
        "[a0][a1][a2]concat=n=3:v=0:a=1,dynaudnorm=p=0.90[out]",
        "-map", "[out]", "-ar", "44100", "-ac", "1", v2,
    ])

    # 3. High-energy viral meme brainrot triple "ISS! ISS! ISS!" (bir tık ince & hype, müziğin üstünden patlar!)
    v3 = os.path.join(OUT_DIR, "iss_3_uclu_meme_hype.wav")
    run([
        "ffmpeg", "-y",
        "-i", w_high, "-i", w_high, "-i", w_high,
        "-filter_complex",
        "[0:a]asetrate=44100*1.14,aresample=44100,apad=pad_dur=0.045[a0];"
        "[1:a]asetrate=44100*1.22,aresample=44100,apad=pad_dur=0.045[a1];"
        "[2:a]asetrate=44100*1.32,aresample=44100[a2];"
        "[a0][a1][a2]concat=n=3:v=0:a=1,equalizer=f=6500:width_type=o:width=1.5:g=-3.0,dynaudnorm=p=0.90[out]",
        "-map", "[out]", "-ar", "44100", "-ac", "1", v3,
    ])

    # 4. Deep slapstick / elongated "ISSSS!" (uzun "ısssss!" — hafif yankılı, vurucu!)
    # Extend the sibilant tail smoothly + lower pitch slightly for comedy punch
    v4 = os.path.join(OUT_DIR, "iss_4_uzun_issss.wav")
    n = len(d_slow)
    tail_start = int(n * 0.45)
    head = d_slow[:tail_start]
    s_part = d_slow[tail_start:]
    # Overlap-add smooth 2.4x stretch of the sibilant tail with natural fade-out
    out_tail_len = int(len(s_part) * 2.5)
    t_idx = np.linspace(0, len(s_part) - 1, out_tail_len)
    # Use small looped crossfaded grain of the sibilant to preserve crisp natural "ssss" texture!
    grain_len = max(256, int(len(s_part) * 0.55))
    grain = s_part[:grain_len]
    win = np.hanning(grain_len)
    stretched = np.zeros(out_tail_len + grain_len, dtype=np.float32)
    step = max(64, grain_len // 3)
    pos = 0
    while pos < out_tail_len:
        stretched[pos:pos + grain_len] += grain * win
        pos += step
    stretched = stretched[:out_tail_len]
    fade = np.linspace(1.0, 0.0, out_tail_len) ** 1.35
    stretched *= fade * 0.95
    # Crossfade head into stretched tail
    xf = min(300, len(head) // 4, len(stretched) // 4)
    head_fade = np.linspace(1.0, 0.0, xf)
    tail_fade = np.linspace(0.0, 1.0, xf)
    combined = np.concatenate([
        head[:-xf],
        head[-xf:] * head_fade + stretched[:xf] * tail_fade,
        stretched[xf:],
    ])
    tmp_v4 = os.path.join(TMP_DIR, "tmp_v4.wav")
    save_wav_mono(tmp_v4, sr, combined)
    run([
        "ffmpeg", "-y", "-i", tmp_v4,
        "-af", "asetrate=44100*0.92,aresample=44100,equalizer=f=220:width_type=o:width=1.2:g=2.5,dynaudnorm=p=0.90",
        "-ar", "44100", "-ac", "1", v4,
    ])

    # Remove old test files so folder is super clean
    for old in ["iss_v1_single_punch.wav", "iss_v2_triple_hype.wav", "iss_v3_meme_high.wav", "iss_v4_deep_isss.wav", "iss_v4_en_triple.wav"]:
        p = os.path.join(OUT_DIR, old)
        if os.path.exists(p):
            os.remove(p)

    for f in [v1, v2, v3, v4]:
        dur = run([
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", f,
        ])
        print(f"READY: {os.path.basename(f)} ({float(dur):.2f}s)")


if __name__ == "__main__":
    main()
