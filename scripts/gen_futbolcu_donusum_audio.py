import asyncio
import json
import math
import os
import subprocess
import wave
import numpy as np
import edge_tts

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "futbolcu_donusum")
os.makedirs(OUT_DIR, exist_ok=True)

FPS = 60
VOICE = "tr-TR-AhmetNeural"

LINES = [
    ("vo_01", "Biri boş kaleye kaçırıp Kerem Aktürkoğlu'na dönüştü! Bu kasabada herkes futbolcuya dönüşüyor. Ben hariç."),
    ("vo_02", "Komşu Berk'in omzuna minik bir rüzgar esti, kendini yere atınca anında Torreira'ya dönüştü."),
    ("vo_03", "Fırıncı Cem topu kaleye değil uzaya vurdu, bir saniyede Barış Alper Yılmaz'a dönüştü."),
    ("vo_04", "Bakkal Mahmut üçüncü burgeri yiyip kilo alınca gözümüzün önünde Lukaku'ya dönüştü."),
    ("vo_05", "Ben mi? Hiçbir futbolcuya dönüşmem. Normal halimle sakince kilitlenirim."),
    ("vo_06", "Tamam... Sadece bir kere şu frikiği çekeyim, ne olabilir ki?"),
    ("vo_07", "Doksana astığım an siyah-beyaz ışık patladı, bizzat Sergen Yalçın'a dönüştüm!"),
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


async def gen_tts_line(key, text):
    mp3_path = os.path.join(OUT_DIR, f"{key}_raw.mp3")
    wav_path = os.path.join(OUT_DIR, f"{key}.wav")
    comm = edge_tts.Communicate(text, VOICE, rate="+34%", pitch="+6Hz")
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
    rms_map = {}
    durations = {}

    for key, text in LINES:
        wav_path = await gen_tts_line(key, text)
        durations[key] = probe_duration(wav_path)
        rms_map[key] = compute_rms_per_frame(wav_path)
        print(f"Generated {key}: {durations[key]:.3f}s -> {text}")

    def sec_to_f(s):
        return int(round(s * FPS))

    cursor = 0

    # Scene 1 (Hook + Ben Hariç): Empty goal miss -> Kerem Aktürkoğlu -> Mascot walk & "Ben hariç" zoom
    s1_start = cursor
    vo01_start = s1_start + 6
    vo01_dur = sec_to_f(durations["vo_01"])
    s1_end = vo01_start + vo01_dur + 14
    kerem_miss_frame = s1_start + 34
    kerem_transform_frame = s1_start + 74
    mascot_cut_frame = s1_start + 138
    ben_haric_zoom_frame = vo01_start + vo01_dur - 32
    cursor = s1_end

    # Scene 2: Leaf hits shoulder -> dives -> Torreira (#34)
    s2_start = cursor
    vo02_start = s2_start + 6
    vo02_dur = sec_to_f(durations["vo_02"])
    s2_end = vo02_start + vo02_dur + 16
    torreira_dive_frame = s2_start + 54
    torreira_transform_frame = s2_start + 122
    cursor = s2_end

    # Scene 3: Blasts ball to space -> Barış Alper Yılmaz (#53)
    s3_start = cursor
    vo03_start = s3_start + 6
    vo03_dur = sec_to_f(durations["vo_03"])
    s3_end = vo03_start + vo03_dur + 16
    baris_kick_frame = s3_start + 46
    baris_transform_frame = s3_start + 126
    cursor = s3_end

    # Scene 4: Eats 3rd burger & gains weight -> Lukaku (#11)
    s4_start = cursor
    vo04_start = s4_start + 6
    vo04_dur = sec_to_f(durations["vo_04"])
    s4_end = vo04_start + vo04_dur + 16
    lukaku_inflate_frame = s4_start + 56
    lukaku_transform_frame = s4_start + 122
    cursor = s4_end

    # Scene 5: Mascot resists + HUSS! #1
    s5_start = cursor
    vo05_start = s5_start + 6
    vo05_dur = sec_to_f(durations["vo_05"])
    huss1_start = vo05_start + vo05_dur + 8
    huss1_dur = 35
    s5_end = huss1_start + huss1_dur + 6
    cursor = s5_end

    # Scene 6: Record scratch + Mascot free kick top-corner -> Transforms into Sergen Yalçın (#10)!
    s6_start = cursor
    record_scratch_frame = s6_start
    vo06_start = s6_start + 26
    vo06_dur = sec_to_f(durations["vo_06"])
    mascot_kick_frame = vo06_start + vo06_dur + 10
    mascot_goal_frame = mascot_kick_frame + 64
    vo07_start = mascot_goal_frame + 10
    vo07_dur = sec_to_f(durations["vo_07"])
    sergen_transform_frame = vo07_start + 48
    s6_end = vo07_start + vo07_dur + 18
    cursor = s6_end

    # Scene 7: Bug-free Triple HUSS! HUSS!! HUSS!!! Trilogy -> Hamstring tap & Deadpan Wink -> Black fade
    s7_start = cursor
    triple_huss1 = s7_start
    triple_huss2 = triple_huss1 + 36
    triple_huss3 = triple_huss2 + 36
    wink_frame = triple_huss3 + 68
    fade_out_start = wink_frame + 48
    total_frames = fade_out_start + 46

    manifest = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_frames / FPS, 3),
        "durations": durations,
        "scenes": {
            "s1KeremHook": {"start": s1_start, "end": s1_end},
            "s2TorreiraDive": {"start": s2_start, "end": s2_end},
            "s3BarisSpaceKick": {"start": s3_start, "end": s3_end},
            "s4LukakuBurger": {"start": s4_start, "end": s4_end},
            "s5MascotResist": {"start": s5_start, "end": s5_end},
            "s6MascotToSergen": {"start": s6_start, "end": s6_end},
            "s7TripleHussWink": {"start": s7_start, "end": total_frames},
        },
        "events": {
            "keremMiss": kerem_miss_frame,
            "keremTransform": kerem_transform_frame,
            "mascotCut": mascot_cut_frame,
            "benHaricZoom": ben_haric_zoom_frame,
            "torreiraDive": torreira_dive_frame,
            "torreiraTransform": torreira_transform_frame,
            "barisKick": baris_kick_frame,
            "barisTransform": baris_transform_frame,
            "lukakuInflate": lukaku_inflate_frame,
            "lukakuTransform": lukaku_transform_frame,
            "huss1": huss1_start,
            "recordScratch": record_scratch_frame,
            "mascotKick": mascot_kick_frame,
            "mascotGoal": mascot_goal_frame,
            "sergenTransform": sergen_transform_frame,
            "tripleHuss1": triple_huss1,
            "tripleHuss2": triple_huss2,
            "tripleHuss3": triple_huss3,
            "winkFrame": wink_frame,
            "fadeOutStart": fade_out_start,
        },
        "vo": {
            "vo_01": {"start": vo01_start, "end": vo01_start + vo01_dur, "text": LINES[0][1]},
            "vo_02": {"start": vo02_start, "end": vo02_start + vo02_dur, "text": LINES[1][1]},
            "vo_03": {"start": vo03_start, "end": vo03_start + vo03_dur, "text": LINES[2][1]},
            "vo_04": {"start": vo04_start, "end": vo04_start + vo04_dur, "text": LINES[3][1]},
            "vo_05": {"start": vo05_start, "end": vo05_start + vo05_dur, "text": LINES[4][1]},
            "vo_06": {"start": vo06_start, "end": vo06_start + vo06_dur, "text": LINES[5][1]},
            "vo_07": {"start": vo07_start, "end": vo07_start + vo07_dur, "text": LINES[6][1]},
        },
    }

    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f, ensure_ascii=False)
    with open(os.path.join(OUT_DIR, "vo_manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print(f"\nDONE! Total frames: {total_frames} ({total_frames / FPS:.2f}s)")


if __name__ == "__main__":
    asyncio.run(main())
