import os
import subprocess
import time
import wave
import numpy as np
from scipy.signal import butter, sosfilt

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
    norm = np.clip(data / peak * 0.94, -1.0, 1.0)
    pcm = (norm * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def make_pure_s_snake_hiss(sr: int, dur_sec: float, seed: int) -> np.ndarray:
    """Pure razor-sharp 'SSSSSS' snake hiss (5.2 - 9.8 kHz, ZERO 'sh/ş' 2.5-4kHz mud!)."""
    rng = np.random.default_rng(seed)
    n = int(sr * dur_sec)
    t = np.linspace(0.0, dur_sec, n, endpoint=False)
    white = rng.standard_normal(n).astype(np.float32)

    # Pure crisp 's' bands (above 'ş' region!)
    sos_s1 = butter(4, [5200, 7400], btype="bandpass", fs=sr, output="sos")
    sos_s2 = butter(4, [7400, 10400], btype="bandpass", fs=sr, output="sos")
    hiss = (0.62 * sosfilt(sos_s1, white) + 0.38 * sosfilt(sos_s2, white)).astype(np.float32)

    # Natural snake tongue shimmer
    shimmer = 1.0 + 0.14 * np.sin(2 * np.pi * 15.0 * t) + 0.06 * np.sin(2 * np.pi * 31.0 * t)
    env = np.ones(n, dtype=np.float32)
    att = min(n // 4, max(1, int(sr * 0.02)))
    rel = min(n // 2, max(1, int(sr * 0.32)))
    env[:att] = np.linspace(0.0, 1.0, att)
    env[-rel:] = np.linspace(1.0, 0.0, rel) ** 1.35

    out = hiss * shimmer * env
    out /= (np.max(np.abs(out)) + 1e-8)
    return out


def main():
    # Generate Turkish "ıssız!" (has a HUGE, crystal-clear, loud voiced "ı" + natural "ss" right at the start!)
    r_issiz = os.path.join(TMP_DIR, "tr_issiz.mp3")
    tts("tr-TR-AhmetNeural", "-18%", "+14Hz", "ıssız!", r_issiz)
    w_issiz = os.path.join(TMP_DIR, "tr_issiz.wav")
    run([
        "ffmpeg", "-y", "-i", r_issiz,
        "-af",
        "silenceremove=start_periods=1:start_duration=0.008:start_threshold=-38dB,"
        "areverse,silenceremove=start_periods=1:start_duration=0.008:start_threshold=-38dB,areverse",
        "-ar", "44100", "-ac", "1", w_issiz,
    ])
    sr, d_issiz = load_wav_mono(w_issiz)

    # Also generate "ıssız!" slightly higher/energetic like HUSS!
    r_issiz_hi = os.path.join(TMP_DIR, "tr_issiz_hi.mp3")
    tts("tr-TR-AhmetNeural", "-12%", "+26Hz", "ıssız!", r_issiz_hi)
    w_issiz_hi = os.path.join(TMP_DIR, "tr_issiz_hi.wav")
    run([
        "ffmpeg", "-y", "-i", r_issiz_hi,
        "-af",
        "silenceremove=start_periods=1:start_duration=0.008:start_threshold=-38dB,"
        "areverse,silenceremove=start_periods=1:start_duration=0.008:start_threshold=-38dB,areverse",
        "-ar", "44100", "-ac", "1", w_issiz_hi,
    ])
    _, d_issiz_hi = load_wav_mono(w_issiz_hi)

    def fuse_from_issiz(src_arr: np.ndarray, head_sec: float, tail_sec: float, pitch_mult: float, seed: int, out_path: str, echo: bool = False):
        # Slice strictly the voiced "ı" + onset of "ss" (first ~0.24s of "ıssız!", well before "-ız")
        head_n = min(int(sr * head_sec), int(len(src_arr) * 0.56))
        head = src_arr[:head_n].copy()
        head /= (np.max(np.abs(head)) + 1e-8)

        # Pure crisp snake 'SSSSSS' (NO 'sh/ş' frequencies!)
        hiss = make_pure_s_snake_hiss(sr, tail_sec, seed=seed) * 0.85

        xf = min(1400, len(head) // 3, len(hiss) // 4)
        combined = np.concatenate([
            head[:-xf],
            head[-xf:] * np.linspace(1.0, 0.0, xf) + hiss[:xf] * np.linspace(0.0, 1.0, xf),
            hiss[xf:],
        ])

        tmp = os.path.join(TMP_DIR, f"fuse_{seed}.wav")
        save_wav_mono(tmp, sr, combined)
        af = [
            f"asetrate=44100*{pitch_mult:.3f}",
            "aresample=44100",
            "highpass=f=85",
            "equalizer=f=260:width_type=o:width=1.2:g=3.0",
            "equalizer=f=3200:width_type=o:width=1.2:g=-3.0",
            "equalizer=f=6600:width_type=o:width=1.4:g=2.5",
            "acompressor=threshold=-15dB:ratio=4:attack=2:release=45:makeup=2",
            "alimiter=limit=0.95",
        ]
        if echo:
            af.append("aecho=0.85:0.75:32:0.15")
        run(["ffmpeg", "-y", "-i", tmp, "-af", ",".join(af), "-ar", "44100", "-ac", "1", out_path])

    # Clean final 3 pro samples
    v1 = os.path.join(OUT_DIR, "iss_pro_1_sesli.wav")
    fuse_from_issiz(d_issiz, head_sec=0.25, tail_sec=0.72, pitch_mult=1.02, seed=101, out_path=v1)

    v2 = os.path.join(OUT_DIR, "iss_pro_2_huss_enerjili.wav")
    fuse_from_issiz(d_issiz_hi, head_sec=0.24, tail_sec=0.85, pitch_mult=1.10, seed=202, out_path=v2, echo=True)

    v3 = os.path.join(OUT_DIR, "iss_pro_3_ikili_yilan.wav")
    short_hit = os.path.join(TMP_DIR, "short_issiz.wav")
    fuse_from_issiz(d_issiz_hi, head_sec=0.22, tail_sec=0.14, pitch_mult=1.08, seed=303, out_path=short_hit)
    run([
        "ffmpeg", "-y", "-i", short_hit, "-i", v2,
        "-filter_complex",
        "[0:a]apad=pad_dur=0.055[a0];[a0][1:a]concat=n=2:v=0:a=1,alimiter=limit=0.95[out]",
        "-map", "[out]", "-ar", "44100", "-ac", "1", v3,
    ])

    for f in [v1, v2, v3]:
        dur = run([
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", f,
        ])
        print(f"READY: {os.path.basename(f)} ({float(dur):.2f}s)")


if __name__ == "__main__":
    main()
