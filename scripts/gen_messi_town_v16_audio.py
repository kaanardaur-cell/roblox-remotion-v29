import asyncio
import json
import math
import os
import struct
import subprocess
import wave
import edge_tts

OUT_DIR = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\messi_town_v16"
SIUUU_SRC = os.path.join(OUT_DIR, "siuuu_real.wav")
HUSS_SRC = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\height_bank\huss_085.wav"
CLASSIC_SONG = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\intro_song.mp3"
PHONK_SRC = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\huss_phonk\huss_phonk_track.wav"
os.makedirs(OUT_DIR, exist_ok=True)

VOICE = "en-US-AndrewMultilingualNeural"

# (id, speaker, rate, pitch, atempo, caption_text, tts_text, post_tag)
# post_tag: "none" | "huss1" | "huss2" | "siuuu"
LINES = [
    (
        "vo_01",
        "mascot",
        "+20%",
        "+3Hz",
        1.03,
        "I hit ONE Ronaldo celebration in the town square and now the ENTIRE town is attacking me—HELP!",
        "I hit ONE Ronaldo celebration in the town square, and now the ENTIRE town is attacking me—HELP!",
        "huss1",
    ),
    (
        "vo_02",
        "narrator",
        "+22%",
        "+3Hz",
        1.04,
        "Because in this town, EVERYONE is a Messi fan—except ME!",
        "Because in this town, EVERYONE is a Messi fan—except ME!",
        "none",
    ),
    (
        "vo_03",
        "narrator",
        "+22%",
        "+3Hz",
        1.04,
        "I went to the barber for a normal fade—he shaved number TEN into my head and five fans jumped me with golden trophies!",
        "I went to the barber for a normal fade, he shaved number TEN into my head, and five fans jumped me with golden trophies!",
        "huss1",
    ),
    (
        "vo_04",
        "narrator",
        "+22%",
        "+3Hz",
        1.04,
        "Every house is sky blue and white, and the mayor built a fifty-foot golden World Cup statue right in the road!",
        "Every house is sky blue and white, and the mayor built a fifty-foot golden World Cup statue right in the road!",
        "huss1",
    ),
    (
        "vo_05",
        "narrator",
        "+22%",
        "+3Hz",
        1.04,
        "They dragged me to the stadium and said if I mention Ronaldo one more time, I'm getting red-carded out of the country!",
        "They dragged me to the stadium and said if I mention Ronaldo one more time, I'm getting red-carded out of the country!",
        "huss2",
    ),
    (
        "vo_06",
        "mascot",
        "+20%",
        "+3Hz",
        1.03,
        "So I looked the whole stadium dead in the eyes, jumped in the air, and hit ONE MORE—",
        "So I looked the whole stadium dead in the eyes, jumped in the air, and hit ONE MORE!",
        "siuuu",
    ),
    (
        "vo_07",
        "mascot",
        "+20%",
        "+3Hz",
        1.03,
        "Now I'm getting jumped—comment if you're Team Ronaldo, subscribe if you're Team Messi!",
        "Now I'm getting jumped—comment if you're Team Ronaldo, subscribe if you're Team Messi!",
        "huss1",
    ),
]


def probe_duration(path: str) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            path,
        ],
        text=True,
    ).strip()
    return float(out)


def read_wav_stereo_f32(path: str):
    w = wave.open(path, "rb")
    sr = w.getframerate()
    ch = w.getnchannels()
    n = w.getnframes()
    raw = w.readframes(n)
    w.close()
    samples = struct.unpack("<" + "h" * (n * ch), raw)
    if ch == 2:
        left = [samples[i] / 32768.0 for i in range(0, len(samples), 2)]
        right = [samples[i + 1] / 32768.0 for i in range(0, len(samples), 2)]
    else:
        left = [s / 32768.0 for s in samples]
        right = list(left)
    return sr, left, right


def write_wav_stereo_f32(path: str, sr: int, left: list, right: list):
    pcm = bytearray(len(left) * 4)
    for i in range(len(left)):
        lv = max(-0.98, min(0.98, left[i]))
        rv = max(-0.98, min(0.98, right[i]))
        struct.pack_into("<hh", pcm, i * 4, int(lv * 32767.0), int(rv * 32767.0))
    w = wave.open(path, "wb")
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(sr)
    w.writeframes(pcm)
    w.close()


