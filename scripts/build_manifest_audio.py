import json
import math
import os
import struct
import subprocess
import time
import wave
import numpy as np

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "manifest_town")
TMP_DIR = os.path.join(OUT_DIR, "_tmp")
HUSS_SRC = os.path.join(ROOT, "public", "audio", "height_bank", "huss_085.wav")
os.makedirs(TMP_DIR, exist_ok=True)

NARRATOR_VOICE = ("tr-TR-AhmetNeural", "+36%", "+7Hz")
ARDA_VOICE = ("tr-TR-AhmetNeural", "+30%", "-5Hz")

VO_SPECS = [
    (
        "vo_01", "narrator", NARRATOR_VOICE,
        "Bu kasabada herkes yirmi dört saat Manifest dinleyip koreografi yapıyor. Ben hariç.",
        "Bu kasabada herkes 24 saat Manifest dinleyip koreografi yapıyor. Ben hariç.",
    ),
    (
        "vo_02", "narrator", NARRATOR_VOICE,
        "Komşu Berk yeşil ışıkta arabanın üstüne çıkıp nakaratta koreografi patlattı, trafik kilitlendi.",
        "Komşu Berk yeşil ışıkta arabanın üstüne çıkıp nakaratta koreografi patlattı, trafik kilitlendi.",
    ),
    (
        "vo_03", "narrator", NARRATOR_VOICE,
        "Gül Teyze pazarda dev hoparlör açtı, domatesler bile ritimle dans etmeye başladı.",
        "Gül Teyze pazarda dev hoparlör açtı, domatesler bile ritimle dans etmeye başladı.",
    ),
    (
        "vo_04", "narrator", NARRATOR_VOICE,
        "Muhtar Remzi belediye hoparlöründen konser verdi, papyonlu güvercin sahnede moonwalk yaptı.",
        "Muhtar Remzi belediye hoparlöründen konser verdi, papyonlu güvercin sahnede moonwalk yaptı.",
    ),
    (
        "vo_05", "narrator", NARRATOR_VOICE,
        "Ben mi? Kulaklığımı takarım, sıfır dans, sıfır gürültü, sadece çay ve huzur.",
        "Ben mi? Kulaklığımı takarım, sıfır dans, sıfır gürültü, sadece çay ve huzur.",
    ),
    (
        "vo_06a", "narrator", NARRATOR_VOICE,
        "Arda güldü:",
        "Arda güldü:",
    ),
    (
        "vo_06b", "arda", ARDA_VOICE,
        "Kanka, bütün kasaba koreografiyi ezberledi, sen hala taş devrinde sessizce çay içiyorsun!",
        "Kanka, bütün kasaba koreografiyi ezberledi, sen hâlâ taş devrinde sessizce çay içiyorsun!",
    ),
    (
        "vo_07", "narrator", NARRATOR_VOICE,
        "Sonra Arda son seste üçlü koreografi denedi, dönmekten pembe hortuma dönüşüp uzaya uçtu.",
        "Sonra Arda son seste üçlü koreografi denedi, dönmekten pembe hortuma dönüşüp uzaya uçtu.",
    ),
    (
        "vo_08", "narrator", NARRATOR_VOICE,
        "Artık bu kasabada dans etmeyen tek normal insan benim.",
        "Artık bu kasabada dans etmeyen tek normal insan benim.",
    ),
    (
        "vo_09", "narrator", NARRATOR_VOICE,
        "Tamam. Sadece bir saniyeliğine kulaklığı çıkarayım, sanki ne olacak?",
        "Tamam. Sadece bir saniyeliğine kulaklığı çıkarayım, sanki ne olacak?",
    ),
    (
        "vo_10", "narrator", NARRATOR_VOICE,
        "İki saniye sonra ayağım kendiliğinden oynadı, papyonlu güvercinle meydanda baş dansçı oldum.",
        "2 saniye sonra ayağım kendiliğinden oynadı, papyonlu güvercinle meydanda baş dansçı oldum.",
    ),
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


def prepare_huss_sfx():
    for key, max_dur, gain in [("huss_058", 0.58, 0.92), ("huss_068", 0.68, 0.98)]:
        dst = os.path.join(OUT_DIR, f"{key}.wav")
        run([
            "ffmpeg", "-y", "-i", HUSS_SRC,
            "-af",
            f"silenceremove=start_periods=1:start_duration=0.01:start_threshold=-46dB,"
            f"atrim=0:{max_dur},"
            f"afade=t=in:st=0:d=0.015,"
            f"afade=t=out:st={max(0.05, max_dur - 0.03):.3f}:d=0.03,"
            f"highshelf=f=4000:g=-3.5,volume={gain:.2f},alimiter=limit=0.89",
            "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", dst,
        ])
        print(f"  Prepared {key}.wav: {ffprobe_dur(dst):.3f}s")


def synth_pop_idol_bgm(out_wav, total_sec=50.0):
    """Synthesize a clean, punchy 126 BPM Pop-Idol Dance track (four-on-the-floor kick, bouncy synth bass, warm chord stabs, sparkle arp)."""
    sr = 44100
    n = int(total_sec * sr)
    t = np.arange(n, dtype=np.float32) / sr
    bpm = 126.0
    beat_dur = 60.0 / bpm
    step_dur = beat_dur / 4.0  # 16th note

    # Progression: Fmaj7 - G6 - Em7 - Am7 (classic infectious idol pop!)
    chords = [
        [174.61, 220.00, 261.63, 329.63],  # Fmaj7
        [196.00, 246.94, 293.66, 329.63],  # G6
        [164.81, 196.00, 246.94, 293.66],  # Em7
        [220.00, 261.63, 329.63, 392.00],  # Am7
    ]
    bass_roots = [87.31, 98.00, 82.41, 110.00]

    left = np.zeros(n, dtype=np.float32)
    right = np.zeros(n, dtype=np.float32)

    total_steps = int(total_sec / step_dur)
    rng = np.random.default_rng(42)

    for s in range(total_steps):
        s0 = int(s * step_dur * sr)
        if s0 >= n:
            break
        bar_idx = (s // 16) % 4
        step_in_bar = s % 16

        # 1. Punchy 4-on-the-floor Kick on 0, 4, 8, 12
        if step_in_bar % 4 == 0:
            klen = min(n - s0, int(0.18 * sr))
            kt = np.arange(klen, dtype=np.float32) / sr
            freq = 48.0 + 115.0 * np.exp(-kt * 32.0)
            phase = 2.0 * np.pi * np.cumsum(freq) / sr
            kick = np.sin(phase) * np.exp(-kt * 16.0) * 0.65
            left[s0:s0 + klen] += kick
            right[s0:s0 + klen] += kick

        # 2. Crisp Pop Clap on 4, 12
        if step_in_bar in (4, 12):
            clen = min(n - s0, int(0.14 * sr))
            ct = np.arange(clen, dtype=np.float32) / sr
            noise = rng.standard_normal(clen).astype(np.float32)
            # Band-limited feel via simple difference smoothing
            clap = (noise - 0.45 * np.roll(noise, 1)) * np.exp(-ct * 26.0) * 0.24
            left[s0:s0 + clen] += clap
            right[s0:s0 + clen] += clap * 0.92

        # 3. Off-beat Crisp Hi-Hat on 2, 6, 10, 14
        if step_in_bar % 4 == 2:
            hlen = min(n - s0, int(0.06 * sr))
            ht = np.arange(hlen, dtype=np.float32) / sr
            hn = rng.standard_normal(hlen).astype(np.float32)
            hat = (hn - np.roll(hn, 1)) * np.exp(-ht * 55.0) * 0.14
            left[s0:s0 + hlen] += hat * 0.85
            right[s0:s0 + hlen] += hat

        # 4. Bouncy Synth Bass (octave groove)
        if step_in_bar in (0, 2, 3, 6, 8, 10, 11, 14):
            blen = min(n - s0, int(0.13 * sr))
            bt = np.arange(blen, dtype=np.float32) / sr
            f0 = bass_roots[bar_idx] * (2.0 if step_in_bar in (2, 10, 14) else 1.0)
            wave_b = (np.sin(2.0 * np.pi * f0 * bt) + 0.35 * np.sin(4.0 * np.pi * f0 * bt)) * np.exp(-bt * 18.0) * 0.28
            left[s0:s0 + blen] += wave_b
            right[s0:s0 + blen] += wave_b

        # 5. Bright Pop Synth Chord Stabs on 0, 3, 6, 10, 12
        if step_in_bar in (0, 3, 6, 10, 12):
            plen = min(n - s0, int(0.24 * sr))
            pt = np.arange(plen, dtype=np.float32) / sr
            stab = np.zeros(plen, dtype=np.float32)
            for cf in chords[bar_idx]:
                stab += np.sin(2.0 * np.pi * cf * pt) + 0.25 * np.sin(4.0 * np.pi * cf * pt)
            stab *= np.exp(-pt * 11.0) * 0.085
            left[s0:s0 + plen] += stab * 1.04
            right[s0:s0 + plen] += stab * 0.96

        # 6. Sparkling Idol Arp Melody every 2 steps
        if step_in_bar % 2 == 0:
            alen = min(n - s0, int(0.16 * sr))
            at = np.arange(alen, dtype=np.float32) / sr
            chord = chords[bar_idx]
            af = chord[(s // 2) % len(chord)] * 2.0
            arp = np.sin(2.0 * np.pi * af * at) * np.exp(-at * 15.0) * 0.09
            pan = 0.25 if (s % 4 == 0) else -0.25
            left[s0:s0 + alen] += arp * (1.0 - pan)
            right[s0:s0 + alen] += arp * (1.0 + pan)

    mix = np.stack([left, right], axis=1)
    peak = float(np.max(np.abs(mix)))
    if peak > 0.85:
        mix = mix * (0.85 / peak)

    raw_bgm = os.path.join(TMP_DIR, "bgm_raw.wav")
    with wave.open(raw_bgm, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes((np.clip(mix, -0.98, 0.98) * 32767).astype(np.int16).tobytes())

    run([
        "ffmpeg", "-y", "-i", raw_bgm,
        "-af", "highpass=f=35,lowpass=f=13500,acompressor=threshold=-14dB:ratio=2.5:attack=5:release=60,alimiter=limit=0.9",
        "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", out_wav,
    ])
    print(f"  Synthesized Pop-Idol BGM: {out_wav} ({ffprobe_dur(out_wav):.2f}s)")


def synth_tts(out_wav, voice, rate, pitch, text):
    raw_mp3 = out_wav.replace(".wav", "_raw.mp3")
    last_err = None
    for attempt in range(4):
        try:
            run([
                "edge-tts",
                "--voice", voice,
                f"--rate={rate}",
                f"--pitch={pitch}",
                "--text", text,
                "--write-media", raw_mp3,
            ])
            last_err = None
            break
        except Exception as e:
            last_err = e
            time.sleep(1.5 * (attempt + 1))
    if last_err is not None:
        raise last_err

    tmp_eq = out_wav.replace(".wav", "_eq.wav")
    run([
        "ffmpeg", "-y", "-i", raw_mp3,
        "-af",
        "silenceremove=start_periods=1:start_duration=0.015:start_threshold=-46dB:"
        "stop_periods=-1:stop_duration=0.115:stop_threshold=-46dB,"
        "areverse,silenceremove=start_periods=1:start_duration=0.015:start_threshold=-46dB,areverse,"
        "highpass=f=95,equalizer=f=240:width_type=o:width=1.2:g=2.0,"
        "equalizer=f=3500:width_type=o:width=1.2:g=-2.0,highshelf=f=5500:g=-2.5,"
        "acompressor=threshold=-17dB:ratio=3.5:attack=4:release=50,dynaudnorm=p=0.92",
        "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", tmp_eq,
    ])
    d = ffprobe_dur(tmp_eq)
    fade_out_st = max(0.02, d - 0.015)
    run([
        "ffmpeg", "-y", "-i", tmp_eq,
        "-af", f"afade=t=in:st=0:d=0.015,afade=t=out:st={fade_out_st:.3f}:d=0.015,alimiter=limit=0.89",
        "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", out_wav,
    ])
    return ffprobe_dur(out_wav)


def main():
    print("Preparing HUSS SFX & 126 BPM Pop-Idol BGM...")
    prepare_huss_sfx()
    synth_pop_idol_bgm(os.path.join(OUT_DIR, "bgm_manifest_pop.wav"), total_sec=50.0)

    print("Generating fast viral Turkish VO (tr-TR-AhmetNeural +36% / +7Hz)...")
    results = []
    for vid, speaker, (voice, rate, pitch), tts_text, display_text in VO_SPECS:
        out_wav = os.path.join(OUT_DIR, f"{vid}.wav")
        dur = synth_tts(out_wav, voice, rate, pitch, tts_text)
        results.append({
            "id": vid,
            "speaker": speaker,
            "duration": round(dur, 4),
            "frames": math.ceil(dur * 60),
            "text": display_text,
        })
        print(f"  {vid} ({speaker}): {dur:.3f}s ({math.ceil(dur * 60)}f) -> {display_text}")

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

    v1 = rms_map["vo_01"]
    n1 = len(v1)
    search_start = max(0, n1 - 70)
    search_end = max(search_start + 1, n1 - 20)
    min_idx = min(range(search_start, search_end), key=lambda idx: v1[idx])
    onset = min_idx + 1
    while onset < n1 - 1 and v1[onset] < 0.15:
        onset += 1
    print(f"  Detected 'Ben hariç.' local onset inside vo_01: frame {onset} / {n1}")

    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f, ensure_ascii=False)
    with open(os.path.join(OUT_DIR, "vo_manifest.json"), "w", encoding="utf-8") as f:
        json.dump({"lines": results, "vo01BenHaricLocalFrame": onset}, f, indent=2, ensure_ascii=False)

    print(f"DONE! Total speech: {sum(r['duration'] for r in results):.2f}s across {len(results)} clips.")


if __name__ == "__main__":
    main()
