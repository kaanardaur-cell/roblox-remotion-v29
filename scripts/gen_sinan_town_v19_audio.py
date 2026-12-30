import asyncio
import json
import math
import os
import shutil
import subprocess
import time
import wave
import numpy as np
import edge_tts

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
SCRATCH_CLIPS = r"C:\Users\kaana\.gemini\antigravity\brain\228b6b95-0828-4411-9c58-5054a960ad0e\scratch\sinan_clips"
AUDIO_OUT = os.path.join(ROOT, "public", "audio", "sinan_town_v19")
VIDEO_OLD = os.path.join(ROOT, "public", "video", "sinan_town_v19")
BGM_SRC = os.path.join(ROOT, "public", "audio", "search_history_v18", "bgm_master.wav")
os.makedirs(AUDIO_OUT, exist_ok=True)
if os.path.exists(VIDEO_OLD):
    shutil.rmtree(VIDEO_OLD, ignore_errors=True)

FPS = 60
SR = 48000
VOICE = "tr-TR-AhmetNeural"


def run(cmd):
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Command failed: {' '.join(cmd)}\n{res.stderr}")
    return res.stdout.strip()


def probe_duration(path):
    return float(
        run([
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", path,
        ])
    )


def load_wav_mono(path):
    with wave.open(path, "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        raw = w.readframes(w.getnframes())
    data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)
    assert sr == SR, f"Expected {SR}Hz, got {sr}Hz in {path}"
    return data