async def synth_line(lid: str, voice: str, rate: str, pitch: str, text: str, mp3_path: str):
    for attempt in range(6):
        try:
            comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch)
            await comm.save(mp3_path)
            if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 1000:
                return
        except Exception as exc:
            print(f"RETRY {lid} attempt {attempt + 1}: {exc}")
            await asyncio.sleep(1.5)
    raise RuntimeError(f"Failed to synthesize {lid}")


async def main():
    if not os.path.exists(SIUUU_SRC):
        raise FileNotFoundError(f"Missing real SIUUU wav at {SIUUU_SRC}")

    # Keep FULL uncut authentic SIUUU shout (1.88s) normalized cleanly with zero clipping & gentle tail fade!
    siuuu_punch = os.path.join(OUT_DIR, "siuuu_punch.wav")
    raw_siuuu_dur = probe_duration(SIUUU_SRC)
    fade_st = max(0.5, raw_siuuu_dur - 0.08)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            SIUUU_SRC,
            "-af",
            f"afade=t=out:st={fade_st:.3f}:d=0.08,loudnorm=I=-14.5:TP=-1.5:LRA=8",
            "-ar",
            "48000",
            "-ac",
            "2",
            siuuu_punch,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    siuuu_dur = probe_duration(siuuu_punch)
    siuuu_frames = int(math.ceil(siuuu_dur * 60))

    huss_clean = os.path.join(OUT_DIR, "huss_clean.wav")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            HUSS_SRC,
            "-af",
            "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-42dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.01:start_threshold=-42dB,areverse,"
            "loudnorm=I=-15:TP=-1.0:LRA=8",
            "-ar",
            "48000",
            "-ac",
            "2",
            huss_clean,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    huss_dur = probe_duration(huss_clean)
    huss_frames = int(math.ceil(huss_dur * 60))

    meta = []
    huss_events = []
    siuuu_events = []

    # OPENING HOOK RIGHT AT FRAME 0: REAL INTERNET "SIIIUUU!!"
    siuuu_events.append({"startFrame": 0, "endFrame": siuuu_frames - 1, "label": "opening"})
    meta.append(
        {
            "id": "siuuu_00",
            "speaker": "mascot",
            "file": "audio/messi_town_v16/siuuu_punch.wav",
            "durationSec": round(siuuu_dur, 4),
            "frames60": siuuu_frames,
            "startFrame": 0,
            "endFrame": siuuu_frames - 1,
            "text": "SIIIUUU!!",
        }
    )
    print(f"siuuu_00 (REAL INTERNET SIUUU): {siuuu_dur:.3f}s ({siuuu_frames}f) [0->{siuuu_frames - 1}]")
    cursor = siuuu_frames + 12  # clean 0.20s reaction/scratch beat before VO 1 (zero overlap!)

    for lid, speaker, rate, pitch, tempo, caption_text, tts_text, post_tag in LINES:
        mp3_path = os.path.join(OUT_DIR, f"{lid}_raw.mp3")
        wav_path = os.path.join(OUT_DIR, f"{lid}.wav")
        await synth_line(lid, VOICE, rate, pitch, tts_text, mp3_path)

        # Gentle consonant-safe silence trim (-46dB / 0.09s) so ZERO words or syllables ever clip!
        af = (
            "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-46dB,"
            "silenceremove=stop_periods=-1:stop_duration=0.09:stop_threshold=-45dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.01:start_threshold=-46dB,areverse,"
            f"atempo={tempo:.2f},"
            "highpass=f=85,equalizer=f=220:width_type=o:width=1.2:g=1.8,"
            "equalizer=f=3200:width_type=o:width=1.4:g=2.0,"
            "acompressor=threshold=-18dB:ratio=2.8:attack=5:release=60,"
            "loudnorm=I=-14.5:TP=-1.5:LRA=9"
        )
        subprocess.run(
            ["ffmpeg", "-y", "-i", mp3_path, "-af", af, "-ar", "48000", "-ac", "2", wav_path],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if os.path.exists(mp3_path):
            os.remove(mp3_path)

        dur = probe_duration(wav_path)
        f60 = int(math.ceil(dur * 60))
        start_f = cursor
        end_f = start_f + f60 - 1
        meta.append(
            {
                "id": lid,
                "speaker": speaker,
                "file": f"audio/messi_town_v16/{lid}.wav",
                "durationSec": round(dur, 4),
                "frames60": f60,
                "startFrame": start_f,
                "endFrame": end_f,
                "text": caption_text,
            }
        )
        print(f"{lid}: {dur:.3f}s ({f60}f) [{start_f}->{end_f}] {caption_text}")
        cursor = end_f + 1

        if post_tag == "huss1" or post_tag == "huss2":
            count = 1 if post_tag == "huss1" else 2
            for hi in range(count):
                h_start = cursor + 1
                h_end = h_start + huss_frames - 1
                huss_events.append({"startFrame": h_start, "endFrame": h_end, "afterLine": lid})
                print(f"  + HUSS #{hi+1} [{h_start}->{h_end}]")
                cursor = h_end + 1
        elif post_tag == "siuuu":
            s_start = cursor + 2
            s_end = s_start + siuuu_frames - 1
            siuuu_events.append({"startFrame": s_start, "endFrame": s_end, "label": "stadium_climax"})
            meta.append(
                {
                    "id": "siuuu_02",
                    "speaker": "mascot",
                    "file": "audio/messi_town_v16/siuuu_punch.wav",
                    "durationSec": round(siuuu_dur, 4),
                    "frames60": siuuu_frames,
                    "startFrame": s_start,
                    "endFrame": s_end,
                    "text": "SIIIUUU!!",
                }
            )
            print(f"  + REAL SIUUU #2 [{s_start}->{s_end}]")
            cursor = s_end + 4

    total_frames = cursor + 18
    total_sec = total_frames / 60.0
    print(f"TOTAL MESSI TOWN V16 DURATION: {total_frames} frames ({total_sec:.3f}s @ 60 FPS)")

    sr = 48000
    total_samples = int(round(total_sec * sr))
    mix_l = [0.0] * total_samples
    mix_r = [0.0] * total_samples
    rms_map = {}

    # Mix all VO + SIUUU clips cleanly into vo_master.wav
    for item in meta:
        wp = os.path.join(
            OUT_DIR,
            "siuuu_punch.wav" if item["id"].startswith("siuuu_") else f"{item['id']}.wav",
        )
        _, l_ch, r_ch = read_wav_stereo_f32(wp)
        gain = 0.92 if item["id"].startswith("siuuu_") else 0.95
        off = int(round((item["startFrame"] / 60.0) * sr))
        for i in range(len(l_ch)):
            idx = off + i
            if idx < total_samples:
                mix_l[idx] += l_ch[i] * gain
                mix_r[idx] += r_ch[i] * gain
        spf = sr / 60.0
        nframes = int(math.ceil(len(l_ch) / spf))
        vals = []
        for fidx in range(nframes):
            s0 = int(fidx * spf)
            s1 = min(len(l_ch), int((fidx + 1) * spf))
            if s1 <= s0:
                vals.append(0.0)
            else:
                r = math.sqrt(sum(((l_ch[k] + r_ch[k]) * 0.5) ** 2 for k in range(s0, s1)) / (s1 - s0))
                vals.append(round(min(1.0, r * 3.6), 3))
        rms_map[item["id"]] = vals

    _, hl, hr = read_wav_stereo_f32(huss_clean)
    for ev in huss_events:
        off = int(round((ev["startFrame"] / 60.0) * sr))
        for i in range(len(hl)):
            idx = off + i
            if idx < total_samples:
                mix_l[idx] += hl[i] * 0.85
                mix_r[idx] += hr[i] * 0.85

    vo_master = os.path.join(OUT_DIR, "vo_master.wav")
    write_wav_stereo_f32(vo_master, sr, mix_l, mix_r)

    # ==================== CONTINUOUS BGM: CLASSIC SONG + MIDDLE HUSS PHONK DROP! ====================
    # Phonk plays right in the middle during Scene 3 (50-Foot Golden World Cup Statue) & Scene 4 (Stadium Red Card)!
    by_id = {m["id"]: m for m in meta}
    phonk_start_f = by_id["vo_04"]["startFrame"]
    phonk_end_f = by_id["vo_06"]["startFrame"]

    classic_tmp = os.path.join(OUT_DIR, "_classic_tmp.wav")
    phonk_tmp = os.path.join(OUT_DIR, "_phonk_tmp.wav")

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-stream_loop",
            "-1",
            "-i",
            CLASSIC_SONG,
            "-t",
            f"{total_sec + 1.0:.3f}",
            "-af",
            "loudnorm=I=-16:TP=-1.5:LRA=8",
            "-ar",
            "48000",
            "-ac",
            "2",
            classic_tmp,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-stream_loop",
            "-1",
            "-i",
            PHONK_SRC,
            "-t",
            f"{total_sec + 1.0:.3f}",
            "-af",
            "loudnorm=I=-14:TP=-1.5:LRA=7",
            "-ar",
            "48000",
            "-ac",
            "2",
            phonk_tmp,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    _, cl_l, cl_r = read_wav_stereo_f32(classic_tmp)
    _, ph_l, ph_r = read_wav_stereo_f32(phonk_tmp)

    bgm_l = [0.0] * total_samples
    bgm_r = [0.0] * total_samples

    p_start_s = int(round((phonk_start_f / 60.0) * sr))
    p_end_s = int(round((phonk_end_f / 60.0) * sr))
    xfade_s = int(0.18 * sr)

    siuuu_ranges_s = [
        (int(round((ev["startFrame"] / 60.0) * sr)), int(round((ev["endFrame"] / 60.0) * sr)))
        for ev in siuuu_events
    ]

    for i in range(total_samples):
        if i < p_start_s - xfade_s:
            w_phonk = 0.0
        elif i < p_start_s:
            w_phonk = (i - (p_start_s - xfade_s)) / float(xfade_s)
        elif i < p_end_s - xfade_s:
            w_phonk = 1.0
        elif i < p_end_s:
            w_phonk = 1.0 - (i - (p_end_s - xfade_s)) / float(xfade_s)
        else:
            w_phonk = 0.0

        # Duck BGM gently during the two REAL SIUUU shouts so Ronaldo's voice rings crystal clear!
        siuuu_duck = 1.0
        for s0, s1 in siuuu_ranges_s:
            if s0 <= i <= s1:
                siuuu_duck = 0.42
                break

        w_classic = 1.0 - w_phonk
        p_idx = max(0, i - (p_start_s - xfade_s)) % len(ph_l)
        c_idx = i % len(cl_l)

        bgm_l[i] = (cl_l[c_idx] * (0.25 * w_classic) + ph_l[p_idx] * (0.34 * w_phonk)) * siuuu_duck
        bgm_r[i] = (cl_r[c_idx] * (0.25 * w_classic) + ph_r[p_idx] * (0.34 * w_phonk)) * siuuu_duck

    bgm_master = os.path.join(OUT_DIR, "bgm_master.wav")
    write_wav_stereo_f32(bgm_master, sr, bgm_l, bgm_r)

    phonk_rms = []
    spf = sr / 60.0
    for fidx in range(total_frames):
        if phonk_start_f <= fidx < phonk_end_f:
            s0 = int(fidx * spf)
            s1 = min(total_samples, int((fidx + 1) * spf))
            r = math.sqrt(sum(((bgm_l[k] + bgm_r[k]) * 0.5) ** 2 for k in range(s0, s1)) / max(1, s1 - s0))
            phonk_rms.append(round(min(1.0, r * 4.5), 3))
        else:
            phonk_rms.append(0.0)

    for tmp in (classic_tmp, phonk_tmp):
        if os.path.exists(tmp):
            os.remove(tmp)

    manifest = {
        "fps": 60,
        "totalFrames": total_frames,
        "totalSec": round(total_sec, 4),
        "phonkStartFrame": phonk_start_f,
        "phonkEndFrame": phonk_end_f,
        "siuuuEvents": siuuu_events,
        "lines": meta,
        "hussEvents": huss_events,
    }
    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f)
    with open(os.path.join(OUT_DIR, "phonk_rms.json"), "w", encoding="utf-8") as f:
        json.dump(phonk_rms, f)

    print(f"PHONK MIDDLE DROP: frames [{phonk_start_f} -> {phonk_end_f}] ({phonk_start_f/60:.2f}s -> {phonk_end_f/60:.2f}s)")
    print("DONE! Generated Messi Town V16 audio assets.")


if __name__ == "__main__":
    asyncio.run(main())
