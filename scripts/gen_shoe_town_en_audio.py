import asyncio
import json
import os
import subprocess
import time
import wave
import numpy as np
import edge_tts

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
TR_DIR = os.path.join(ROOT, "public", "audio", "ayakkabi_sehri_tr")
EN_DIR = os.path.join(ROOT, "public", "audio", "ayakkabi_sehri_en")
os.makedirs(EN_DIR, exist_ok=True)

FPS = 60
SR = 48000
VOICE = "en-US-GuyNeural"

EN_LINES = {
    "s01_intro": "In this town, everybody lives inside the same shoe! All fifty thousand of us!",
    "s02_history": "Three hundred years ago, only six people lived here. Then they had kids, and their kids had kids...",
    "s03_traffic": "And now we have a traffic jam on the shoelace!",
    "s04_roof": "See that house up there? That used to just be a roof!",
    "s05_emir": "My name is Emir, and my family lives down in the heel.",
    "s06_rich": "The rich people live at the top. They get fresh air and sunlight...",
    "s07_stink": "Down here, everything smells like feet! Three hundred years, and it still smells like feet!",
    "s08_nine": "This is Grandma. Nobody knows how old she is, but apparently we're all her grandkids!",
    "s09_soup": "Every morning, she cooks soup for all of us in a cauldron the size of a house!",
    "s10_rule": "There is only one rule in this town: never leave the shoe!",
    "s11_photo": "Until one day, I found something weird... An old photograph! And it showed two giant shoes!",
    "s12_lock": "I showed Grandma; she snatched it right out of my hand and locked it in a cabinet!",
    "s13_window": "But I recognized the mountain in the background! I could see it from my bedroom window!",
    "s14_escape": "The next morning, I climbed out through a lace hole! First time ever touching grass... It was amazing!",
    "s15_second": "I hiked over the mountain, and there it was! A second giant shoe, just like ours!",
    "s16_empty": "But there wasn't a single house inside! Not one person, not even a ladder... Room for every family in town!",
    "s17_confess": "I ran back and told Grandma. She wasn't surprised, she knew all along! She was afraid we'd forget her if we moved.",
    "s18_bridge": "So we built a giant bridge between the two shoes! And right in the middle, a brand new house for Grandma!",
    "s19_visitors": "Now she gets visitors from both towns every single day!",
    "s20_finale": "My family finally got a backyard! And the best part? Our new shoe doesn't smell like feet... Yet!",
}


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
        tmp = os.path.join(EN_DIR, "_resamp_tmp.wav")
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


def trim_and_compress_silences(sig, thresh=0.015, max_pause_s=0.06, pad_s=0.012):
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


def build_atempo_chain(factor):
    # ffmpeg atempo supports [0.5, 2.0] per stage
    parts = []
    f = factor
    while f > 2.0:
        parts.append("atempo=2.0")
        f /= 2.0
    while f < 0.5:
        parts.append("atempo=0.5")
        f /= 0.5
    parts.append(f"atempo={f:.4f}")
    return ",".join(parts)


async def synth_and_fit(seg_id, text, target_dur):
    mp3_path = os.path.join(EN_DIR, f"{seg_id}_raw.mp3")
    trim_wav = os.path.join(EN_DIR, f"{seg_id}_trim.wav")
    fit_wav = os.path.join(EN_DIR, f"{seg_id}.wav")

    last_err = None
    for attempt in range(8):
        try:
            comm = edge_tts.Communicate(text=text, voice=VOICE, rate="+18%", pitch="+4Hz")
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
        "-af", "dynaudnorm=f=150:g=11:p=0.92",
        trim_wav,
    ])
    sig = trim_and_compress_silences(load_wav_mono(trim_wav))
    save_wav_mono(trim_wav, sig)
    raw_dur = len(sig) / SR

    # Fit cleanly inside the exact Turkish scene slot with subtle 0.03s safety cushion
    max_slot = max(0.5, target_dur - 0.01)
    if raw_dur > max_slot:
        factor = min(1.55, raw_dur / max_slot)
    elif raw_dur < max_slot * 0.78:
        factor = max(0.88, raw_dur / (max_slot * 0.90))
    else:
        factor = 1.0

    af = build_atempo_chain(factor)
    run(["ffmpeg", "-y", "-i", trim_wav, "-ar", str(SR), "-ac", "1", "-af", af, fit_wav])
    fitted = load_wav_mono(fit_wav)
    fn = min(int(SR * 0.008), len(fitted) // 4)
    if fn > 2:
        fitted[:fn] *= np.linspace(0, 1, fn)
        fitted[-fn:] *= np.linspace(1, 0, fn)
    save_wav_mono(fit_wav, fitted)

    for p in (mp3_path, trim_wav):
        if os.path.exists(p):
            os.remove(p)

    print(f"  {seg_id:14s}: raw={raw_dur:.2f}s -> fit={len(fitted)/SR:.2f}s (slot={target_dur:.2f}s, tempo={factor:.2f}x)")
    return fitted


async def main():
    with open(os.path.join(TR_DIR, "manifest.json"), "r", encoding="utf-8") as fh:
        manifest = json.load(fh)

    bgm = load_wav_mono(os.path.join(TR_DIR, "bgm_master.wav"))
    chime = load_wav_mono(os.path.join(TR_DIR, "sfx_chime.wav"))
    whoosh = load_wav_mono(os.path.join(TR_DIR, "sfx_whoosh.wav"))

    total_samples = len(bgm)
    vo_master = np.zeros(total_samples, dtype=np.float32)

    print(f"Generating 20 synced English VO segments ({total_samples/SR:.2f}s total)...")
    for seg in manifest["segments"]:
        seg_id = seg["id"]
        text = EN_LINES[seg_id]
        target_dur = seg["endSec"] - seg["startSec"]
        sig = await synth_and_fit(seg_id, text, target_dur)
        i0 = int(round(seg["startSec"] * SR))
        i1 = min(total_samples, i0 + len(sig))
        if i1 > i0:
            vo_master[i0:i1] += sig[: i1 - i0]

    # Normalize VO cleanly
    pk = float(np.max(np.abs(vo_master)))
    if pk > 0.94:
        vo_master = vo_master / pk * 0.94
    save_wav_mono(os.path.join(EN_DIR, "vo_master.wav"), vo_master)

    # Combine VO + exact same BGM + exact same SFX frame positions!
    mix = vo_master + bgm
    for sf in [185, 926, 1832, 2785, 3100, 3509, 3905]:
        i0 = int(round((sf / FPS) * SR))
        i1 = min(total_samples, i0 + len(chime))
        if i1 > i0:
            mix[i0:i1] += chime[: i1 - i0] * 0.42
    for sf in [1105, 4030]:
        i0 = int(round((sf / FPS) * SR))
        i1 = min(total_samples, i0 + len(whoosh))
        if i1 > i0:
            mix[i0:i1] += whoosh[: i1 - i0] * 0.55

    mpk = float(np.max(np.abs(mix)))
    if mpk > 0.96:
        mix = mix / mpk * 0.96

    mix_path = os.path.join(EN_DIR, "audio_mix_en.wav")
    save_wav_mono(mix_path, mix)
    print(f"DONE! Saved English mix: {mix_path} ({len(mix)/SR:.2f}s)")


if __name__ == "__main__":
    asyncio.run(main())
