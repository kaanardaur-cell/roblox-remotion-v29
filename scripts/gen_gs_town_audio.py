import asyncio
import json
import math
import os
import subprocess
import wave
import numpy as np
import edge_tts

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "gs_town")
os.makedirs(OUT_DIR, exist_ok=True)

FPS = 60

# Voice styles:
# - 'epic': Deeper, stronger, authoritative Turkish voice for "Ben hiçbir zaman kendi genlerimden vazgeçmedim", "Yukarı bakıyorum / YAPI", and Fenerbahçe pride!
# - 'narrator': Fast viral Turkish narrator
# - 'arda': Mockery rival deeper sarcastic tone
LINES = [
    ("vo_00", "Ben hiçbir zaman kendi genlerimden vazgeçmedim.", "epic", "mascot"),
    ("vo_01", "Bu kasabada herkes Galatasaraylı, rüzgar esse kendini yere atıp faul bekliyor, şikeyle şampiyon oluyor. Ben hariç.", "narrator", "narrator"),
    ("vo_02", "Komşu Berk'in omzuna tek bir yaprak değdi, on metre yuvarlandı, VAR'dan anında penaltı ve kupa aldı.", "narrator", "narrator"),
    ("vo_03", "Gül Teyze'nin terliğine pazarda domates çarptı, hakem güvercin domatese kırmızı kart verip teyzeyi şampiyon yaptı.", "narrator", "narrator"),
    ("vo_04", "Muhtar Remzi hiç maça çıkmadan masa başında damga bastı, tabela sıfır sıfırdan doksan dokuz sıfıra döndü.", "narrator", "narrator"),
    ("vo_05", "Şöyle bir yukarı bakıyorum... Bu kasabada kesin bir yapı var.", "epic", "mascot"),
    ("vo_06a", "Arda ve bütün kasaba güldü:", "narrator", "narrator"),
    ("vo_06b", "Kanka, on dört yıldır şampiyon olamıyorsunuz! Gel sarı-kırmızı giy, iki kere yere yat, hemen kupa al!", "arda", "arda"),
    ("vo_07", "Dedim ki: Asla! Bu çubuklu baba mirası, ben kendi genlerimden vazgeçmem!", "epic", "mascot"),
    ("vo_08", "Sonra Arda su birikintisinde üçlü takla faulü denedi, o kadar hızlı döndü ki VAR kendine kırmızı kart verip uzaya yolladı.", "narrator", "narrator"),
    ("vo_09", "Ertesi gün yürürken ayağım minik bir taşa takıldı, neredeyse düşüyordum...", "narrator", "narrator"),
    ("vo_10", "Hakem güvercin hemen koşup bana masa başı kupa uzattı; elinin tersiyle ittim! Şikesiz, alın teriyle, sonuna kadar Fenerbahçe!", "epic", "mascot"),
]

VOICE = "tr-TR-AhmetNeural"

