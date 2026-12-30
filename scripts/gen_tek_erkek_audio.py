import asyncio
import json
import math
import os
import subprocess
import wave
import numpy as np
import edge_tts

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "tek_erkek")
os.makedirs(OUT_DIR, exist_ok=True)

FPS = 60
VOICE = "tr-TR-AhmetNeural"

LINES = [
    ("vo_01", "Bu kasabada tek erkek benim... Daha sabah uyanır uyanmaz kasabanın kızları kapımı zorluyor.", "narrator", "mascot"),
    ("vo_02", "Dışarı çıktığım an bütün sokak peşime takılıyor; çiçekler, hediyeler, pankartlar... Ama ben kimseye aşık olmam.", "narrator", "narrator"),
    ("vo_03", "Selin fırının önünde yolumu kesip dev çiçek buketi uzattı, ekmeğimi alıp dümdüz yürüdüm.", "narrator", "narrator"),
    ("vo_04", "Defne ve Zeynep meydanda konfeti patlatıp hediye yağdırdı, ben sadece çayımı içip geçtim.", "narrator", "narrator"),
    ("vo_05", "Bütün kasaba peşimde ama kalbim taş gibi... Ta ki sokağın köşesindeki o gotik kızı görene kadar.", "narrator", "narrator"),
    ("vo_06", "Diğerleri gibi peşimden koşmuyordu bile, tek başına siyah kahvesini içiyordu. Anında aşık oldum.", "sigma", "mascot"),
    ("vo_07", "Hemen karşısına geçtim, derin bir nefes aldım ve bütün kaslarımı sıkarak efsane hareketimi patlattım:", "sigma", "mascot"),
    ("vo_08", "Üçüncü huss pozunda gotik kızın buzları anında eridi, gözlerinden mor kalpler fışkırdı!", "narrator", "narrator"),
    ("vo_09", "Artık kasabanın geri kalanı şokta izliyor, biz gotik kızla kahvemizi alıp havalıca yürüyoruz.", "narrator", "narrator"),
]

VOICE_PARAMS = {
    "narrator": {"rate": "+34%", "pitch": "+6Hz"},
    "sigma": {"rate": "+22%", "pitch": "-4Hz"},
}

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

def synthesize_door_bang(out_path):
    """Deep wooden door bang / knock thud (0.26s, warm low-end impact)"""
    sr = 48000
    dur = 0.26
    t = np.linspace(0, dur, int(sr * dur), endpoint=False)
    freq = 135 * np.exp(-t * 22) + 46
    phase = 2 * np.pi * np.cumsum(freq) / sr
    sig = np.sin(phase) * np.exp(-t * 17)
    rng = np.random.default_rng(19)
    wood_click = rng.normal(0, 1, len(t)) * np.exp(-t * 55) * 0.35
    sig = sig + wood_click
    sig = sig / (np.max(np.abs(sig)) + 1e-6) * 0.48
    pcm = (np.clip(sig, -1, 1) * 32767).astype(np.int16)
    with wave.open(out_path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())

