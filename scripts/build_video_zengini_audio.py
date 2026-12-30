import json
import math
import os
import struct
import subprocess
import time
import wave

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "video_zengini")
TMP_DIR = os.path.join(OUT_DIR, "_tmp")
HUSS_SRC = os.path.join(ROOT, "public", "audio", "height_bank", "huss_085.wav")
os.makedirs(TMP_DIR, exist_ok=True)

# 100% Native Turkish viral voice (ZERO foreign accent bugs!)
# Snappier rapid-fire viral Shorts energy (+36% rate, +7Hz bright youthful pitch; Arda +30% / -5Hz)
NARRATOR_VOICE = ("tr-TR-AhmetNeural", "+36%", "+7Hz")
ARDA_VOICE = ("tr-TR-AhmetNeural", "+30%", "-5Hz")

VO_SPECS = [
    (
        "vo_01", "narrator", NARRATOR_VOICE,
        "Bu kasabada herkes 'Bu kasabada' videosu çekip milyonlar kazanıyor. Ben hariç.",
        "Bu kasabada herkes 'Bu kasabada' videosu çekip milyonlar kazanıyor. Ben hariç.",
    ),
    (
        "vo_02", "narrator", NARRATOR_VOICE,
        "Komşu Berk kamerayı yamuk bir patatese çevirip üç saniye video attı, ertesi gün altın villa dikti.",
        "Komşu Berk kamerayı yamuk bir patatese çevirip 3 saniye video attı, ertesi gün altın villa dikti.",
    ),
    (
        "vo_03", "narrator", NARRATOR_VOICE,
        "Gül Teyze tost makinesinden video yükledi, algoritmayı kırıp altın limuzin aldı.",
        "Gül Teyze tost makinesinden video yükledi, algoritmayı kırıp altın limuzin aldı.",
    ),
    (
        "vo_04", "narrator", NARRATOR_VOICE,
        "Muhtar Remzi papyonlu güvercini çekip attı, kasabaya altın helikopterle iniş yaptı.",
        "Muhtar Remzi papyonlu güvercini çekip attı, kasabaya altın helikopterle iniş yaptı.",
    ),
    (
        "vo_05", "narrator", NARRATOR_VOICE,
        "Ben mi? On dört saat üç boyutlu animasyon, ışık, ses, montaj yaparım.",
        "Ben mi? 14 saat 3D animasyon, ışık, ses, montaj yaparım.",
    ),
    (
        "vo_06", "narrator", NARRATOR_VOICE,
        "Sıfır ucuz numara, saf kalite. Param yok ama vizyonum var.",
        "Sıfır ucuz numara, saf kalite. Param yok ama vizyonum var.",
    ),
    (
        "vo_07a", "narrator", NARRATOR_VOICE,
        "Arda güldü:",
        "Arda güldü:",
    ),
    (
        "vo_07b", "arda", ARDA_VOICE,
        "Kanka, millet iki saniyelik video ile ada alıyor, sen hala kare kare render alıyorsun!",
        "Kanka, millet 2 saniyelik video ile ada alıyor, sen hâlâ kare kare render alıyorsun!",
    ),
    (
        "vo_08", "narrator", NARRATOR_VOICE,
        "Sonra Arda aynı anda on video atıp algoritmayı kandırmaya çalıştı. Hesabı sıfırlandı.",
        "Sonra Arda aynı anda 10 video atıp algoritmayı kandırmaya çalıştı. Hesabı sıfırlandı.",
    ),
    (
        "vo_09", "narrator", NARRATOR_VOICE,
        "Artık kasabanın tek gerçek içerik üreticisi benim.",
        "Artık kasabanın tek gerçek içerik üreticisi benim.",
    ),
    (
        "vo_10", "narrator", NARRATOR_VOICE,
        "Tamam. Sadece bir kere şu boş duvara bakıp 'Bu kasabada' videosu atayım, ne kaybederim?",
        "Tamam. Sadece bir kere şu boş duvara bakıp 'Bu kasabada' videosu atayım, ne kaybederim?",
    ),
    (
        "vo_11", "narrator", NARRATOR_VOICE,
        "İki saniye sonra benim videoyu kimse izlemedi, papyonlu güvercin boş duvarımı çekip elli milyon izlenmeyle bilgisayarımı aldı.",
        "2 saniye sonra benim videoyu kimse izlemedi, papyonlu güvercin boş duvarımı çekip 50 milyon izlenmeyle bilgisayarımı aldı.",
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
    # Clean trimmed HUSS! variants (snappy warm EQ, zero harshness, zero clipping)
    for key, max_dur, gain in [("huss_068", 0.58, 0.92), ("huss_078", 0.68, 0.98)]:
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

    # Warm, de-harshed native Turkish viral EQ + pause cleanup (-46dB / 115ms) + 15ms micro-fades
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
    print("Preparing HUSS SFX variants...")
    prepare_huss_sfx()

    print("Generating 100% Native Turkish viral VO (tr-TR-AhmetNeural +25% / +6Hz)...")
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

    # Compute 60fps RMS envelopes for clean lip-sync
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

    # Detect exact "Ben hariç." onset inside vo_01
    v1 = rms_map["vo_01"]
    n1 = len(v1)
    search_start = max(0, n1 - 75)
    search_end = max(search_start + 1, n1 - 24)
    min_idx = min(range(search_start, search_end), key=lambda idx: v1[idx])
    onset = min_idx + 1
    while onset < n1 - 1 and v1[onset] < 0.15:
        onset += 1
    print(f"  Detected 'Ben hariç.' local onset inside vo_01: frame {onset} / {n1}")

    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f, ensure_ascii=False)
    with open(os.path.join(OUT_DIR, "vo_manifest.json"), "w", encoding="utf-8") as f:
        json.dump({"lines": results, "vo01BenHaricLocalFrame": onset}, f, indent=2, ensure_ascii=False)

    total_speech = sum(r["duration"] for r in results)
    print(f"DONE! Total speech: {total_speech:.2f}s across {len(results)} clips.")


if __name__ == "__main__":
    main()
