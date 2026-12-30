import json
import math
import os
import struct
import subprocess
import time
import wave

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "iss_gecmis")
TMP_DIR = os.path.join(OUT_DIR, "_tmp")
ISS_DIR = os.path.join(ROOT, "public", "audio", "iss_samples")
os.makedirs(TMP_DIR, exist_ok=True)

# 100% Native Turkish voice (ZERO "hariç -> haris" foreign accent bugs!)
# Fast viral Shorts energy (+25% rate, +6Hz bright youthful pitch — NO piercing +14Hz screech!)
NARRATOR_VOICE = ("tr-TR-AhmetNeural", "+25%", "+6Hz")
KEREM_VOICE = ("tr-TR-AhmetNeural", "+20%", "-6Hz")

ISS_SOURCES = {
    "issSingle": (os.path.join(ISS_DIR, "iss_pro_1_sesli.wav"), 0.36),
    "issDouble": (os.path.join(ISS_DIR, "iss_pro_3_ikili_yilan.wav"), 0.48),
    "issTriple": (os.path.join(ISS_DIR, "iss_2_uclu_klasik.wav"), 0.56),
    "issTripleHype": (os.path.join(ISS_DIR, "iss_3_uclu_meme_hype.wav"), 0.62),
}

VO_SPECS = [
    (
        "vo_01", "narrator", NARRATOR_VOICE,
        [("tts", "Bu kasabada her"), ("sfx", "issSingle"), ("tts", "sesi dünyayı yüzlerce yıl geçmişe götürüyor. Ben hariç.")],
        "Bu kasabada her ISSS sesi dünyayı yüzlerce yıl geçmişe götürüyor. Ben hariç.",
    ),
    (
        "vo_02", "narrator", NARRATOR_VOICE,
        [("tts", "Komşu Mert sıcak kahvesini höpürdetip yanlışlıkla bir"), ("sfx", "issSingle"), ("tts", "yaptı.")],
        "Komşu Mert sıcak kahvesini höpürdetip yanlışlıkla bir ISSS yaptı.",
    ),
    (
        "vo_03", "narrator", NARRATOR_VOICE,
        [("tts", "Sokağın ortasında Osmanlı pazarı açıldı, baharatçılar ve kavuklu dedeler etrafımızı sardı.")],
        "Sokağın ortasında Osmanlı pazarı açıldı, baharatçılar ve kavuklu dedeler etrafımızı sardı.",
    ),
    (
        "vo_04", "narrator", NARRATOR_VOICE,
        [("tts", "Zeynep Teyze çayını üflerken bir"), ("sfx", "issDouble"), ("tts", "daha kaçırdı, mahalle komple Antik Mısır piramitlerine ışınlandı.")],
        "Zeynep Teyze çayını üflerken bir ISS ISS daha kaçırdı, mahalle komple Antik Mısır piramitlerine ışınlandı.",
    ),
    (
        "vo_05", "narrator", NARRATOR_VOICE,
        [("tts", "Kerem şov yapmak için üçlü"), ("sfx", "issTriple"), ("tts", "bastı, sokağı dev ti reksler ve patlayan volkanlar bastı.")],
        "Kerem şov yapmak için üçlü ISS bastı, sokağı dev T-Rexler ve patlayan volkanlar bastı.",
    ),
    (
        "vo_06", "narrator", NARRATOR_VOICE,
        [("tts", "Ben mi? Ağzımdan tek bir"), ("sfx", "issSingle"), ("tts", "çıkmaz. Herkes dinozordan kaçarken ben iki bin yirmi altıda sessizce çayımı içiyorum.")],
        "Ben mi? Ağzımdan tek bir ISSS çıkmaz. Herkes dinozordan kaçarken ben 2026da sessizce çayımı içiyorum.",
    ),
    (
        "vo_07a", "narrator", NARRATOR_VOICE,
        [("tts", "Kerem güldü:")],
        "Kerem güldü:",
    ),
    (
        "vo_07b", "kerem", KEREM_VOICE,
        [("tts", "Kanka, geçmişe gitmeden tarih öğrenilmez!")],
        "Kanka, geçmişe gitmeden tarih öğrenilmez!",
    ),
    (
        "vo_08", "narrator", NARRATOR_VOICE,
        [("tts", "Sonra Kerem dev bir üçlü"), ("sfx", "issTripleHype"), ("tts", "patlattı, dünya daha oluşmadan boş uzayda tek başına kaldı.")],
        "Sonra Kerem dev bir üçlü ISSSS patlattı, dünya daha oluşmadan boş uzayda tek başına kaldı.",
    ),
    (
        "vo_09", "narrator", NARRATOR_VOICE,
        [("tts", "Artık iki bin yirmi altının tek ve sessiz kralıyım.")],
        "Artık 2026nın tek ve sessiz kralıyım.",
    ),
    (
        "vo_10", "narrator", NARRATOR_VOICE,
        [("tts", "Tamam. Sadece şu kaynar çaydan küçük bir yudum alayım, hiç ses çıkarmam.")],
        "Tamam. Sadece şu kaynar çaydan küçük bir yudum alayım, hiç ses çıkarmam.",
    ),
    (
        "vo_11", "narrator", NARRATOR_VOICE,
        [("tts", "Ağzımdan yanlışlıkla tek bir"), ("sfx", "issSingle"), ("tts", "kaçtı. İki saniye sonra Osmanlı pazarında fesli ti rekse çay satarken buldum kendimi.")],
        "Ağzımdan yanlışlıkla tek bir ISSS kaçtı. İki saniye sonra Osmanlı pazarında fesli T-Rexe çay satarken buldum kendimi.",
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


def make_silence_pad(dur_sec=0.025):
    pad_wav = os.path.join(TMP_DIR, "pad_25ms.wav")
    run([
        "ffmpeg", "-y", "-f", "lavfi", "-i", f"anullsrc=r=44100:cl=mono:d={dur_sec}",
        "-c:a", "pcm_s16le", pad_wav,
    ])
    return pad_wav, ffprobe_dur(pad_wav)


def prepare_inline_sfx():
    prepared = {}
    for key, (src, max_dur) in ISS_SOURCES.items():
        dst = os.path.join(TMP_DIR, f"inline_{key}.wav")
        run([
            "ffmpeg", "-y", "-i", src,
            "-af",
            f"silenceremove=start_periods=1:start_duration=0.01:start_threshold=-46dB,"
            f"atrim=0:{max_dur},"
            f"afade=t=in:st=0:d=0.015,"
            f"afade=t=out:st={max(0.05, max_dur - 0.025):.3f}:d=0.025,"
            f"highshelf=f=4200:g=-2.5,volume=0.88,alimiter=limit=0.89",
            "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", dst,
        ])
        prepared[key] = (dst, ffprobe_dur(dst))
        print(f"  Inline SFX {key}: {prepared[key][1]:.3f}s")
    return prepared


def synth_tts_part(out_wav, voice, rate, pitch, text):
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

    # Warm, de-harshed native Turkish viral EQ (NO piercing 3.8kHz spike!) + micro-fade in/out
    tmp_eq = out_wav.replace(".wav", "_eq.wav")
    run([
        "ffmpeg", "-y", "-i", raw_mp3,
        "-af",
        "silenceremove=start_periods=1:start_duration=0.015:start_threshold=-46dB:"
        "stop_periods=-1:stop_duration=0.120:stop_threshold=-46dB,"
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
        "-af", f"afade=t=in:st=0:d=0.015,afade=t=out:st={fade_out_st:.3f}:d=0.015",
        "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", out_wav,
    ])
    return ffprobe_dur(out_wav)


def main():
    print("Preparing silence pad & glitch-free inline ISS! SFX...")
    pad_wav, pad_dur = make_silence_pad(0.025)
    inline_sfx = prepare_inline_sfx()

    print("Generating 100% Native Turkish viral VO (tr-TR-AhmetNeural +25% / +6Hz, warm de-harshed EQ)...")
    results = []
    for vid, speaker, (voice, rate, pitch), parts, display_text in VO_SPECS:
        part_files = []
        sfx_offsets = []
        cursor_sec = 0.0
        for idx, (ptype, val) in enumerate(parts):
            if idx > 0:
                part_files.append(pad_wav)
                cursor_sec += pad_dur
            if ptype == "tts":
                p_wav = os.path.join(TMP_DIR, f"{vid}_p{idx}.wav")
                p_dur = synth_tts_part(p_wav, voice, rate, pitch, val)
                part_files.append(p_wav)
                cursor_sec += p_dur
            else:
                s_wav, s_dur = inline_sfx[val]
                sfx_offsets.append({
                    "kind": val,
                    "localStartSec": round(cursor_sec, 4),
                    "localStartFrame": round(cursor_sec * 60),
                    "durationFrames": math.ceil(s_dur * 60),
                })
                part_files.append(s_wav)
                cursor_sec += s_dur

        out_wav = os.path.join(OUT_DIR, f"{vid}.wav")
        if len(part_files) == 1:
            run(["ffmpeg", "-y", "-i", part_files[0], "-af", "alimiter=limit=0.89", "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", out_wav])
        else:
            inputs = []
            for pf in part_files:
                inputs.extend(["-i", pf])
            concat_spec = "".join(f"[{i}:a]" for i in range(len(part_files))) + f"concat=n={len(part_files)}:v=0:a=1[cat];[cat]alimiter=limit=0.89[out]"
            run(["ffmpeg", "-y"] + inputs + ["-filter_complex", concat_spec, "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", out_wav])

        dur = ffprobe_dur(out_wav)
        results.append({
            "id": vid,
            "speaker": speaker,
            "duration": round(dur, 4),
            "frames": math.ceil(dur * 60),
            "text": display_text,
            "inlineSfx": sfx_offsets,
        })
        sfx_str = ", ".join(f"{s['kind']}@{s['localStartFrame']}f" for s in sfx_offsets)
        print(f"  {vid} ({speaker}): {dur:.3f}s ({math.ceil(dur * 60)}f) [{sfx_str}] -> {display_text}")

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
    search_start = max(0, n1 - 70)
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
    print(f"DONE! Total speech+inline-ISS: {total_speech:.2f}s across {len(results)} clips.")


if __name__ == "__main__":
    main()
