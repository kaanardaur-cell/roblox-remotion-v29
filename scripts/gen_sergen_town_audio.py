import asyncio
import json
import math
import os
import subprocess
import wave
import numpy as np
import edge_tts

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "sergen_town")
os.makedirs(OUT_DIR, exist_ok=True)

FPS = 60
VOICE = "tr-TR-AhmetNeural"

VOICE_PARAMS = {
    "narrator": {"rate": "+34%", "pitch": "+6Hz"},
    "sergen": {"rate": "+18%", "pitch": "-8Hz"},
}

LINES = [
    ("vo_01", "Bu kasabada herkes Sergen Yalçın, bütün mahalle frikik çekiyor. Ben hariç.", "narrator", "narrator"),
    ("vo_02", "Mahalleli doksana takmaya çalışırken, ben sakin sakin topun başına geçtim.", "narrator", "narrator"),
    ("vo_03", "Tam vuracaktım ki yan taraftaki Sergen bağırdı:", "narrator", "narrator"),
    ("vo_04", "Aldırmadım. Sol ayağımla doksana öyle bir astım ki baraj dondu kaldı.", "narrator", "narrator"),
    ("vo_05", "İyi şut ama sen bir de benim Denizli'ye attığım frikik golünü gör! Top kadrajdan çıkıp geri giriyor!", "sergen", "sergen"),
    ("vo_06", "Artık dayanamadım. Gözlüğü düzelttim, Denizli deplasmanına çıktım!", "narrator", "narrator"),
    ("vo_07", "Kadrajdan çıkarıp doksana çaktım! Bütün Sergenler ayakta alkışladı.", "narrator", "narrator"),
]


def run(cmd):
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Command failed: {' '.join(cmd)}\n{res.stderr}")
    return res.stdout.strip()


def probe_duration(path):
    out = run([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ])
    return float(out)


def compute_rms_per_frame(wav_path):
    with wave.open(wav_path, "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        raw = w.readframes(w.getnframes())
    data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)
    spf = sr / FPS
    n_frames = max(1, int(math.ceil(len(data) / spf)))
    vals = []
    for i in range(n_frames):
        s = int(i * spf)
        e = min(len(data), int((i + 1) * spf))
        chunk = data[s:e]
        rms = float(np.sqrt(np.mean(chunk ** 2))) if len(chunk) > 0 else 0.0
        vals.append(rms)
    mx = max(vals) if vals else 1.0
    if mx < 1e-5:
        mx = 1.0
    return [round(min(1.0, (v / mx) * 1.15), 3) for v in vals]