async def generate_all():
    rms_map = {}
    meta = []

    for line_id, text, style, speaker in LINES:
        mp3_path = os.path.join(OUT_DIR, f"{line_id}_raw.mp3")
        wav_path = os.path.join(OUT_DIR, f"{line_id}.wav")
        params = VOICE_PARAMS[style]
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text=text, voice=VOICE, rate=params["rate"], pitch=params["pitch"])
                await comm.save(mp3_path)
                break
            except Exception as exc:
                if attempt == 3:
                    raise
                print(f"  Retry {attempt+1} for {line_id}: {exc}")
                await asyncio.sleep(1.5)

        if style == "sigma":
            af = (
                "silenceremove=start_periods=1:start_silence=0.02:start_threshold=-42dB"
                ":stop_periods=-1:stop_duration=0.18:stop_threshold=-39dB,"
                "highpass=f=75,"
                "equalizer=f=150:width_type=o:width=1.3:g=3.5,"
                "equalizer=f=3100:width_type=o:width=1.4:g=1.8,"
                "acompressor=threshold=-17dB:ratio=3.2:attack=5:release=60,"
                "dynaudnorm=f=100:g=11:p=0.92"
            )
        else:
            af = (
                "silenceremove=start_periods=1:start_silence=0.02:start_threshold=-42dB"
                ":stop_periods=-1:stop_duration=0.14:stop_threshold=-38dB,"
                "highpass=f=85,"
                "equalizer=f=215:width_type=o:width=1.2:g=2.2,"
                "equalizer=f=3200:width_type=o:width=1.4:g=1.8,"
                "acompressor=threshold=-18dB:ratio=3:attack=5:release=60,"
                "dynaudnorm=f=100:g=11:p=0.90"
            )

        run(["ffmpeg", "-y", "-i", mp3_path, "-af", af, "-ar", "48000", "-ac", "1", wav_path])
        os.remove(mp3_path)
        dur = probe_duration(wav_path)
        rms_map[line_id] = compute_rms_per_frame(wav_path)
        meta.append({
            "id": line_id,
            "file": f"audio/tek_erkek/{line_id}.wav",
            "text": text,
            "speaker": speaker,
            "durationSec": round(dur, 3),
            "frames": int(math.ceil(dur * FPS)),
        })
        print(f"  {line_id} ({style}): {dur:.3f}s ({int(math.ceil(dur*FPS))}f)")

    synthesize_door_bang(os.path.join(OUT_DIR, "sfx_door_bang.wav"))

    # Copy trimmed HUSS files from manifest_town
    manifest_dir = os.path.join(ROOT, "public", "audio", "manifest_town")
    for fn in ["huss_058.wav", "huss_068.wav"]:
        src = os.path.join(manifest_dir, fn)
        dst = os.path.join(OUT_DIR, fn)
        if os.path.exists(src):
            run(["ffmpeg", "-y", "-i", src, "-c", "copy", dst])

    cur = 6
    timeline_lines = []
    huss_hits = []
    markers = {}

    for m in meta:
        lid = m["id"]
        dur_f = m["frames"]

        if lid == "vo_01":
            start = cur
            end = start + dur_f
            markers["s1DoorOutsideFrame"] = start + 145
            cur = end + 12
            markers["s1End"] = cur
        elif lid == "vo_02":
            start = cur
            end = start + dur_f
            # "Ama ben kimseye aşık olmam." lands in final ~66f
            markers["noLoveZoomFrame"] = end - 64
            cur = end + 12
            markers["s2End"] = cur
        elif lid == "vo_03":
            start = cur
            end = start + dur_f
            cur = end + 10
            markers["s3End"] = cur
        elif lid == "vo_04":
            start = cur
            end = start + dur_f
            huss1 = end + 5
            huss_hits.append({"frame": huss1, "file": "audio/tek_erkek/huss_058.wav", "duration": 35, "hasBoom": False, "label": "HUSS!"})
            cur = huss1 + 42
            markers["s4End"] = cur
        elif lid == "vo_05":
            start = cur
            end = start + dur_f
            markers["gothSpotFrame"] = end - 58
            markers["recordScratchFrame"] = end + 2
            markers["silenceStartFrame"] = end + 6
            # 0.45s (27f) dead silence before Goth Girl reveal!
            cur = end + 34
            markers["s5End"] = cur
        elif lid == "vo_06":
            start = cur
            end = start + dur_f
            markers["gothHeartFirstFrame"] = end - 44
            cur = end + 12
            markers["s6End"] = cur
        elif lid == "vo_07":
            start = cur
            end = start + dur_f
            # Triple HUSS! HUSS! HUSS! Flex Showcase!
            h_base = end + 6
            h1 = h_base
            h2 = h1 + 36
            h3 = h2 + 36
            huss_hits.append({"frame": h1, "file": "audio/tek_erkek/huss_058.wav", "duration": 33, "hasBoom": False, "label": "HUSS!"})
            huss_hits.append({"frame": h2, "file": "audio/tek_erkek/huss_058.wav", "duration": 33, "hasBoom": False, "label": "HUSS!!"})
            huss_hits.append({"frame": h3, "file": "audio/tek_erkek/huss_068.wav", "duration": 41, "hasBoom": True, "label": "HUSS!!!"})
            markers["tripleHussStart"] = h1
            markers["tripleHuss2"] = h2
            markers["tripleHuss3"] = h3
            cur = h3 + 48
            markers["s7End"] = cur
        elif lid == "vo_08":
            start = cur
            end = start + dur_f
            cur = end + 10
            markers["s8End"] = cur
        elif lid == "vo_09":
            start = cur
            end = start + dur_f
            cur = end + 12
            markers["s9End"] = cur
        else:
            start = cur
            end = start + dur_f
            cur = end + 10

        timeline_lines.append({
            "id": lid,
            "file": m["file"],
            "startFrame": start,
            "endFrame": end,
            "durationSec": m["durationSec"],
            "text": m["text"],
            "speaker": m["speaker"],
        })

    s10_start = markers["s9End"]
    markers["winkFrame"] = s10_start + 22
    huss_final = s10_start + 42
    huss_hits.append({"frame": huss_final, "file": "audio/tek_erkek/huss_068.wav", "duration": 41, "hasBoom": False, "label": "HUSS!"})
    total_frames = huss_final + 58
    markers["fadeOutStartFrame"] = total_frames - 28
    markers["totalFrames"] = total_frames

    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f)
    manifest = {
        "fps": FPS,
        "durationFrames": total_frames,
        "durationSec": round(total_frames / FPS, 2),
        "lines": timeline_lines,
        "hussHits": huss_hits,
        "markers": markers,
    }
    with open(os.path.join(OUT_DIR, "vo_manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print(f"\nTOTAL_DURATION: {total_frames} frames ({total_frames / FPS:.2f}s)")
    print(json.dumps(manifest, ensure_ascii=False, indent=2))

asyncio.run(generate_all())
