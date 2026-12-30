import json
import math
import os
import struct
import subprocess
import time
import wave

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "pazarlik")
TMP_DIR = os.path.join(OUT_DIR, "_tmp")
os.makedirs(TMP_DIR, exist_ok=True)

HUSS_SRC = r"C:\Users\kaana\.gemini\antigravity\scratch\audio-master\huss_huss_huss.ogg"
HB_DIR = os.path.join(ROOT, "public", "audio", "height_bank")
V11_DIR = os.path.join(ROOT, "public", "audio", "memes_v11")

VO_LINES = [
    ("vo_01", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Bu kasabada herkes her şeyle pazarlık yapıyor. Ben hariç."),
    ("vo_02", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Komşu Berke yerçekimiyle pazarlık yapıp yarı fiyatına havada uçtu."),
    ("vo_03", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Gül Teyze güneşle pazarlık etti, gece saat üçte güneş açtı."),
    ("vo_04", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Muhtar Remzi pazarlık ederken kasabayı güvercine sattı."),
    ("vo_05", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Ben mi? Pazarlık yapmam. Etiket neyse onu öder, kilitlenirim."),
    ("vo_06", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Sıfır pazarlık, saf odak. Çayımı zamlı fiyattan içip kitap okuyorum."),
    ("vo_07", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Papyonlu güvercinle sabit fiyattan satranç oynuyorum."),
    ("vo_08a", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Berke güldü:"),
    ("vo_08b", "tr-TR-AhmetNeural", "+18%", "-4Hz", "berke",
     "Kanka, tam fiyat ödeyen enayidir!"),
    ("vo_09", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Sonra Berke oksijenle pazarlık yaptı. Hava bitti."),
    ("vo_10", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Artık kasabanın sabit fiyatlı kralıyım."),
    ("vo_11", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Tamam. Sadece şu çorap için bir kere pazarlık yapayım."),
    ("vo_12", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "İki saniye sonra pazarlık yüzünden evimi güvercine kaybettim."),
]


def run(cmd):
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if res.returncode != 0:
        raise RuntimeError(f"Command failed: {' '.join(cmd)}\n{res.stderr[-1000:]}")
    return res.stdout.strip()


def ffprobe_dur(path):
    return float(run([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path,
    ]))


def write_wav_mono(path, samples, sr=44100):
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        clamped = [max(-32767, min(32767, int(s * 32767.0))) for s in samples]
        wf.writeframes(struct.pack(f"<{len(clamped)}h", *clamped))


def synth_sfx():
    sr = 44100

    # 1. Rubber stamp thud (0.28s)
    dur = 0.28
    n = int(sr * dur)
    stamp = []
    for i in range(n):
        t = i / sr
        thump = math.sin(2 * math.pi * (140 * math.exp(-t * 18) + 48) * t) * math.exp(-t * 16)
        slap = math.sin(2 * math.pi * 420 * t) * math.exp(-t * 45) * 0.35
        stamp.append((thump * 0.85 + slap) * 0.55)
    raw_stamp = os.path.join(TMP_DIR, "raw_stamp.wav")
    write_wav_mono(raw_stamp, stamp, sr)
    run(["ffmpeg", "-y", "-i", raw_stamp, "-af", "lowpass=f=3200,volume=-8dB", os.path.join(OUT_DIR, "sfx_stamp.wav")])

    # 2. Sunrise / rooster-style warm chime (0.55s)
    dur = 0.55
    n = int(sr * dur)
    chime = []
    notes = [(0.0, 523.25), (0.10, 659.25), (0.20, 783.99), (0.30, 1046.5)]
    for i in range(n):
        t = i / sr
        val = 0.0
        for t0, freq in notes:
            if t >= t0:
                dt = t - t0
                val += math.sin(2 * math.pi * freq * dt) * math.exp(-dt * 9.0) * 0.35
        chime.append(val)
    raw_chime = os.path.join(TMP_DIR, "raw_chime.wav")
    write_wav_mono(raw_chime, chime, sr)
    run(["ffmpeg", "-y", "-i", raw_chime, "-af", "lowpass=f=4500,volume=-8dB", os.path.join(OUT_DIR, "sfx_sunrise_chime.wav")])

    # 3. Pigeon coo + chess clack (0.48s)
    dur = 0.48
    n = int(sr * dur)
    pigeon = []
    for i in range(n):
        t = i / sr
        # Soft warbling coo (0.0 - 0.28s)
        coo = 0.0
        if t < 0.28:
            f = 340 + 45 * math.sin(2 * math.pi * 16 * t)
            env = math.sin(math.pi * (t / 0.28))
            coo = math.sin(2 * math.pi * f * t) * env * 0.38
        # Crisp wooden chess piece clack at t=0.30s
        clack = 0.0
        if t >= 0.30:
            dt = t - 0.30
            clack = (math.sin(2 * math.pi * 920 * dt) * 0.5 + math.sin(2 * math.pi * 310 * dt) * 0.5) * math.exp(-dt * 55) * 0.75
        pigeon.append(coo + clack)
    raw_pigeon = os.path.join(TMP_DIR, "raw_pigeon.wav")
    write_wav_mono(raw_pigeon, pigeon, sr)
    run(["ffmpeg", "-y", "-i", raw_pigeon, "-af", "lowpass=f=3800,volume=-8dB", os.path.join(OUT_DIR, "sfx_pigeon_chess.wav")])

    # 4. Clean warm red game-show buzzer (0.45s, lowpassed so zero harshness)
    dur = 0.45
    n = int(sr * dur)
    buzzer = []
    for i in range(n):
        t = i / sr
        env = min(1.0, t / 0.015) * math.exp(-max(0.0, t - 0.12) * 5.0)
        # Warm two-tone saw-ish blend using odd harmonics only
        val = (
            math.sin(2 * math.pi * 135 * t) * 0.55
            + math.sin(2 * math.pi * 142 * t) * 0.45
            + math.sin(2 * math.pi * 270 * t) * 0.22
        ) * env * 0.42
        buzzer.append(val)
    raw_buzzer = os.path.join(TMP_DIR, "raw_buzzer.wav")
    write_wav_mono(raw_buzzer, buzzer, sr)
    run(["ffmpeg", "-y", "-i", raw_buzzer, "-af", "lowpass=f=1800,volume=-8dB", os.path.join(OUT_DIR, "sfx_buzzer.wav")])

    # 5. Fast bird wing-flap whoosh (0.45s)
    dur = 0.45
    n = int(sr * dur)
    wing = []
    seed = 12345
    for i in range(n):
        t = i / sr
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        noise = ((seed / 0x7FFFFFFF) * 2.0 - 1.0)
        # 3 rapid wing flaps
        flap = max(0.0, math.sin(2 * math.pi * 7.5 * t)) ** 2
        env = math.sin(math.pi * (t / dur))
        wing.append(noise * flap * env * 0.55)
    raw_wing = os.path.join(TMP_DIR, "raw_wing.wav")
    write_wav_mono(raw_wing, wing, sr)
    run(["ffmpeg", "-y", "-i", raw_wing, "-af", "bandpass=f=700:width_type=o:width=1.5,volume=-8dB", os.path.join(OUT_DIR, "sfx_wing_whoosh.wav")])

    # 6. Process HUSS! (huss_huss_huss.ogg trimmed to 0.80s, high-shelf -4 dB above 4kHz, -11 dB peak)
    run([
        "ffmpeg", "-y", "-i", HUSS_SRC,
        "-af", "atrim=0:0.80,afade=t=out:st=0.72:d=0.08,highshelf=f=4000:g=-4,alimiter=limit=0.2818",
        "-ar", "44100", "-ac", "1", os.path.join(OUT_DIR, "huss_080.wav"),
    ])

    # 7. Warm-EQ copies of existing SFX
    copies = [
        (os.path.join(HB_DIR, "sfx_chaching.wav"), "sfx_chaching.wav", "lowpass=f=5500,volume=-8dB"),
        (os.path.join(HB_DIR, "sfx_deflate.wav"), "sfx_deflate.wav", "lowpass=f=4500,volume=-8dB"),
        (os.path.join(V11_DIR, "vine_boom_heavy.wav"), "sfx_vine_boom.wav", "alimiter=limit=0.501"),
        (os.path.join(HB_DIR, "sfx_tap.wav"), "sfx_tap.wav", "lowpass=f=4500,volume=-8dB"),
        (os.path.join(V11_DIR, "record_scratch_clean.wav"), "sfx_scratch.wav", "lowpass=f=5000,volume=-8dB"),
        (os.path.join(HB_DIR, "sfx_wink_ding.wav"), "sfx_wink_ding.wav", "lowpass=f=5500,volume=-8dB"),
        (os.path.join(HB_DIR, "bgm_pizzicato.wav"), "bgm_pizzicato.wav", "anull"),
        (os.path.join(HB_DIR, "bgm_choir.wav"), "bgm_choir.wav", "anull"),
    ]
    for src, dst_name, af in copies:
        run(["ffmpeg", "-y", "-i", src, "-af", af, "-ar", "44100", "-ac", "1", os.path.join(OUT_DIR, dst_name)])


def main():
    print("Synthesizing & processing HUSS, BGM, and warm SFX...")
    synth_sfx()

    print("Generating Turkish TTS voiceover lines (tr-TR-AhmetNeural)...")
    results = []
    for vid, voice, rate, pitch, speaker, tts_text in VO_LINES:
        raw_mp3 = os.path.join(TMP_DIR, f"{vid}_raw.mp3")
        out_wav = os.path.join(OUT_DIR, f"{vid}.wav")
        last_err = None
        for attempt in range(4):
            try:
                run([
                    "edge-tts",
                    "--voice", voice,
                    f"--rate={rate}",
                    f"--pitch={pitch}",
                    "--text", tts_text,
                    "--write-media", raw_mp3,
                ])
                last_err = None
                break
            except Exception as e:
                last_err = e
                time.sleep(1.5 * (attempt + 1))
        if last_err is not None:
            raise last_err

        # Strip leading/trailing silence + tighten dead-air gaps > 50ms + punchy viral broadcast EQ (atempo=1.0)
        run([
            "ffmpeg", "-y", "-i", raw_mp3,
            "-af",
            "silenceremove=start_periods=1:start_duration=0.015:start_threshold=-42dB:"
            "stop_periods=-1:stop_duration=0.050:stop_threshold=-38dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.015:start_threshold=-42dB,areverse,"
            "highpass=f=100,equalizer=f=250:width_type=o:width=1.2:g=2.2,"
            "equalizer=f=3800:width_type=o:width=1.3:g=3.2,"
            "acompressor=threshold=-16dB:ratio=4.5:attack=2:release=40,dynaudnorm=p=0.93",
            "-ar", "44100", "-ac", "1", out_wav,
        ])
        dur = ffprobe_dur(out_wav)
        results.append({
            "id": vid,
            "speaker": speaker,
            "duration": round(dur, 4),
            "text": tts_text,
        })
        print(f"  {vid} ({speaker}): {dur:.3f}s -> {tts_text}")

    rms_map = {}
    for item in results:
        wav_path = os.path.join(OUT_DIR, f"{item['id']}.wav")
        with wave.open(wav_path, "rb") as wf:
            sr = wf.getframerate()
            n_frames = wf.getnframes()
            vals = struct.unpack(f"<{n_frames}h", wf.readframes(n_frames))
        spf = max(1, int(sr / 60))
        env = []
        peak = 1e-6
        for start in range(0, len(vals), spf):
            chunk = vals[start:start + spf]
            if not chunk:
                continue
            r = math.sqrt(sum((x / 32768.0) ** 2 for x in chunk) / len(chunk))
            env.append(r)
            if r > peak:
                peak = r
        rms_map[item["id"]] = [round(min(1.0, (x / peak) * 1.15), 3) for x in env]

    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f, ensure_ascii=False)
    with open(os.path.join(OUT_DIR, "vo_manifest.json"), "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    total_speech = sum(r["duration"] for r in results)
    print(f"DONE! Total pure speech: {total_speech:.2f}s across {len(results)} clips.")


if __name__ == "__main__":
    main()
