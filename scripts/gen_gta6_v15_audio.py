import asyncio
import json
import math
import os
import struct
import subprocess
import wave
import edge_tts

OUT_DIR = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\gta6_v15"
HUSS_SRC = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\height_bank\huss_085.wav"
CLASSIC_SONG = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\intro_song.mp3"
PHONK_SRC = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\huss_phonk\huss_phonk_track.wav"
os.makedirs(OUT_DIR, exist_ok=True)

VOICE = "en-US-AndrewMultilingualNeural"

# (id, speaker, rate, pitch, atempo, caption_text, tts_text, huss_count)
LINES = [
    (
        "vo_01",
        "mascot",
        "+18%",
        "+3Hz",
        1.03,
        "I said GTA 6 looks mid and they literally fired a MISSILE at my house—HELP!",
        "I said GTA 6 looks mid, and they literally fired a MISSILE at my house—HELP!",
        1,
    ),
    (
        "vo_02",
        "narrator",
        "+22%",
        "+3Hz",
        1.04,
        "Because in this town, EVERYONE is playing GTA 6—except ME!",
        "Because in this town, EVERYONE is playing GTA 6—except ME!",
        0,
    ),
    (
        "vo_03",
        "narrator",
        "+26%",
        "+3Hz",
        1.06,
        "I walked into the game store for Mario Kart—they tackled me straight to the floor and jumped me with controllers!",
        "I walked into the game store for Mario Kart—they tackled me straight to the floor and jumped me with controllers!",
        1,
    ),
    (
        "vo_04",
        "narrator",
        "+28%",
        "+4Hz",
        1.07,
        "Nobody works, nobody sleeps—even my eighty-year-old grandma is running five-star police chases in her living room!",
        "Nobody works, nobody sleeps—even my eighty-year-old grandma is running five-star police chases in her living room!",
        1,
    ),
    (
        "vo_05",
        "narrator",
        "+22%",
        "+4Hz",
        1.04,
        "I called the cops for help, and the police pulled up playing GTA 6 on their dashboard yelling why aren't you online?!",
        "I called the cops for help, and the police pulled up playing GTA 6 on their dashboard yelling why aren't you online?!",
        2,
    ),
    (
        "vo_06",
        "mascot",
        "+26%",
        "+2Hz",
        1.06,
        "Fine! I ran home and tried installing it on my ten-year-old laptop—",
        "Fine! I ran home and tried installing it on my ten-year-old laptop—",
        0,
    ),
    (
        "vo_07",
        "narrator",
        "+28%",
        "+4Hz",
        1.07,
        "and it instantly turned into a jet engine and blasted straight through my roof!",
        "and it instantly turned into a jet engine and blasted straight through my roof!",
        1,
    ),
    (
        "vo_08",
        "mascot",
        "+26%",
        "+4Hz",
        1.06,
        "So the whole town bought me a brand new console—five minutes later I quit my job and I'm never going outside again!",
        "So the whole town bought me a brand new console—five minutes later I quit my job and I'm never going outside again!",
        1,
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
    cursor = 0

    for lid, speaker, rate, pitch, tempo, caption_text, tts_text, huss_count in LINES:
        mp3_path = os.path.join(OUT_DIR, f"{lid}_raw.mp3")
        wav_path = os.path.join(OUT_DIR, f"{lid}.wav")
        await synth_line(lid, VOICE, rate, pitch, tts_text, mp3_path)

        af = (
            "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-40dB,"
            "silenceremove=stop_periods=-1:stop_duration=0.052:stop_threshold=-38dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.01:start_threshold=-40dB,areverse,"
            f"atempo={tempo:.2f},"
            "highpass=f=85,equalizer=f=220:width_type=o:width=1.2:g=2.0,"
            "equalizer=f=3200:width_type=o:width=1.4:g=2.4,"
            "acompressor=threshold=-18dB:ratio=3:attack=4:release=55,"
            "loudnorm=I=-14:TP=-1.0:LRA=9"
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
                "file": f"audio/gta6_v15/{lid}.wav",
                "durationSec": round(dur, 4),
                "frames60": f60,
                "startFrame": start_f,
                "endFrame": end_f,
                "text": caption_text,
            }
        )
        print(f"{lid}: {dur:.3f}s ({f60}f) [{start_f}->{end_f}] {caption_text}")
        cursor = end_f + 1

        for hi in range(huss_count):
            h_start = cursor + 1
            h_end = h_start + huss_frames - 1
            huss_events.append({"startFrame": h_start, "endFrame": h_end, "afterLine": lid})
            print(f"  + HUSS #{hi+1} [{h_start}->{h_end}]")
            cursor = h_end + 1

    total_frames = cursor + 12
    total_sec = total_frames / 60.0
    print(f"TOTAL GTA 6 V15 DURATION: {total_frames} frames ({total_sec:.3f}s @ 60 FPS)")

    # Build sample-accurate vo_master.wav + RMS lip-sync array
    sr = 48000
    total_samples = int(round(total_sec * sr))
    mix_l = [0.0] * total_samples
    mix_r = [0.0] * total_samples
    rms_map = {}

    for item in meta:
        wp = os.path.join(OUT_DIR, f"{item['id']}.wav")
        _, l_ch, r_ch = read_wav_stereo_f32(wp)
        off = int(round((item["startFrame"] / 60.0) * sr))
        for i in range(len(l_ch)):
            idx = off + i
            if idx < total_samples:
                mix_l[idx] += l_ch[i]
                mix_r[idx] += r_ch[i]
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

    # ==================== CONTINUOUS BGM WITH MIDDLE HUSS PHONK DROP! ====================
    # Classic In This Town song runs in Scenes 1-2 & 5-6; HUSS PHONK slams cleanly in the middle
    # during Scene 3 (Grandma 5-Star RGB Cave) & Scene 4 (Police Pulling Up Playing GTA 6)!
    phonk_start_f = meta[3]["startFrame"]  # vo_04 start
    phonk_end_f = meta[5]["startFrame"]    # vo_06 start

    classic_loop_tmp = os.path.join(OUT_DIR, "_classic_tmp.wav")
    phonk_norm_tmp = os.path.join(OUT_DIR, "_phonk_tmp.wav")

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
            classic_loop_tmp,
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
            phonk_norm_tmp,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    _, cl_l, cl_r = read_wav_stereo_f32(classic_loop_tmp)
    _, ph_l, ph_r = read_wav_stereo_f32(phonk_norm_tmp)

    bgm_l = [0.0] * total_samples
    bgm_r = [0.0] * total_samples

    p_start_s = int(round((phonk_start_f / 60.0) * sr))
    p_end_s = int(round((phonk_end_f / 60.0) * sr))
    xfade_s = int(0.18 * sr)

    for i in range(total_samples):
        # Smooth crossfade factor (0 = classic BGM, 1 = HUSS PHONK!)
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

        w_classic = 1.0 - w_phonk
        # Align phonk sample 0 right at p_start_s - xfade_s so the drop starts right on the beat!
        p_idx = max(0, i - (p_start_s - xfade_s)) % len(ph_l)
        c_idx = i % len(cl_l)

        # Classic BGM at ~0.26, HUSS PHONK energetic at ~0.35 so beat slaps clearly under VO!
        bgm_l[i] = cl_l[c_idx] * (0.26 * w_classic) + ph_l[p_idx] * (0.35 * w_phonk)
        bgm_r[i] = cl_r[c_idx] * (0.26 * w_classic) + ph_r[p_idx] * (0.35 * w_phonk)

    bgm_master = os.path.join(OUT_DIR, "bgm_master.wav")
    write_wav_stereo_f32(bgm_master, sr, bgm_l, bgm_r)

    # Also compute per-frame phonk beat energy (0..1) so 3D RGB lights & camera pulse on the phonk beat!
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

    for tmp in (classic_loop_tmp, phonk_norm_tmp):
        if os.path.exists(tmp):
            os.remove(tmp)

    manifest = {
        "fps": 60,
        "totalFrames": total_frames,
        "totalSec": round(total_sec, 4),
        "phonkStartFrame": phonk_start_f,
        "phonkEndFrame": phonk_end_f,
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
    print("DONE! Generated vo_master.wav, bgm_master.wav, manifest.json, vo_rms.json, phonk_rms.json")


if __name__ == "__main__":
    asyncio.run(main())