def save_wav(path, sig, sr=48000):
    pcm = np.clip(sig * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def synthesize_kick_thump(out_path):
    """Punchy leather football kick thump (0.32s, -7 dB peak)"""
    sr = 48000
    dur = 0.32
    t = np.linspace(0, dur, int(sr * dur), endpoint=False)
    # Pitch drop 165 Hz -> 48 Hz
    freq = 48.0 + 117.0 * np.exp(-t * 36.0)
    phase = 2 * np.pi * np.cumsum(freq) / sr
    body = np.sin(phase) * np.exp(-t * 14.0)
    rng = np.random.default_rng(10)
    snap = rng.normal(0, 1, len(t)) * np.exp(-t * 65.0) * 0.45
    sig = body + snap
    sig = sig / (np.max(np.abs(sig)) + 1e-6) * 0.45
    save_wav(out_path, sig, sr)


def synthesize_ball_whoosh(out_path):
    """Fast spinning football whoosh (0.45s, -9 dB peak)"""
    sr = 48000
    dur = 0.45
    t = np.linspace(0, dur, int(sr * dur), endpoint=False)
    rng = np.random.default_rng(22)
    noise = rng.normal(0, 1, len(t))
    # Simple resonant sweep via modulation + smoothing
    env = np.sin(np.pi * t / dur) ** 1.4
    tone = np.sin(2 * np.pi * (240 + 360 * np.sin(np.pi * t / dur)) * t) * 0.22
    # Moving average to warm noise
    kernel = np.ones(18) / 18.0
    warm_noise = np.convolve(noise, kernel, mode="same")
    sig = (warm_noise * 0.8 + tone) * env
    sig = sig / (np.max(np.abs(sig)) + 1e-6) * 0.35
    save_wav(out_path, sig, sr)


def synthesize_goal_cheer(out_path):
    """Warm stadium crowd roar + net swish (1.40s, -10 dB peak)"""
    sr = 48000
    dur = 1.40
    t = np.linspace(0, dur, int(sr * dur), endpoint=False)
    rng = np.random.default_rng(77)
    noise = rng.normal(0, 1, len(t))
    kernel = np.ones(24) / 24.0
    crowd = np.convolve(noise, kernel, mode="same")
    # Stadium swell envelope
    att = int(0.10 * sr)
    rel = int(0.45 * sr)
    env = np.ones_like(t)
    env[:att] = np.linspace(0, 1, att)
    env[-rel:] = np.linspace(1, 0, rel)
    # Warm stadium chord undertone
    chord = (
        0.12 * np.sin(2 * np.pi * 196 * t)
        + 0.10 * np.sin(2 * np.pi * 246.94 * t)
        + 0.10 * np.sin(2 * np.pi * 293.66 * t)
    )
    sig = (crowd * 0.85 + chord) * env
    sig = sig / (np.max(np.abs(sig)) + 1e-6) * 0.32
    save_wav(out_path, sig, sr)


async def gen_tts_line(key, text, style):
    params = VOICE_PARAMS[style]
    mp3_path = os.path.join(OUT_DIR, f"{key}_raw.mp3")
    wav_path = os.path.join(OUT_DIR, f"{key}.wav")
    comm = edge_tts.Communicate(text, VOICE, rate=params["rate"], pitch=params["pitch"])
    await comm.save(mp3_path)

    af = (
        "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-42dB:"
        "stop_periods=-1:stop_duration=0.14:stop_threshold=-42dB,"
        "highpass=f=85,equalizer=f=220:width_type=o:width=1.2:g=2,"
        "equalizer=f=3200:width_type=o:width=1.4:g=1.5,"
        "acompressor=threshold=-18dB:ratio=3:attack=5:release=60,dynaudnorm,aresample=48000"
    )
    run(["ffmpeg", "-y", "-i", mp3_path, "-af", af, "-ac", "1", "-c:a", "pcm_s16le", wav_path])
    os.remove(mp3_path)
    return wav_path


async def main():
    synthesize_kick_thump(os.path.join(OUT_DIR, "sfx_kick_thump.wav"))
    synthesize_ball_whoosh(os.path.join(OUT_DIR, "sfx_ball_whoosh.wav"))
    synthesize_goal_cheer(os.path.join(OUT_DIR, "sfx_goal_cheer.wav"))

    rms_map = {}
    durations = {}

    yapma_path = os.path.join(OUT_DIR, "yapma_balta.wav")
    if not os.path.exists(yapma_path):
        raise FileNotFoundError(f"Missing {yapma_path}")
    durations["yapma_balta"] = probe_duration(yapma_path)
    rms_map["yapma_balta"] = compute_rms_per_frame(yapma_path)

    for key, text, style, speaker in LINES:
        wav_path = await gen_tts_line(key, text, style)
        durations[key] = probe_duration(wav_path)
        rms_map[key] = compute_rms_per_frame(wav_path)
        print(f"Generated {key}: {durations[key]:.3f}s -> {text}")

    # Build zero-drift 60fps timeline
    def sec_to_f(s):
        return int(round(s * FPS))

    def dur_f(key, pad_s=0.12):
        return sec_to_f(durations[key] + pad_s)

    cursor = 0
    # Scene 0: Real Denizli clip (2.30s = 138 frames)
    s0_start = cursor
    s0_end = s0_start + 138
    cursor = s0_end

    # Scene 1: Town Intro (vo_01)
    s1_start = cursor
    vo01_start = s1_start + 6
    vo01_dur = sec_to_f(durations["vo_01"])
    s1_end = vo01_start + vo01_dur + 12
    cursor = s1_end

    # Scene 2: Mascot steps up to ball (vo_02)
    s2_start = cursor
    vo02_start = s2_start + 6
    vo02_dur = sec_to_f(durations["vo_02"])
    s2_end = vo02_start + vo02_dur + 12
    cursor = s2_end

    # Scene 3: Sergen yells "Yapma balta!" (vo_03 + yapma_balta.wav)
    s3_start = cursor
    vo03_start = s3_start + 6
    vo03_dur = sec_to_f(durations["vo_03"])
    yapma_start = vo03_start + vo03_dur + 6
    yapma_dur = sec_to_f(durations["yapma_balta"])
    s3_end = yapma_start + yapma_dur + 14
    cursor = s3_end

    # Scene 4: Mascot scores top corner + HUSS #1 (vo_04 + huss1)
    s4_start = cursor
    vo04_start = s4_start + 6
    vo04_dur = sec_to_f(durations["vo_04"])
    huss1_start = vo04_start + vo04_dur + 6
    huss1_dur = 40
    s4_end = huss1_start + huss1_dur
    cursor = s4_end

    # Scene 5: Sergen Denizli reply + ball exits frame + crashes back in + HUSS #2
    s5_start = cursor
    vo05_start = s5_start + 6
    vo05_dur = sec_to_f(durations["vo_05"])
    sergen_kick_frame = vo05_start + vo05_dur + 4
    huss2_start = sergen_kick_frame + 36  # 0.60s ball off-screen -> rockets back in!
    huss2_dur = 44
    s5_end = huss2_start + huss2_dur
    cursor = s5_end

    # Scene 6: Mascot Denizli twist (record scratch silence 24f + vo_06 + vo_07)
    s6_start = cursor
    vo06_start = s6_start + 26
    vo06_dur = sec_to_f(durations["vo_06"])
    vo07_start = vo06_start + vo06_dur + 14
    vo07_dur = sec_to_f(durations["vo_07"])
    s6_end = vo07_start + vo07_dur + 16
    cursor = s6_end

    # Scene 7: Deadpan wink + final HUSS #3 + fade to black
    s7_start = cursor
    wink_frame = s7_start + 18
    huss3_start = s7_start + 50
    huss3_dur = 40
    s7_end = huss3_start + huss3_dur + 42  # 0.70s smooth fade to black
    total_frames = s7_end

    manifest = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_frames / FPS, 3),
        "durations": durations,
        "scenes": {
            "s0DenizliHook": {"start": s0_start, "end": s0_end},
            "s1TownIntro": {"start": s1_start, "end": s1_end},
            "s2MascotStepsUp": {"start": s2_start, "end": s2_end},
            "s3YapmaBalta": {"start": s3_start, "end": s3_end},
            "s4MascotGoal": {"start": s4_start, "end": s4_end},
            "s5SergenDenizli": {"start": s5_start, "end": s5_end},
            "s6MascotDenizli": {"start": s6_start, "end": s6_end},
            "s7WinkFinale": {"start": s7_start, "end": s7_end},
        },
        "events": {
            "huss1": {"start": huss1_start, "end": huss1_start + huss1_dur},
            "sergenKick": sergen_kick_frame,
            "huss2": {"start": huss2_start, "end": huss2_start + huss2_dur},
            "winkFrame": wink_frame,
            "huss3": {"start": huss3_start, "end": huss3_start + huss3_dur},
        },
        "vo": {
            "vo_01": {"start": vo01_start, "end": vo01_start + vo01_dur, "text": LINES[0][1], "speaker": "narrator"},
            "vo_02": {"start": vo02_start, "end": vo02_start + vo02_dur, "text": LINES[1][1], "speaker": "narrator"},
            "vo_03": {"start": vo03_start, "end": vo03_start + vo03_dur, "text": LINES[2][1], "speaker": "narrator"},
            "yapma_balta": {"start": yapma_start, "end": yapma_start + yapma_dur, "text": "Yapma balta, yapma! Sen onu yapamazsın!", "speaker": "sergen"},
            "vo_04": {"start": vo04_start, "end": vo04_start + vo04_dur, "text": LINES[3][1], "speaker": "narrator"},
            "vo_05": {"start": vo05_start, "end": vo05_start + vo05_dur, "text": LINES[4][1], "speaker": "sergen"},
            "vo_06": {"start": vo06_start, "end": vo06_start + vo06_dur, "text": LINES[5][1], "speaker": "narrator"},
            "vo_07": {"start": vo07_start, "end": vo07_start + vo07_dur, "text": LINES[6][1], "speaker": "narrator"},
        },
    }

    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f, ensure_ascii=False)
    with open(os.path.join(OUT_DIR, "vo_manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print(f"\nDONE! Total frames: {total_frames} ({total_frames / FPS:.2f}s)")


if __name__ == "__main__":
    asyncio.run(main())