VOICE_PARAMS = {
    "epic": {"rate": "+12%", "pitch": "-9Hz"},
    "narrator": {"rate": "+34%", "pitch": "+5Hz"},
    "arda": {"rate": "+28%", "pitch": "-4Hz"},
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

def synthesize_referee_whistle(out_path):
    """Warm, authentic sports referee pea-whistle trill (0.55s, peak -10 dB, zero harsh ear-pierce)"""
    sr = 48000
    dur = 0.55
    t = np.linspace(0, dur, int(sr * dur), endpoint=False)
    # Pea-whistle warble around 2750 Hz + 2920 Hz modulated at 34 Hz
    mod = 1.0 + 0.032 * np.sin(2 * np.pi * 34 * t)
    sig = (
        0.55 * np.sin(2 * np.pi * 2650 * t * mod)
        + 0.30 * np.sin(2 * np.pi * 2820 * t * mod)
        + 0.12 * np.sin(2 * np.pi * 5300 * t)
    )
    # Soft attack/decay envelope
    env = np.ones_like(t)
    att = int(0.03 * sr)
    rel = int(0.12 * sr)
    env[:att] = np.linspace(0, 1, att)
    env[-rel:] = np.linspace(1, 0, rel)
    # Slight breath noise
    rng = np.random.default_rng(42)
    noise = rng.normal(0, 0.04, len(t))
    sig = (sig + noise) * env
    sig = sig / (np.max(np.abs(sig)) + 1e-6) * 0.32  # clean -10 dB peak
    pcm = (np.clip(sig, -1, 1) * 32767).astype(np.int16)
    with wave.open(out_path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())

def synthesize_stamp_thud(out_path):
    """Crisp rubber office stamp thud (0.28s, warm low punch)"""
    sr = 48000
    dur = 0.28
    t = np.linspace(0, dur, int(sr * dur), endpoint=False)
    freq = 165 * np.exp(-t * 16) + 48
    phase = 2 * np.pi * np.cumsum(freq) / sr
    sig = np.sin(phase) * np.exp(-t * 18)
    rng = np.random.default_rng(7)
    click = rng.normal(0, 1, len(t)) * np.exp(-t * 65) * 0.25
    sig = sig + click
    sig = sig / (np.max(np.abs(sig)) + 1e-6) * 0.45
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
        comm = edge_tts.Communicate(text=text, voice=VOICE, rate=params["rate"], pitch=params["pitch"])
        await comm.save(mp3_path)

        if style == "epic":
            # Deep, warm, authoritative broadcast voice with sub-presence & punch!
            af = (
                "silenceremove=start_periods=1:start_silence=0.02:start_threshold=-42dB"
                ":stop_periods=-1:stop_duration=0.22:stop_threshold=-40dB,"
                "highpass=f=65,"
                "equalizer=f=125:width_type=o:width=1.4:g=4.5,"
                "equalizer=f=240:width_type=o:width=1.2:g=2.5,"
                "equalizer=f=3100:width_type=o:width=1.4:g=2.0,"
                "acompressor=threshold=-16dB:ratio=3.5:attack=4:release=55,"
                "dynaudnorm=f=100:g=11:p=0.92"
            )
        else:
            af = (
                "silenceremove=start_periods=1:start_silence=0.02:start_threshold=-42dB"
                ":stop_periods=-1:stop_duration=0.14:stop_threshold=-38dB,"
                "highpass=f=85,"
                "equalizer=f=210:width_type=o:width=1.2:g=2.2,"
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
            "file": f"audio/gs_town/{line_id}.wav",
            "text": text,
            "speaker": speaker,
            "style": style,
            "durationSec": round(dur, 3),
            "frames": int(math.ceil(dur * FPS)),
        })
        print(f"  {line_id} ({style}): {dur:.3f}s ({int(math.ceil(dur*FPS))}f)")

    synthesize_referee_whistle(os.path.join(OUT_DIR, "sfx_whistle.wav"))
    synthesize_stamp_thud(os.path.join(OUT_DIR, "sfx_stamp.wav"))

    # Copy trimmed HUSS files from manifest_town (already peak-normalized & warm EQ!)
    manifest_dir = os.path.join(ROOT, "public", "audio", "manifest_town")
    for fn in ["huss_058.wav", "huss_068.wav"]:
        src = os.path.join(manifest_dir, fn)
        dst = os.path.join(OUT_DIR, fn)
        if os.path.exists(src):
            run(["ffmpeg", "-y", "-i", src, "-c", "copy", dst])

    # Build 0-drift frame layout
    cur = 6  # start at 0.10s
    timeline_lines = []
    huss_hits = []
    markers = {}

    for m in meta:
        lid = m["id"]
        dur_f = m["frames"]

        if lid == "vo_00":
            start = cur
            end = start + dur_f
            cur = end + 16  # punchy boom transition into chaotic square
            markers["s0End"] = cur
        elif lid == "vo_01":
            start = cur
            end = start + dur_f
            # "Ben hariç." lands in the final ~0.60s (36 frames) of vo_01
            markers["benHaricZoomFrame"] = end - 36
            cur = end + 10
            markers["s1End"] = cur
        elif lid == "vo_02":
            start = cur
            end = start + dur_f
            markers["s2LeafHitFrame"] = start + 38
            markers["s2VarDropFrame"] = start + 98
            cur = end + 10
            markers["s2End"] = cur
        elif lid == "vo_03":
            start = cur
            end = start + dur_f
            markers["s3TomatoHitFrame"] = start + 36
            markers["s3RedCardFrame"] = start + 90
            cur = end + 10
            markers["s3End"] = cur
        elif lid == "vo_04":
            start = cur
            end = start + dur_f
            markers["s4ScoreFlipFrame"] = start + 95
            cur = end + 12
            markers["s4End"] = cur
        elif lid == "vo_05":
            start = cur
            end = start + dur_f
            markers["s5YapiHologramFrame"] = start + 42
            huss1 = end + 5
            huss_hits.append({"frame": huss1, "file": "audio/gs_town/huss_058.wav", "duration": 35, "hasBoom": False})
            cur = huss1 + 42
            markers["s5End"] = cur
        elif lid == "vo_06a":
            start = cur
            end = start + dur_f
            cur = end + 5
        elif lid == "vo_06b":
            start = cur
            end = start + dur_f
            cur = end + 10
            markers["s6End"] = cur
        elif lid == "vo_07":
            start = cur
            end = start + dur_f
            cur = end + 12
            markers["s7End"] = cur
        elif lid == "vo_08":
            start = cur
            end = start + dur_f
            markers["s8ArdaSpinFrame"] = start + 90
            huss2 = end + 5
            huss_hits.append({"frame": huss2, "file": "audio/gs_town/huss_068.wav", "duration": 41, "hasBoom": True})
            cur = huss2 + 46
            markers["s8End"] = cur
        elif lid == "vo_09":
            start = cur
            end = start + dur_f
            markers["s9TripFrame"] = start + 52
            markers["recordScratchFrame"] = end + 2
            markers["silenceStartFrame"] = end + 6
            # 0.45s (27 frames) total dead silence before stadium lights explode!
            markers["stadiumDropFrame"] = end + 34
            cur = markers["stadiumDropFrame"] + 4
            markers["s9End"] = markers["silenceStartFrame"]
        elif lid == "vo_10":
            start = cur
            end = start + dur_f
            markers["s10PushTrophyFrame"] = start + 98
            markers["s10FbExplosionFrame"] = start + 132
            cur = end + 14
            markers["s10End"] = cur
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

    # Scene 11: Final look-up -> turn to camera -> deadpan wink + HUSS #3 + fade to black
    s11_start = markers["s10End"]
    markers["winkFrame"] = s11_start + 36
    huss3 = s11_start + 54
    huss_hits.append({"frame": huss3, "file": "audio/gs_town/huss_068.wav", "duration": 41, "hasBoom": False})
    total_frames = huss3 + 60
    markers["fadeOutStartFrame"] = total_frames - 30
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
