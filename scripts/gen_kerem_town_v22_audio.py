import asyncio
import json
import math
import os
import subprocess
import time
import wave
import numpy as np
import edge_tts

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
REF_DIR = r"C:\Users\kaana\.gemini\antigravity\brain\228b6b95-0828-4411-9c58-5054a960ad0e\scratch\ref_kerem"
OUT_DIR = os.path.join(ROOT, "public", "audio", "kerem_town_v22")
BGM_CANDIDATES = [
    os.path.join(ROOT, "public", "audio", "sinan_town_v19", "bgm_master.wav"),
    os.path.join(ROOT, "public", "audio", "search_history_v18", "bgm_master.wav"),
    os.path.join(ROOT, "public", "audio", "pazarlik", "bgm_pizzicato.wav"),
]
os.makedirs(OUT_DIR, exist_ok=True)

FPS = 60
SR = 48000
VOICE = "tr-TR-AhmetNeural"


def run(cmd):
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Command failed: {' '.join(cmd)}\n{res.stderr}")
    return res.stdout.strip()


def load_wav_mono(path):
    with wave.open(path, "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        raw = w.readframes(w.getnframes())
    data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)
    if sr != SR:
        tmp = os.path.join(OUT_DIR, "_resamp_tmp.wav")
        run(["ffmpeg", "-y", "-i", path, "-ar", str(SR), "-ac", "1", tmp])
        data = load_wav_mono(tmp)
        os.remove(tmp)
    return data


