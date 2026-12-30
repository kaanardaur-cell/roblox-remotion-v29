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
OUT_DIR = os.path.join(ROOT, "public", "audio", "ayakkabi_sehri_tr")
BGM_SRC = os.path.join(ROOT, "public", "audio", "pazarlik", "bgm_pizzicato.wav")
BGM_FALLBACK = os.path.join(ROOT, "public", "audio", "search_history_v18", "bgm_master.wav")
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


def trim_and_compress_silences(sig, thresh=0.016, max_pause_s=0.06, pad_s=0.014):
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


async def synth_line(seg_id, text, rate="+30%", pitch="+5Hz", tempo=1.06):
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
            time.sleep(1.2 + attempt * 0.6)
    else:
        raise RuntimeError(f"TTS failed for {seg_id}: {last_err}")

    run([
        "ffmpeg", "-y", "-i", mp3_path,
        "-ar", str(SR), "-ac", "1",
        "-af", f"atempo={tempo:.2f},dynaudnorm=f=150:g=11:p=0.92",
        tmp_wav,
    ])
    sig = load_wav_mono(tmp_wav)
    sig = trim_and_compress_silences(sig, thresh=0.015, max_pause_s=0.055, pad_s=0.014)
    fn = min(int(SR * 0.008), len(sig) // 4)
    if fn > 2:
        sig[:fn] *= np.linspace(0, 1, fn)
        sig[-fn:] *= np.linspace(1, 0, fn)
    save_wav_mono(wav_path, sig)
    for p in (mp3_path, tmp_wav):
        if os.path.exists(p):
            os.remove(p)
    return wav_path, len(sig) / SR


def synth_sfx(out_dir):
    # Subtle pop/chime for house spawn & reveal
    dur = 0.28
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    pop = (np.sin(2 * np.pi * (440 + 480 * (t / dur)) * t) * 0.6 + np.sin(2 * np.pi * 880 * t) * 0.3) * np.exp(-t * 13.0)
    save_wav_mono(os.path.join(out_dir, "sfx_chime.wav"), pop * 0.45)

    # Comic stink puff / whoosh
    dur2 = 0.32
    t2 = np.linspace(0, dur2, int(SR * dur2), endpoint=False)
    rng = np.random.default_rng(7)
    n = np.convolve(rng.normal(0, 1, len(t2)), np.ones(24) / 24.0, mode="same")
    puff = n * np.sin(np.pi * t2 / dur2) ** 1.3 * 0.45
    save_wav_mono(os.path.join(out_dir, "sfx_whoosh.wav"), puff)


LINES = [
    ("s01_intro", "Bu kasabada herkes aynı ayakkabının içinde yaşıyor! Tam elli bin kişi!"),
    ("s02_history", "Üç yüz yıl önce burada sadece altı kişi yaşıyordu. Sonra çocukları oldu, onların da çocukları oldu..."),
    ("s03_traffic", "Ve şimdi ayakkabı bağcığında trafik sıkışıklığı yaşıyoruz!"),
    ("s04_roof", "Şu yukarıdaki evi görüyor musun? Eskiden orası sadece bir çatıydı!"),
    ("s05_emir", "Benim adım Emir, ailemle birlikte topuk kısmında yaşıyoruz."),
    ("s06_rich", "Zenginler en tepede yaşıyor. Onlara taze hava ve güneş ışığı var..."),
    ("s07_stink", "Aşağıda ise her yer ayak kokuyor! Üç yüz yıl geçti, hâlâ ayak kokuyor!"),
    ("s08_nine", "Bu da Nine. Kaç yaşında olduğunu kimse bilmiyor ama görünüşe göre hepimiz onun torunlarıyız!"),
    ("s09_soup", "Her sabah koca bir ev büyüklüğündeki kazanda hepimize çorba yapıyor!"),
    ("s10_rule", "Bu kasabada tek bir kural var: Ayakkabıdan asla çıkma!"),
    ("s11_photo", "Ta ki bir gün garip bir şey bulana kadar... Eski bir fotoğraf! Ve o fotoğrafta iki tane ayakkabı vardı!"),
    ("s12_lock", "Nine'ye gösterdim; elimden kapıp hemen dolaba kilitledi!"),
    ("s13_window", "Ama arka plandaki dağı tanımıştım! Kendi yatak odamın penceresinden görünüyordu!"),
    ("s14_escape", "Ertesi sabah bağcık deliğinden dışarı tırmandım! Hayatımda ilk kez çimenlere basıyordum... İnanılmaz güzeldi!"),
    ("s15_second", "Dağı aşıp yürüdüm ve işte oradaydı! Tıpkı bizimkine benzeyen ikinci bir dev ayakkabı!"),
    ("s16_empty", "Ama içinde tek bir ev bile yoktu! Tek bir insan, bir merdiven bile... Kasabadaki her aileye yetecek kadar yer vardı!"),
    ("s17_confess", "Koşarak dönüp Nine'ye anlattım. Hiç şaşırmadı, en başından beri biliyormuş! Taşınırsak onu unutacağımızdan korkmuş."),
    ("s18_bridge", "Biz de iki ayakkabının arasına dev bir köprü inşa ettik! Ve tam ortasına Nine için yepyeni bir ev yaptık!"),
    ("s19_visitors", "Artık her gün iki kasabadan da ziyaretçileri geliyor!"),
    ("s20_finale", "Ailemin sonunda bir bahçesi oldu! Ve en güzel yanı, yeni ayakkabımız hiç ayak kokmuyor... Şimdilik!"),
]


async def main():
    print("Generating 20 crisp Turkish narration segments for Giant Shoe Town...")
    segments = []
    cursor_s = 0.0
    for seg_id, text in LINES:
        wav_path, dur = await synth_line(seg_id, text)
        start_s = cursor_s
        end_s = start_s + dur
        segments.append({
            "id": seg_id,
            "text": text,
            "wav": wav_path,
            "startSec": round(start_s, 4),
            "endSec": round(end_s, 4),
            "startFrame": int(round(start_s * FPS)),
            "endFrame": int(round(end_s * FPS)),
        })
        # Ultra-tight 0.04s cinematic breath between shots (zero dead air!)
        cursor_s = end_s + 0.04

    total_sec = cursor_s + 0.35
    total_frames = int(math.ceil(total_sec * FPS))
    total_samples = int(math.ceil(total_sec * SR))
    print(f"Mastering audio: {total_sec:.2f}s / {total_frames} frames @ {FPS} FPS")

    master = np.zeros(total_samples, dtype=np.float32)
    for seg in segments:
        sig = load_wav_mono(seg["wav"])
        i0 = int(round(seg["startSec"] * SR))
        i1 = min(total_samples, i0 + len(sig))
        if i1 > i0:
            master[i0:i1] += sig[: i1 - i0]

    pk = np.max(np.abs(master))
    if pk > 0.94:
        master = master / pk * 0.94
    save_wav_mono(os.path.join(OUT_DIR, "vo_master.wav"), master)

    # Per-frame RMS for crisp lip-sync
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
    rms_norm = [round(min(1.0, (v / mx) * 1.48), 3) for v in rms_vals]
    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as fh:
        json.dump(rms_norm, fh)

    # Whimsical bright BGM loop
    bgm_path = BGM_SRC if os.path.exists(BGM_SRC) else BGM_FALLBACK
    bgm_raw = load_wav_mono(bgm_path)
    reps = int(math.ceil(total_samples / len(bgm_raw))) + 1
    bgm_loop = np.tile(bgm_raw, reps)[:total_samples] * 0.28
    fade_n = int(SR * 0.35)
    bgm_loop[-fade_n:] *= np.linspace(1.0, 0.0, fade_n)
    save_wav_mono(os.path.join(OUT_DIR, "bgm_master.wav"), bgm_loop)

    synth_sfx(OUT_DIR)

    manifest = {
        "fps": FPS,
        "totalSec": round(total_sec, 3),
        "totalFrames": total_frames,
        "segments": [{k: v for k, v in seg.items() if k != "wav"} for seg in segments],
    }
    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, indent=2, ensure_ascii=False)

    print("DONE! Manifest:")
    for seg in manifest["segments"]:
        print(f"  [{seg['startFrame']:4d}-{seg['endFrame']:4d}] {seg['id']:14s}: {seg['text']}")


if __name__ == "__main__":
    asyncio.run(main())
