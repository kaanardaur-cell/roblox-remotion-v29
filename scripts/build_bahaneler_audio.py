import json
import math
import os
import struct
import subprocess
import time
import wave

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "bahaneler")
TMP_DIR = os.path.join(OUT_DIR, "_tmp")
os.makedirs(TMP_DIR, exist_ok=True)

VO_LINES = [
    ("vo_01", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Bu kasabada herkesin uydurduğu bahaneler anında gerçek oluyor. Ben hariç."),
    ("vo_02", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Komşu Kerem işe gitmemek için yolda dinozor var dedi, sokağa dev ti reks indi."),
    ("vo_03", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Zeynep Abla misafirden kaçmak için evim uçtu dedi, apartmanı bulutlara çıktı."),
    ("vo_04", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Berber Hüseyin telefonum denize düştü dedi, dükkanın ortasında okyanus açıldı."),
    ("vo_05", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Ben mi? Asla bahane uydurmam. İşim varsa giderim, kilitlenirim."),
    ("vo_06", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Sıfır yalan, saf dürüstlük. Yağmurda şemsiyesiz yürüyüp tam saatinde çayımı içiyorum."),
    ("vo_07", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Müdüre bile canım istemedi deyip gözümü kırpmadan selam veriyorum."),
    ("vo_08a", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Kerem güldü:"),
    ("vo_08b", "tr-TR-AhmetNeural", "+18%", "-4Hz", "kerem",
     "Kanka, dürüst yaşayan boşa yorulur!"),
    ("vo_09", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Sonra Kerem faturadan kaçmak için ben aslında yokum dedi. Anında silindi."),
    ("vo_10", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Artık kasabanın en dürüst kralıyım."),
    ("vo_11", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "Tamam. Sadece şu sıkıcı toplantıdan kaçmak için bir kere bahane uydurayım."),
    ("vo_12", "tr-TR-AhmetNeural", "+23%", "+14Hz", "narrator",
     "İki saniye sonra turuncu kedi güneş gözlüğü takıp arabamla önümden dirift attı."),
]

DISPLAY_TEXT = {
    "vo_01": "Bu kasabada herkesin uydurduğu bahaneler anında gerçek oluyor. Ben hariç.",
    "vo_02": "Komşu Kerem işe gitmemek için yolda dinozor var dedi, sokağa dev T-Rex indi.",
    "vo_03": "Zeynep Abla misafirden kaçmak için evim uçtu dedi, apartmanı bulutlara çıktı.",
    "vo_04": "Berber Hüseyin telefonum denize düştü dedi, dükkanın ortasında okyanus açıldı.",
    "vo_05": "Ben mi? Asla bahane uydurmam. İşim varsa giderim, kilitlenirim.",
    "vo_06": "Sıfır yalan, saf dürüstlük. Yağmurda şemsiyesiz yürüyüp tam saatinde çayımı içiyorum.",
    "vo_07": "Müdüre bile canım istemedi deyip gözümü kırpmadan selam veriyorum.",
    "vo_08a": "Kerem güldü:",
    "vo_08b": "Kanka, dürüst yaşayan boşa yorulur!",
    "vo_09": "Sonra Kerem faturadan kaçmak için ben aslında yokum dedi. Anında silindi.",
    "vo_10": "Artık kasabanın en dürüst kralıyım.",
    "vo_11": "Tamam. Sadece şu sıkıcı toplantıdan kaçmak için bir kere bahane uydurayım.",
    "vo_12": "İki saniye sonra turuncu kedi güneş gözlüğü takıp arabamla önümden drift attı.",
}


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


def main():
    print("Generating Turkish TTS voiceover lines for BuKasabadaBahaneler...")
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

        # Remove edge silence + long mid-sentence pauses (>=115ms at -46dB, NEVER chops consonants!) + viral EQ (atempo=1.0)
        run([
            "ffmpeg", "-y", "-i", raw_mp3,
            "-af",
            "silenceremove=start_periods=1:start_duration=0.015:start_threshold=-46dB:"
            "stop_periods=-1:stop_duration=0.115:stop_threshold=-46dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.015:start_threshold=-46dB,areverse,"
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
            "frames": math.ceil(dur * 60),
            "text": DISPLAY_TEXT[vid],
        })
        print(f"  {vid} ({speaker}): {dur:.3f}s ({math.ceil(dur * 60)}f) -> {DISPLAY_TEXT[vid]}")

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

    # Detect exact "Ben hariç." onset inside vo_01 (last clear valley before final ~35-55 frames)
    v1 = rms_map["vo_01"]
    n1 = len(v1)
    search_start = max(0, n1 - 65)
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
    print(f"DONE! Total pure speech: {total_speech:.2f}s across {len(results)} clips.")


if __name__ == "__main__":
    main()