def save_wav_mono(path, sig, sr=SR):
    pcm = np.clip(sig * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def trim_and_compress_silences(sig, thresh=0.015, max_pause_s=0.055, pad_s=0.012):
    win = int(SR * 0.015)
    if len(sig) < win:
        return sig
    env = np.convolve(np.abs(sig), np.ones(win) / win, mode="same")
    voiced = env > thresh
    idx = np.where(voiced)[0]
    if len(idx) == 0:
        return sig
    start = max(0, int(idx[0]) - int(pad_s * SR))
    end = min(len(sig), int(idx[-1]) + int(pad_s * SR))
    core = sig[start:end]
    vcore = voiced[start:end]

    max_pause = int(max_pause_s * SR)
    chunks = []
    i = 0
    n = len(core)
    while i < n:
        if vcore[i]:
            j = i
            while j < n and vcore[j]:
                j += 1
            chunks.append(core[i:j])
            i = j
        else:
            j = i
            while j < n and not vcore[j]:
                j += 1
            if j - i > max_pause:
                h = max_pause // 2
                chunks.append(core[i : i + h])
                chunks.append(core[j - h : j])
            else:
                chunks.append(core[i:j])
            i = j
    return np.concatenate(chunks) if chunks else core


def fade_edges(sig, ms=10):
    fn = min(int(SR * (ms / 1000.0)), len(sig) // 4)
    if fn > 2:
        sig = sig.copy()
        sig[:fn] *= np.linspace(0, 1, fn)
        sig[-fn:] *= np.linspace(1, 0, fn)
    return sig


def prep_real_clip(src_wav, dst_name, tempo=1.05, trim_sil=False):
    out_wav = os.path.join(OUT_DIR, f"{dst_name}.wav")
    af = f"highpass=f=80,atempo={tempo:.3f},dynaudnorm=f=160:g=11:p=0.92"
    run(["ffmpeg", "-y", "-i", src_wav, "-ar", str(SR), "-ac", "1", "-af", af, out_wav])
    sig = load_wav_mono(out_wav)
    if trim_sil:
        sig = trim_and_compress_silences(sig, thresh=0.014, max_pause_s=0.14, pad_s=0.03)
    sig = fade_edges(sig, 12)
    pk = float(np.max(np.abs(sig)))
    if pk > 0.01:
        sig = sig / pk * 0.90
    save_wav_mono(out_wav, sig)
    return out_wav, len(sig) / SR


async def synth_narrator(seg_id, text, rate="+28%", pitch="+5Hz", tempo=1.06):
    mp3_path = os.path.join(OUT_DIR, f"{seg_id}_raw.mp3")
    tmp_wav = os.path.join(OUT_DIR, f"{seg_id}_tmp.wav")
    wav_path = os.path.join(OUT_DIR, f"{seg_id}.wav")
    last_err = None
    for attempt in range(8):
        try:
            comm = edge_tts.Communicate(text=text, voice=VOICE, rate=rate, pitch=pitch)
            await comm.save(mp3_path)
            break
        except Exception as exc:
            last_err = exc
            time.sleep(1.0 + attempt * 0.6)
    else:
        raise RuntimeError(f"TTS failed for {seg_id}: {last_err}")

    run([
        "ffmpeg", "-y", "-i", mp3_path,
        "-ar", str(SR), "-ac", "1",
        "-af", f"atempo={tempo:.2f},dynaudnorm=f=150:g=11:p=0.92",
        tmp_wav,
    ])
    sig = trim_and_compress_silences(load_wav_mono(tmp_wav), thresh=0.015, max_pause_s=0.055, pad_s=0.012)
    sig = fade_edges(sig, 8)
    pk = float(np.max(np.abs(sig)))
    if pk > 0.01:
        sig = sig / pk * 0.92
    save_wav_mono(wav_path, sig)
    for p in (mp3_path, tmp_wav):
        if os.path.exists(p):
            os.remove(p)
    return wav_path, len(sig) / SR


def synth_sfx():
    # 1. Cartoon referee whistle
    dur = 0.42
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    mod = 1.0 + 0.04 * np.sin(2 * np.pi * 38 * t)
    wh = np.sin(2 * np.pi * 2780 * mod * t) * 0.55 + np.sin(2 * np.pi * 2960 * t) * 0.3
    env = np.minimum(1.0, t / 0.02) * np.minimum(1.0, (dur - t) / 0.05)
    save_wav_mono(os.path.join(OUT_DIR, "sfx_whistle.wav"), wh * env * 0.48)

    # 2. Heavy comic faceplant thud + bonk
    dur = 0.36
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 175 * np.exp(-t * 14.0) + 42
    thud = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 10.5)
    rng = np.random.default_rng(42)
    snap = rng.normal(0, 1, len(t)) * np.exp(-t * 36.0) * 0.35
    save_wav_mono(os.path.join(OUT_DIR, "sfx_thud.wav"), np.clip((thud + snap) * 0.85, -1, 1))

    # 3. Magic whoosh / jersey transformation boom
    dur = 0.48
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    n = np.convolve(rng.normal(0, 1, len(t)), np.ones(18) / 18.0, mode="same")
    sweep = np.sin(2 * np.pi * (220 + 740 * (t / dur) ** 1.4) * t) * 0.4
    whoosh = (n * 0.7 + sweep) * np.sin(np.pi * t / dur) ** 1.2
    save_wav_mono(os.path.join(OUT_DIR, "sfx_whoosh.wav"), np.clip(whoosh * 0.72, -1, 1))

    # 4. Heavy anime punch impact!
    dur = 0.32
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    p_freq = 280 * np.exp(-t * 22.0) + 48
    punch = np.sin(2 * np.pi * np.cumsum(p_freq) / SR) * np.exp(-t * 11.0)
    crack = rng.normal(0, 1, len(t)) * np.exp(-t * 42.0) * 0.65
    save_wav_mono(os.path.join(OUT_DIR, "sfx_punch.wav"), np.clip((punch + crack) * 0.92, -1, 1))

    # 5. Camera flash pop
    dur = 0.16
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    fl = (rng.normal(0, 1, len(t)) * np.exp(-t * 55.0) * 0.55 + np.sin(2 * np.pi * 1650 * t) * np.exp(-t * 28.0) * 0.35)
    save_wav_mono(os.path.join(OUT_DIR, "sfx_flash.wav"), np.clip(fl * 0.7, -1, 1))

    # 6. Crowd stadium roar burst
    dur = 2.6
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    crowd = np.convolve(rng.normal(0, 1, len(t)), np.ones(14) / 14.0, mode="same")
    env = np.minimum(1.0, t / 0.18) * np.minimum(1.0, (dur - t) / 0.45)
    save_wav_mono(os.path.join(OUT_DIR, "sfx_crowd.wav"), np.clip(crowd * env * 0.42, -1, 1))


async def main():
    print("Building Kerem Aktürkoğlu Town V22 Audio Master...")
    segments = []
    cursor_s = 0.0

    # 1) REAL CLIP 1: "Bir şey söyleyim mi? Sen gol atmayı bilmiyorsun! Bilmiyor muyum? Sen biliyor musun? Öğret bana!"
    vid1_wav, vid1_dur = prep_real_clip(os.path.join(REF_DIR, "vid1.wav"), "s01_vid1_real", tempo=1.08, trim_sil=True)
    # Split caption timings neatly inside vid1_dur (first half = roast, second half = Kerem's response!)
    split_s = round(vid1_dur * 0.46, 4)
    segments.append({
        "id": "s01a_roast",
        "kind": "real_vid1",
        "text": "Bi şey söyleyim mi? Sen gol atmayı bilmiyorsun!",
        "wav": vid1_wav,
        "isWavOwner": True,
        "startSec": round(cursor_s, 4),
        "endSec": round(cursor_s + split_s, 4),
        "startFrame": int(round(cursor_s * FPS)),
        "endFrame": int(round((cursor_s + split_s) * FPS)),
    })
    segments.append({
        "id": "s01b_ogret",
        "kind": "real_vid1",
        "text": "Bilmiyor muyum? Sen biliyor musun? Öğret bana!",
        "wav": None,
        "isWavOwner": False,
        "startSec": round(cursor_s + split_s, 4),
        "endSec": round(cursor_s + vid1_dur, 4),
        "startFrame": int(round((cursor_s + split_s) * FPS)),
        "endFrame": int(round((cursor_s + vid1_dur) * FPS)),
    })
    cursor_s += vid1_dur + 0.05

    # 2-5) Fast Viral Turkish Narrator Lines
    narrator_blocks_1 = [
        ("s02_intro", "Bu kasabada herkes Kerem Aktürkoğlu!"),
        ("s03_trash_miss", "Çöpü hemen yanındaki çöp kutusuna atmaya çalışıyor... ama dibinden dışarı atıp yere kapaklanıyor!"),
        ("s04_cafe_wand", "Kafede şekeri çaya bile tutturamıyor... sonra hemen Harry Potter sevinci yapıp hakeme bakıyor!"),
        ("s05_transfer", "Ta ki bir gün Galatasaray formasını çıkarıp... bir anda Fenerbahçe'ye geçene kadar!"),
    ]
    for seg_id, text in narrator_blocks_1:
        wpath, dur = await synth_narrator(seg_id, text)
        start_s = cursor_s
        end_s = start_s + dur
        segments.append({
            "id": seg_id,
            "kind": "narrator",
            "text": text,
            "wav": wpath,
            "isWavOwner": True,
            "startSec": round(start_s, 4),
            "endSec": round(end_s, 4),
            "startFrame": int(round(start_s * FPS)),
            "endFrame": int(round(end_s * FPS)),
        })
        cursor_s = end_s + 0.05

    # 6) REAL CLIP 2: "Türkiye'nin en büyük kulübüne, en şerefli kulübüne geldiğim için çok mutluyum!"
    vid2_wav, vid2_dur = prep_real_clip(os.path.join(REF_DIR, "vid2.wav"), "s06_vid2_real", tempo=1.02, trim_sil=True)
    start_s = cursor_s
    end_s = start_s + vid2_dur
    segments.append({
        "id": "s06_vid2_press",
        "kind": "real_vid2",
        "text": "Türkiye'nin en büyük, en şerefli kulübüne geldiğim için çok mutluyum!",
        "wav": vid2_wav,
        "isWavOwner": True,
        "startSec": round(start_s, 4),
        "endSec": round(end_s, 4),
        "startFrame": int(round(start_s * FPS)),
        "endFrame": int(round(end_s * FPS)),
    })
    cursor_s = end_s + 0.06

    # 7-8) Climax: US as Fenerbahçe Fan Attacking Kerem!
    narrator_blocks_2 = [
        ("s07_fb_snap", "Ben de Fenerli taraftar olarak bunu duyunca dayanamadım... 'Ulan sen dün GS'li değil miydin?!' deyip üstüne yürüdüm!"),
        ("s08_attack_cta", "Bütün Kadıköy taraftarıyla beraber Kerem'in üstüne çullandık! GS'liysen yorum at, Fenerliysen abone ol!"),
    ]
    for seg_id, text in narrator_blocks_2:
        wpath, dur = await synth_narrator(seg_id, text)
        start_s = cursor_s
        end_s = start_s + dur
        segments.append({
            "id": seg_id,
            "kind": "narrator",
            "text": text,
            "wav": wpath,
            "isWavOwner": True,
            "startSec": round(start_s, 4),
            "endSec": round(end_s, 4),
            "startFrame": int(round(start_s * FPS)),
            "endFrame": int(round(end_s * FPS)),
        })
        cursor_s = end_s + 0.05

    total_sec = cursor_s + 0.45
    total_frames = int(math.ceil(total_sec * FPS))
    total_samples = int(math.ceil(total_sec * SR))
    print(f"Total duration: {total_sec:.2f}s / {total_frames} frames @ {FPS} FPS")

    vo_master = np.zeros(total_samples, dtype=np.float32)
    duck_mask = np.ones(total_samples, dtype=np.float32)
    for seg in segments:
        if not seg["isWavOwner"] or not seg["wav"]:
            continue
        sig = load_wav_mono(seg["wav"])
        i0 = int(round(seg["startSec"] * SR))
        i1 = min(total_samples, i0 + len(sig))
        if i1 > i0:
            vo_master[i0:i1] += sig[: i1 - i0]
            if seg["kind"] in ("real_vid1", "real_vid2"):
                # Duck BGM lower during real YouTube voice clips so Kerem's real voice is crystal clear!
                duck_mask[i0:i1] = 0.28

    pk = float(np.max(np.abs(vo_master)))
    if pk > 0.94:
        vo_master = vo_master / pk * 0.94
    save_wav_mono(os.path.join(OUT_DIR, "vo_master.wav"), vo_master)

    # Smooth BGM ducking envelope
    k_win = int(SR * 0.15)
    duck_smooth = np.convolve(duck_mask, np.ones(k_win) / k_win, mode="same")

    bgm_src = next((p for p in BGM_CANDIDATES if os.path.exists(p)), None)
    if bgm_src:
        bgm_raw = load_wav_mono(bgm_src)
        reps = int(math.ceil(total_samples / len(bgm_raw))) + 1
        bgm_loop = np.tile(bgm_raw, reps)[:total_samples] * 0.34 * duck_smooth
    else:
        bgm_loop = np.zeros(total_samples, dtype=np.float32)
    fade_n = int(SR * 0.4)
    bgm_loop[-fade_n:] *= np.linspace(1.0, 0.0, fade_n)
    save_wav_mono(os.path.join(OUT_DIR, "bgm_master.wav"), bgm_loop)

    # Per-frame RMS for crisp lip-sync
    spf = SR / FPS
    rms_vals = []
    for f in range(total_frames):
        s = int(f * spf)
        e = min(len(vo_master), int((f + 1) * spf))
        chunk = vo_master[s:e]
        r = float(np.sqrt(np.mean(chunk ** 2))) if len(chunk) > 0 else 0.0
        rms_vals.append(r)
    mx = max(rms_vals) if rms_vals else 1.0
    if mx < 1e-5:
        mx = 1.0
    rms_norm = [round(min(1.0, (v / mx) * 1.48), 3) for v in rms_vals]
    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as fh:
        json.dump(rms_norm, fh)

    synth_sfx()

    manifest = {
        "fps": FPS,
        "totalSec": round(total_sec, 3),
        "totalFrames": total_frames,
        "segments": [
            {k: v for k, v in seg.items() if k not in ("wav", "isWavOwner")}
            for seg in segments
        ],
    }
    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, indent=2, ensure_ascii=False)

    print("DONE! Kerem Town V22 Manifest:")
    for seg in manifest["segments"]:
        print(f"  [{seg['startFrame']:4d}-{seg['endFrame']:4d}] ({seg['kind']:9s}) {seg['id']:15s}: {seg['text']}")


if __name__ == "__main__":
    asyncio.run(main())