def save_wav_mono(path, sig, sr=SR):
    pcm = np.clip(sig * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def trim_and_compress_silences(sig, thresh=0.018, max_pause_s=0.06, pad_s=0.015):
    """
    Aggressively removes leading/trailing silence AND compresses any internal pause longer than
    `max_pause_s` down to crisp viral Shorts pacing — NEVER cuts actual words!
    """
    win = int(SR * 0.015)
    if len(sig) < win:
        return sig
    # Frame-wise short-time RMS envelope
    abs_sig = np.abs(sig)
    kernel = np.ones(win) / win
    env = np.convolve(abs_sig, kernel, mode="same")
    voiced = env > thresh

    idx = np.where(voiced)[0]
    if len(idx) == 0:
        return sig
    start = max(0, int(idx[0]) - int(pad_s * SR))
    end = min(len(sig), int(idx[-1]) + int(pad_s * SR))
    core = sig[start:end]
    vcore = voiced[start:end]

    # Compress internal unvoiced runs longer than max_pause_s
    max_pause = int(max_pause_s * SR)
    out_chunks = []
    i = 0
    n = len(core)
    while i < n:
        if vcore[i]:
            j = i
            while j < n and vcore[j]:
                j += 1
            out_chunks.append(core[i:j])
            i = j
        else:
            j = i
            while j < n and not vcore[j]:
                j += 1
            run_len = j - i
            if run_len > max_pause:
                # Keep short natural crossfaded breath
                half = max_pause // 2
                out_chunks.append(core[i : i + half])
                out_chunks.append(core[j - half : j])
            else:
                out_chunks.append(core[i:j])
            i = j
    return np.concatenate(out_chunks) if out_chunks else core


def extract_snappy_sinan_wav(src_name, out_base, start_s, dur_s, tempo=1.10, max_pause_s=0.07):
    src_path = os.path.join(SCRATCH_CLIPS, src_name)
    raw_wav = os.path.join(AUDIO_OUT, f"{out_base}_tmp.wav")
    out_wav = os.path.join(AUDIO_OUT, f"{out_base}.wav")
    run([
        "ffmpeg", "-y", "-ss", f"{start_s:.3f}", "-t", f"{dur_s:.3f}", "-i", src_path,
        "-vn", "-ar", str(SR), "-ac", "1",
        "-af", f"highpass=f=85,atempo={tempo:.2f},dynaudnorm=f=150:g=13:p=0.92,volume=1.22",
        raw_wav,
    ])
    sig = load_wav_mono(raw_wav)
    sig = trim_and_compress_silences(sig, thresh=0.022, max_pause_s=max_pause_s, pad_s=0.015)
    # 10ms fade edges to avoid clicks
    f_n = min(int(SR * 0.01), len(sig) // 4)
    if f_n > 2:
        sig[:f_n] *= np.linspace(0, 1, f_n)
        sig[-f_n:] *= np.linspace(1, 0, f_n)
    save_wav_mono(out_wav, sig)
    if os.path.exists(raw_wav):
        os.remove(raw_wav)
    return out_wav, len(sig) / SR


async def synth_snappy_tts(line_id, text, rate="+38%", pitch="+5Hz", tempo=1.10):
    mp3_path = os.path.join(AUDIO_OUT, f"{line_id}_raw.mp3")
    tmp_wav = os.path.join(AUDIO_OUT, f"{line_id}_tmp.wav")
    wav_path = os.path.join(AUDIO_OUT, f"{line_id}.wav")
    last_err = None
    for attempt in range(8):
        try:
            comm = edge_tts.Communicate(text=text, voice=VOICE, rate=rate, pitch=pitch)
            await comm.save(mp3_path)
            break
        except Exception as exc:
            last_err = exc
            time.sleep(1.2 + attempt * 0.6)
    else:
        raise RuntimeError(f"TTS failed for {line_id}: {last_err}")

    run([
        "ffmpeg", "-y", "-i", mp3_path,
        "-ar", str(SR), "-ac", "1",
        "-af", f"atempo={tempo:.2f},dynaudnorm=f=150:g=11:p=0.92",
        tmp_wav,
    ])
    sig = load_wav_mono(tmp_wav)
    sig = trim_and_compress_silences(sig, thresh=0.016, max_pause_s=0.045, pad_s=0.012)
    f_n = min(int(SR * 0.008), len(sig) // 4)
    if f_n > 2:
        sig[:f_n] *= np.linspace(0, 1, f_n)
        sig[-f_n:] *= np.linspace(1, 0, f_n)
    save_wav_mono(wav_path, sig)
    for p in (mp3_path, tmp_wav):
        if os.path.exists(p):
            os.remove(p)
    return wav_path, len(sig) / SR


def synth_whoosh_sfx(out_path):
    dur = 0.24
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    rng = np.random.default_rng(42)
    n = np.convolve(rng.normal(0, 1, len(t)), np.ones(16) / 16.0, mode="same")
    env = np.sin(np.pi * t / dur) ** 1.5
    sweep = np.sin(2 * np.pi * (200 + 560 * (t / dur)) * t) * 0.25
    sig = (n * 0.7 + sweep) * env
    sig = sig / (np.max(np.abs(sig)) + 1e-6) * 0.36
    save_wav_mono(out_path, sig)


def synth_pop_sfx(out_path):
    dur = 0.22
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 260 + 680 * np.exp(-t * 28.0)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sig = np.sin(phase) * np.exp(-t * 18.0) * 0.56
    save_wav_mono(out_path, sig)


def synth_block_buzz_sfx(out_path):
    dur = 0.26
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = (np.sin(2 * np.pi * 190 * t) + 0.5 * np.sin(2 * np.pi * 145 * t)) * np.exp(-t * 11.0)
    sig = sig / (np.max(np.abs(sig)) + 1e-6) * 0.42
    save_wav_mono(out_path, sig)


async def main():
    print("1) Extracting snappy, zero-dead-air REAL Sinan Engin voice lines (for 100% 3D adaptations!)...")
    sinan_specs = [
        ("sinan_moralim", "bad_mood.mp4", 0.00, 2.35, 1.12, 0.05, "Moralim çok bozuk, konuşmak istemiyorum."),
        ("sinan_engellendin", "engellendin.mp4", 4.95, 2.30, 1.12, 0.05, "Hemen engellendin koçum!"),
        ("sinan_yaziklar", "cildiriyor.mp4", 37.05, 3.65, 1.12, 0.05, "Ya yazıklar olsun ya! Harbiden sana yazıklar olsun ya!"),
        ("sinan_yorumyok", "yorum_yok.mp4", 1.50, 4.10, 1.14, 0.07, "Yorum yok... Konuşursam çok ağır konuşurum."),
        ("sinan_kimulan", "sergen_alaka.mp4", 21.15, 1.75, 1.12, 0.05, "Kim ulan bu?!"),
        ("sinan_uyuz", "bad_mood.mp4", 8.65, 2.05, 1.12, 0.05, "Evet... sana uyuz oluyorum."),
    ]
    sinan_info = {}
    for sid, src, ss, dur, tempo, maxp, cap in sinan_specs:
        wav, real_d = extract_snappy_sinan_wav(src, sid, ss, dur, tempo, maxp)
        sinan_info[sid] = {"wav": wav, "dur": real_d, "caption": cap}
        print(f"   {sid:18s}: {real_d:.2f}s")

    TIMELINE_SPEC = [
        ("sinan_moralim", "sinan_3d", None),
        ("vo_01", "narrator", "Bu kasabada herkes Sinan Engin! Ben hariç."),
        ("vo_02", "narrator", "Sabah sadece günaydın dedim, adam telefonunu çıkardı!"),
        ("sinan_engellendin", "sinan_3d", None),
        ("vo_03", "narrator", "Sokakta engellendim! Kaçıp kafeye girdim, garson da Sinan Engin çıktı. Bir kahve istedim, çıldırdı!"),
        ("sinan_yaziklar", "sinan_3d", None),
        ("vo_04", "narrator", "Kafeden kaçıp karlı meydana çıktım, Belediye Başkanına şikayet ettim. Bana baktı ve..."),
        ("sinan_yorumyok", "sinan_3d", None),
        ("vo_05", "narrator", "Dayanamadım, bu kasaba niye böyle diye bağırdım! Bütün Sinan Enginler bana döndü!"),
        ("sinan_kimulan", "sinan_3d", None),
        ("sinan_uyuz", "sinan_3d", None),
        ("vo_06", "narrator", "Sonunda ben de dayanamadım, Sinan Engin oldum! Sen olsan ilk kimi engellerdin, yoruma yaz!"),
    ]

    print("2) Generating ultra-snappy, zero-pause Turkish narrator VO...")
    segments = []
    cursor_s = 0.0
    for seg_id, kind, text in TIMELINE_SPEC:
        if kind == "narrator":
            wav_path, dur = await synth_snappy_tts(seg_id, text)
            caption = text
        else:
            wav_path = sinan_info[seg_id]["wav"]
            dur = sinan_info[seg_id]["dur"]
            caption = sinan_info[seg_id]["caption"]

        # ZERO dead air between lines (continuous viral TikTok/Shorts flow!)
        start_s = cursor_s
        end_s = start_s + dur
        segments.append({
            "id": seg_id,
            "kind": kind,
            "text": caption,
            "wav": wav_path,
            "startSec": round(start_s, 4),
            "endSec": round(end_s, 4),
            "startFrame": int(round(start_s * FPS)),
            "endFrame": int(round(end_s * FPS)),
        })
        cursor_s = end_s  # Exact zero-gap back-to-back cut!

    total_sec = cursor_s + 0.18
    total_frames = int(math.ceil(total_sec * FPS))
    total_samples = int(math.ceil(total_sec * SR))
    print(f"3) Mastering ZERO-GAP continuous audio ({total_sec:.2f}s / {total_frames} frames)...")

    master = np.zeros(total_samples, dtype=np.float32)
    duck_mask = np.ones(total_samples, dtype=np.float32)

    for seg in segments:
        sig = load_wav_mono(seg["wav"])
        idx0 = int(round(seg["startSec"] * SR))
        idx1 = min(total_samples, idx0 + len(sig))
        n = idx1 - idx0
        if n > 0:
            master[idx0:idx1] += sig[:n]
            if seg["kind"] == "sinan_3d":
                duck_mask[idx0:idx1] = 0.24

    pk = np.max(np.abs(master))
    if pk > 0.94:
        master = master / pk * 0.94
    save_wav_mono(os.path.join(AUDIO_OUT, "vo_master.wav"), master)

    # Exact per-frame RMS for crisp 60 FPS 3D lip-sync!
    spf = SR / FPS
    rms_vals = []
    for f in range(total_frames):
        s = int(f * spf)
        e = min(len(master), int((f + 1) * spf))
        chunk = master[s:e]
        r = float(np.sqrt(np.mean(chunk ** 2))) if len(chunk) > 0 else 0.0
        rms_vals.append(r)
    mx = max(rms_vals) if rms_vals else 1.0
    if mx < 1e-5:
        mx = 1.0
    rms_norm = [round(min(1.0, (v / mx) * 1.55), 3) for v in rms_vals]
    with open(os.path.join(AUDIO_OUT, "vo_rms.json"), "w", encoding="utf-8") as fh:
        json.dump(rms_norm, fh)

    # Continuous classic BGM bed (never drops out, gently ducks during real Sinan Engin lines)
    bgm_raw = load_wav_mono(BGM_SRC)
    reps = int(math.ceil(total_samples / len(bgm_raw))) + 1
    bgm_loop = np.tile(bgm_raw, reps)[:total_samples]
    win = int(SR * 0.08)
    smooth_duck = np.convolve(duck_mask, np.ones(win) / win, mode="same")
    bgm_bed = bgm_loop * smooth_duck * 0.34
    fade_n = int(SR * 0.18)
    bgm_bed[-fade_n:] *= np.linspace(1.0, 0.0, fade_n)
    save_wav_mono(os.path.join(AUDIO_OUT, "bgm_master.wav"), bgm_bed)

    synth_whoosh_sfx(os.path.join(AUDIO_OUT, "sfx_whoosh.wav"))
    synth_pop_sfx(os.path.join(AUDIO_OUT, "sfx_pop.wav"))
    synth_block_buzz_sfx(os.path.join(AUDIO_OUT, "sfx_block.wav"))

    manifest = {
        "fps": FPS,
        "totalSec": round(total_sec, 3),
        "totalFrames": total_frames,
        "segments": [{k: v for k, v in seg.items() if k != "wav"} for seg in segments],
    }
    with open(os.path.join(AUDIO_OUT, "manifest.json"), "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, indent=2, ensure_ascii=False)

    print("DONE! Ultra-fast ZERO-GAP manifest:")
    for seg in manifest["segments"]:
        print(f"  [{seg['startFrame']:4d}-{seg['endFrame']:4d}] ({seg['kind']:8s}) {seg['id']:18s}: {seg['text']}")


if __name__ == "__main__":
    asyncio.run(main())
