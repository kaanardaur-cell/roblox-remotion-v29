import asyncio
import json
import math
import os
import struct
import subprocess
import wave
import edge_tts

OUT_DIR = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\messi_vs_ronaldo_v16"
SIUUU_SRC = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\messi_town_v16\siuuu_real.wav"
HUSS_SRC = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\height_bank\huss_085.wav"
CLASSIC_SONG = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\intro_song.mp3"
PHONK_SRC = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\huss_phonk\huss_phonk_track.wav"
os.makedirs(OUT_DIR, exist_ok=True)

VOICE = "en-US-AndrewMultilingualNeural"

# (id, speaker, rate, pitch, atempo, caption_text, tts_text, post_tag)
# Zero clipping, consonant-safe silence trim, crystal-clear English, ZERO "aura"!
LINES = [
    (
        "vo_01",
        "mascot",
        "+20%",
        "+3Hz",
        1.03,
        "Like if you're Team Messi, follow if you're Team Ronaldo—because THIS town is about to start a WAR!",
        "Like if you're Team Messi, follow if you're Team Ronaldo—because THIS town is about to start a WAR!",
        "huss1",
    ),
    (
        "vo_02",
        "narrator",
        "+22%",
        "+3Hz",
        1.04,
        "Because in this town, EVERYONE is either a Messi fan or a Ronaldo fan—and they NEVER stop fighting!",
        "Because in this town, EVERYONE is either a Messi fan or a Ronaldo fan—and they NEVER stop fighting!",
        "none",
    ),
    (
        "vo_03",
        "narrator",
        "+22%",
        "+3Hz",
        1.04,
        "I walked into the barber shop and the Ronaldo barber threw a soccer ball at a Messi fan's head while six guys brawled with golden trophies!",
        "I walked into the barber shop, and the Ronaldo barber threw a soccer ball at a Messi fan's head while six guys brawled with golden trophies!",
        "huss1",
    ),
    (
        "vo_04",
        "narrator",
        "+22%",
        "+3Hz",
        1.04,
        "Half the street built a giant Messi World Cup statue, the other half built a giant Ronaldo statue, and now even the grandmas are throwing hands!",
        "Half the street built a giant Messi World Cup statue, the other half built a giant Ronaldo statue, and now even the grandmas are throwing hands!",
        "huss1",
    ),
    (
        "vo_05",
        "narrator",
        "+22%",
        "+3Hz",
        1.04,
        "Even the stadium turned into WWE—the referee tried giving EVERYONE a red card and got dropkicked by BOTH teams at the exact same time!",
        "Even the stadium turned into WWE—the referee tried giving EVERYONE a red card and got dropkicked by BOTH teams at the exact same time!",
        "huss2",
    ),
    (
        "vo_06",
        "mascot",
        "+20%",
        "+3Hz",
        1.03,
        "Everyone asked me who's the real GOAT—I just hit ONE celebration and watched the whole town destroy itself!",
        "Everyone asked me who's the real GOAT—I just hit ONE celebration and watched the whole town destroy itself!",
        "siuuu",
    ),
    (
        "vo_07",
        "mascot",
        "+20%",
        "+4Hz",
        1.03,
        "Like for Messi, follow for Ronaldo—let's see who wins the war!",
        "Like for Messi, follow for Ronaldo—let's see who wins the war!",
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
        lv = max(-0.96, min(0.96, left[i]))
        rv = max(-0.96, min(0.96, right[i]))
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
    siuuu_clean = os.path.join(OUT_DIR, "siuuu_clean.wav")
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
            siuuu_clean,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    siuuu_dur = probe_duration(siuuu_clean)
    siuuu_frames = int(math.ceil(siuuu_dur * 60))

    huss_clean = os.path.join(OUT_DIR, "huss_clean.wav")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            HUSS_SRC,
            "-af",
            "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-44dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.01:start_threshold=-44dB,areverse,"
            "loudnorm=I=-15:TP=-1.5:LRA=8",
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
    cursor = 0

    for lid, speaker, rate, pitch, tempo, caption_text, tts_text, post_tag in LINES:
        mp3_path = os.path.join(OUT_DIR, f"{lid}_raw.mp3")
        wav_path = os.path.join(OUT_DIR, f"{lid}.wav")
        await synth_line(lid, VOICE, rate, pitch, tts_text, mp3_path)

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
                "file": f"audio/messi_vs_ronaldo_v16/{lid}.wav",
                "durationSec": round(dur, 4),
                "frames60": f60,
                "startFrame": start_f,
                "endFrame": end_f,
                "text": caption_text,
            }
        )
        print(f"{lid}: {dur:.3f}s ({f60}f) [{start_f}->{end_f}] {caption_text}")
        cursor = end_f + 1

        if post_tag in ("huss1", "huss2"):
            count = 1 if post_tag == "huss1" else 2
            for hi in range(count):
                h_start = cursor + 2
                h_end = h_start + huss_frames - 1
                huss_events.append({"startFrame": h_start, "endFrame": h_end, "afterLine": lid})
                print(f"  + HUSS #{hi+1} [{h_start}->{h_end}]")
                cursor = h_end + 2
        elif post_tag == "siuuu":
            s_start = cursor + 4
            s_end = s_start + siuuu_frames - 1
            siuuu_events.append({"startFrame": s_start, "endFrame": s_end, "label": "finale_siuuu"})
            meta.append(
                {
                    "id": "siuuu_final",
                    "speaker": "mascot",
                    "file": "audio/messi_vs_ronaldo_v16/siuuu_clean.wav",
                    "durationSec": round(siuuu_dur, 4),
                    "frames60": siuuu_frames,
                    "startFrame": s_start,
                    "endFrame": s_end,
                    "text": "SIIIUUU!!",
                }
            )
            print(f"  + REAL SIUUU [{s_start}->{s_end}]")
            cursor = s_end + 10

    total_frames = cursor + 18
    total_sec = total_frames / 60.0
    print(f"TOTAL MESSI VS RONALDO DURATION: {total_frames} frames ({total_sec:.3f}s @ 60 FPS)")

    sr = 48000
    total_samples = int(round(total_sec * sr))
    mix_l = [0.0] * total_samples
    mix_r = [0.0] * total_samples
    rms_map = {}

    for item in meta:
        wp = os.path.join(
            OUT_DIR,
            "siuuu_clean.wav" if item["id"].startswith("siuuu_") else f"{item['id']}.wav",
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
                mix_l[idx] += hl[i] * 0.82
                mix_r[idx] += hr[i] * 0.82

    vo_master = os.path.join(OUT_DIR, "vo_master.wav")
    write_wav_stereo_f32(vo_master, sr, mix_l, mix_r)

    # Continuous Classic "In This Town" BGM ONLY (NO phonk remix anywhere!)
    classic_tmp = os.path.join(OUT_DIR, "_classic_tmp.wav")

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

    _, cl_l, cl_r = read_wav_stereo_f32(classic_tmp)

    bgm_l = [0.0] * total_samples
    bgm_r = [0.0] * total_samples

    siuuu_ranges_s = [
        (int(round((ev["startFrame"] / 60.0) * sr)), int(round((ev["endFrame"] / 60.0) * sr)))
        for ev in siuuu_events
    ]

    for i in range(total_samples):
        siuuu_duck = 1.0
        for s0, s1 in siuuu_ranges_s:
            if s0 <= i <= s1:
                siuuu_duck = 0.42
                break

        c_idx = i % len(cl_l)
        bgm_l[i] = cl_l[c_idx] * 0.25 * siuuu_duck
        bgm_r[i] = cl_r[c_idx] * 0.25 * siuuu_duck

    bgm_master = os.path.join(OUT_DIR, "bgm_master.wav")
    write_wav_stereo_f32(bgm_master, sr, bgm_l, bgm_r)

    phonk_rms = [0.0] * total_frames

    if os.path.exists(classic_tmp):
        os.remove(classic_tmp)

    manifest = {
        "fps": 60,
        "totalFrames": total_frames,
        "totalSec": round(total_sec, 4),
        "phonkStartFrame": -1,
        "phonkEndFrame": -1,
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

    print("BGM MODE: 100% Classic Continuous In This Town Song (ZERO phonk remix!)")
    print("DONE! Generated Messi vs Ronaldo V16.6 audio assets.")


if __name__ == "__main__":
    asyncio.run(main())
