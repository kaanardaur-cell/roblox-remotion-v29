import array
import asyncio
import json
import math
import os
import struct
import subprocess
import wave
import edge_tts

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "trabzon_v20")
os.makedirs(OUT_DIR, exist_ok=True)

LINES = [
    ("vo_01", "narrator", "tr-TR-AhmetNeural", "+24%", "+4Hz",
     "Bu kasabada herkes Trabzonsporlu! Ben de şakasına..."),
    ("vo_02", "mascot", "tr-TR-AhmetNeural", "+20%", "+6Hz",
     "2011 şampiyonu Fener dedim!"),
    ("vo_03", "ts_leader", "tr-TR-AhmetNeural", "+24%", "-6Hz",
     "NE DEDİN LAN SEN?! YAKALAYIN ŞUNU!"),
    ("vo_04", "narrator", "tr-TR-AhmetNeural", "+25%", "+3Hz",
     "Bütün kasaba üzerime saldırdı! Yetmedi... bir anda Muhammed Salah'a dönüştüler!"),
    ("vo_05", "narrator", "tr-TR-AhmetNeural", "+26%", "+5Hz",
     "BİR! İKİ! ÜÇ! Galatasaray'a üç tane salladılar!"),
    ("vo_06", "mascot", "tr-TR-AhmetNeural", "+26%", "+8Hz",
     "Şimdi de kemençe çalıp üzerime saldırıyorlar! YARDIM EDİN!"),
]


def build_kemence_horon_wav(out_path: str, dur_s: float = 12.0):
    """
    Synthesizes an energetic, unmistakably Karadeniz high-tempo Kemence + Davul Horon track
    (traditional fast 7/16 Black Sea kemence double-stop bowed fiddle + rapid ornament trills + davul)!
    100% deterministic, zero copyright / bot issues.
    """
    sr = 48000
    n = int(dur_s * sr)
    buf_l = array.array("f", [0.0]) * n
    buf_r = array.array("f", [0.0]) * n

    def midi_hz(m: float) -> float:
        return 440.0 * (2.0 ** ((m - 69.0) / 12.0))

    # Traditional Black Sea Horon scale in A minor / Karadeniz (A4=69, B4=71, C5=72, D5=74, E5=76, F5=77, G5=79)
    # Rapid 16th-note horon motif with double-stop drone on E4 (64) / A4 (69)!
    motif = [
        (76, 0.12), (77, 0.12), (76, 0.12), (74, 0.12),
        (76, 0.12), (79, 0.12), (77, 0.12), (76, 0.12),
        (74, 0.12), (76, 0.12), (74, 0.12), (72, 0.12),
        (74, 0.12), (76, 0.12), (74, 0.12), (71, 0.12),
        (72, 0.12), (74, 0.12), (76, 0.12), (74, 0.12),
        (72, 0.12), (71, 0.12), (69, 0.24),
        (76, 0.12), (79, 0.12), (81, 0.12), (79, 0.12),
        (77, 0.12), (76, 0.12), (74, 0.24),
    ]

    # Render bowed kemence melody + parallel Karadeniz 4th/5th double-stop drone
    t_cursor = 0.0
    m_idx = 0
    while t_cursor < dur_s:
        note, ndur = motif[m_idx % len(motif)]
        m_idx += 1
        f1 = midi_hz(note)
        # Classic Karadeniz kemence plays two strings simultaneously (melody + open 4th below!)
        f2 = midi_hz(note - 5)
        s0 = int(t_cursor * sr)
        s1 = min(n, int((t_cursor + ndur) * sr))
        seg_len = max(1, s1 - s0)

        for i in range(seg_len):
            tl = i / sr
            # Rapid Karadeniz finger trill vibrato (~18 Hz)
            vib = 1.0 + 0.011 * math.sin(2.0 * math.pi * 17.5 * tl)
            # Crisp bow attack + slightly raspy saw-like bowed string harmonics
            env = min(1.0, i / (0.012 * sr)) * min(1.0, (seg_len - i) / (0.015 * sr))
            ph1 = 2.0 * math.pi * f1 * vib * tl
            ph2 = 2.0 * math.pi * f2 * tl
            # Bright nasal kemence resonance (strong 2nd, 3rd, 4th, 5th harmonics!)
            k1 = (
                0.50 * math.sin(ph1)
                + 0.36 * math.sin(2 * ph1 + 0.2)
                + 0.24 * math.sin(3 * ph1 + 0.4)
                + 0.14 * math.sin(4 * ph1)
                + 0.08 * math.sin(5 * ph1)
            )
            k2 = 0.28 * math.sin(ph2) + 0.18 * math.sin(2 * ph2) + 0.10 * math.sin(3 * ph2)
            val = (k1 + k2) * env * 0.26
            idx = s0 + i
            buf_l[idx] += val * 1.05
            buf_r[idx] += val * 0.95

        t_cursor += ndur

    # Add driving Karadeniz Davul (deep kick + snappy rim/tulum pulse) every 0.24s!
    beat_step = 0.24
    b_t = 0.0
    b_idx = 0
    while b_t < dur_s:
        s0 = int(b_t * sr)
        is_heavy = (b_idx % 2 == 0)
        b_len = min(n - s0, int(0.14 * sr))
        for i in range(b_len):
            tl = i / sr
            if is_heavy:
                # Deep booming davul tokmağı
                f_kick = 135.0 * math.exp(-tl * 26.0) + 52.0
                env = math.exp(-tl * 18.0)
                v = math.sin(2.0 * math.pi * f_kick * tl) * env * 0.45
            else:
                # Crisp çubuk slap
                env = math.exp(-tl * 38.0)
                v = math.sin(2.0 * math.pi * 420.0 * tl) * env * 0.22
            buf_l[s0 + i] += v
            buf_r[s0 + i] += v
        b_t += beat_step
        b_idx += 1

    # Normalize & write 48kHz stereo WAV
    peak = max(max(abs(x) for x in buf_l), max(abs(x) for x in buf_r), 1e-6)
    sc = 0.85 / peak
    pcm = array.array("h")
    for i in range(n):
        pcm.append(max(-32767, min(32767, int(buf_l[i] * sc * 32767))))
        pcm.append(max(-32767, min(32767, int(buf_r[i] * sc * 32767))))

    raw_tmp = out_path.replace(".wav", "_raw.wav")
    with wave.open(raw_tmp, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())

    # Warm folk-room reverb + broadcast loudness
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", raw_tmp,
            "-af", "aecho=0.8:0.85:45:0.25,loudnorm=I=-13:TP=-1.0:LRA=8",
            "-ar", "48000", "-ac", "2", out_path,
        ],
        check=True,
    )
    if os.path.exists(raw_tmp):
        os.remove(raw_tmp)
    print(f"BUILT kemence_horon.wav ({dur_s:.1f}s)", flush=True)


