import os
import subprocess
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


def make_snake_hiss_layer(sr: int, dur_sec: float, seed: int, brightness: float = 1.0) -> np.ndarray:
    """High-definition organic snake-like sibilant hiss ('ssssss') with dual formant resonance & subtle breath flutter."""
    rng = np.random.default_rng(seed)
    n = int(sr * dur_sec)
    t = np.linspace(0.0, dur_sec, n, endpoint=False)
    white = rng.standard_normal(n).astype(np.float32)

    # Dual resonant sibilant bands (human/snake 's' sits at ~4.8kHz and ~7.6kHz)
    sos_mid = butter(4, [3600 * brightness, 6400 * brightness], btype="bandpass", fs=sr, output="sos")
    sos_hi = butter(4, [6200 * brightness, 10200 * brightness], btype="bandpass", fs=sr, output="sos")
    sos_air = butter(2, [2200, 3800], btype="bandpass", fs=sr, output="sos")

    hiss = (
        0.58 * sosfilt(sos_mid, white)
        + 0.42 * sosfilt(sos_hi, white)
        + 0.14 * sosfilt(sos_air, white)
    ).astype(np.float32)

    # Subtle snake-tongue / breath shimmer modulation + smooth natural envelope
    flutter = 1.0 + 0.14 * np.sin(2 * np.pi * 11.5 * t) + 0.08 * np.sin(2 * np.pi * 23.0 * t)
    env = np.ones(n, dtype=np.float32)
    att = max(1, int(sr * 0.04))
    rel = max(1, int(sr * 0.34))
    env[:att] = np.linspace(0.0, 1.0, att)
    env[-rel:] = np.linspace(1.0, 0.0, rel) ** 1.45

    out = hiss * flutter * env
    out /= (np.max(np.abs(out)) + 1e-8)
    return out


def granular_stretch_sibilant(s_part: np.ndarray, target_len: int, seed: int) -> np.ndarray:
    """Smooth random-phase overlap-add stretch of the real TTS 's' tail so it never sounds metallic/looped."""
    rng = np.random.default_rng(seed)
    src_len = len(s_part)
    grain_len = min(max(512, int(src_len * 0.42)), src_len)
    win = np.hanning(grain_len).astype(np.float32)
    out = np.zeros(target_len + grain_len, dtype=np.float32)
    weight = np.zeros(target_len + grain_len, dtype=np.float32)
    step = max(128, grain_len // 4)

    max_start = max(1, src_len - grain_len)
    pos = 0
    while pos < target_len:
        start = int(rng.integers(0, max_start))
        grain = s_part[start:start + grain_len]
        out[pos:pos + grain_len] += grain * win
        weight[pos:pos + grain_len] += win
        pos += step

    out = out[:target_len] / np.maximum(weight[:target_len], 1e-4)
    out /= (np.max(np.abs(out)) + 1e-8)
    return out


def build_variant(
    sr: int,
    base_audio: np.ndarray,
    tail_dur_sec: float,
    snake_mix: float,
    brightness: float,
    seed: int,
    out_path: str,
    post_af: str = "",
):
    n = len(base_audio)
    # Split right where the vocal "ı" transitions into "s"
    split = int(n * 0.46)
    head = base_audio[:split].copy()
    s_src = base_audio[int(n * 0.40):].copy()

    # Slight extra presence on the crisp vocal "ı" onset
    head /= (np.max(np.abs(head)) + 1e-8)
    target_tail_len = int(sr * tail_dur_sec)

    vocal_s = granular_stretch_sibilant(s_src, target_tail_len, seed=seed)
    snake_s = make_snake_hiss_layer(sr, tail_dur_sec, seed=seed + 17, brightness=brightness)

    # Smooth tail envelope: strong sustain then tapered hiss fade-out
    t_env = np.ones(target_tail_len, dtype=np.float32)
    rel = int(target_tail_len * 0.36)
    t_env[-rel:] = np.linspace(1.0, 0.0, rel) ** 1.4
    tail = ((1.0 - snake_mix) * vocal_s + snake_mix * snake_s) * t_env * 0.88

    # Crossfade vocal "ı" head seamlessly into long "ssssssss" tail
    xf = min(420, len(head) // 3, len(tail) // 4)
    fade_out = np.linspace(1.0, 0.0, xf, dtype=np.float32)
    fade_in = np.linspace(0.0, 1.0, xf, dtype=np.float32)
    combined = np.concatenate([
        head[:-xf],
        head[-xf:] * fade_out + tail[:xf] * fade_in,
        tail[xf:],
    ])

    tmp = os.path.join(TMP_DIR, os.path.basename(out_path))
    save_wav_mono(tmp, sr, combined)

    af = [
        "highpass=f=95",
        "equalizer=f=260:width_type=o:width=1.2:g=2.5",
        "equalizer=f=5400:width_type=o:width=1.4:g=2.0",
        "acompressor=threshold=-16dB:ratio=3:attack=3:release=50",
        "dynaudnorm=p=0.90",
    ]
    if post_af:
        af.append(post_af)
    run(["ffmpeg", "-y", "-i", tmp, "-af", ",".join(af), "-ar", "44100", "-ac", "1", out_path])


def main():
    base_wav = os.path.join(TMP_DIR, "tr_is_slow.wav")
    if not os.path.exists(base_wav):
        raise FileNotFoundError(f"Missing base Turkish 'ıs' wav: {base_wav}")
    sr, base_audio = load_wav_mono(base_wav)

    v1 = os.path.join(OUT_DIR, "iss_snake_1_dogal.wav")
    build_variant(
        sr, base_audio,
        tail_dur_sec=0.92,
        snake_mix=0.35,
        brightness=1.0,
        seed=101,
        out_path=v1,
    )

    v2 = os.path.join(OUT_DIR, "iss_snake_2_yilan_keskin.wav")
    build_variant(
        sr, base_audio,
        tail_dur_sec=1.12,
        snake_mix=0.62,
        brightness=1.08,
        seed=202,
        out_path=v2,
    )

    v3 = os.path.join(OUT_DIR, "iss_snake_3_uzun_agresif.wav")
    build_variant(
        sr, base_audio,
        tail_dur_sec=1.35,
        snake_mix=0.70,
        brightness=0.96,
        seed=303,
        out_path=v3,
        post_af="asetrate=44100*0.93,aresample=44100,aecho=0.8:0.75:38:0.18",
    )

    for f in [v1, v2, v3]:
        dur = run([
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", f,
        ])
        print(f"READY: {os.path.basename(f)} ({float(dur):.2f}s)")


if __name__ == "__main__":
    main()