async def gen_all():
    # 1. Try grabbing real Karadeniz kemence audio cleanly via yt-dlp? No — build crisp instant procedural horon first!
    kemence_wav = os.path.join(OUT_DIR, "kemence_horon.wav")
    build_kemence_horon_wav(kemence_wav, 12.0)

    # 2. Generate all 6 snappy Turkish TTS lines + 60fps RMS lip-sync
    meta = []
    rms_map = {}

    for lid, speaker, voice, rate, pitch, text in LINES:
        mp3_path = os.path.join(OUT_DIR, f"{lid}_raw.mp3")
        wav_path = os.path.join(OUT_DIR, f"{lid}.wav")

        for attempt in range(5):
            try:
                comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch)
                await comm.save(mp3_path)
                if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 800:
                    break
            except Exception as exc:
                print(f"RETRY {lid}: {exc}", flush=True)
                await asyncio.sleep(1.0)

        af = (
            "silenceremove=start_periods=1:start_duration=0.012:start_threshold=-40dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.012:start_threshold=-40dB,areverse,"
            "highpass=f=85,equalizer=f=220:width_type=o:width=1.2:g=2.0,"
            "equalizer=f=3200:width_type=o:width=1.4:g=2.4,"
            "acompressor=threshold=-18dB:ratio=3:attack=4:release=55,"
            "loudnorm=I=-13.5:TP=-1.0:LRA=8"
        )
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", mp3_path, "-af", af, "-ar", "48000", "-ac", "2", wav_path],
            check=True,
        )
        if os.path.exists(mp3_path):
            os.remove(mp3_path)

        dur = float(
            subprocess.check_output(
                [
                    "ffprobe", "-v", "error", "-show_entries", "format=duration",
                    "-of", "default=noprint_wrappers=1:nokey=1", wav_path,
                ],
                text=True,
            ).strip()
        )
        f60 = int(math.ceil(dur * 60))
        meta.append({
            "id": lid,
            "speaker": speaker,
            "file": f"audio/trabzon_v20/{lid}.wav",
            "durationSec": round(dur, 4),
            "frames60": f60,
            "text": text,
        })
        print(f"TTS {lid:8s}: {dur:.3f}s ({f60:3d}f) | {text}", flush=True)

        vw = wave.open(wav_path, "rb")
        vsr = vw.getframerate()
        vn = vw.getnframes()
        vch = vw.getnchannels()
        vraw = vw.readframes(vn)
        vw.close()
        vs = struct.unpack("<" + "h" * (vn * vch), vraw)
        vmono = [(vs[i] + vs[i + 1]) * 0.5 / 32768.0 for i in range(0, len(vs), vch)]
        vspf = vsr / 60.0
        vnf = int(math.ceil(len(vmono) / vspf))
        rms_map[lid] = [
            0.0
            if int((fi + 1) * vspf) <= int(fi * vspf)
            else round(
                min(
                    1.0,
                    math.sqrt(
                        sum(x * x for x in vmono[int(fi * vspf) : min(len(vmono), int((fi + 1) * vspf))])
                        / max(1, min(len(vmono), int((fi + 1) * vspf)) - int(fi * vspf))
                    )
                    * 3.5,
                ),
                3,
            )
            for fi in range(vnf)
        ]

    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f)
    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
    print("TRABZON_V20_AUDIO_OK", flush=True)


asyncio.run(gen_all())
