import asyncio
import json
import math
import os
import struct
import subprocess
import wave
import edge_tts

OUT_DIR = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\rainbow_town_v3"
HUSS_SRC = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\height_bank\huss_085.wav"
CLASSIC_SONG = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\intro_song.mp3"
os.makedirs(OUT_DIR, exist_ok=True)

VOICE = "en-US-AndrewMultilingualNeural"

# Cold-open event hook -> HUSS -> "Because in this town, everyone is gay!" -> Full city + Bar Street + Bodyguards!
# (id, speaker, rate, pitch, text, trailing_huss_count)
LINES = [
    (
        "vo_01",
        "mascot",
        "+30%",
        "+3Hz",
        "They literally knocked on my door to do my makeup and make me gay—I slammed it shut and said NO!",
        1,
    ),
    (
        "vo_02",
        "narrator",
        "+30%",
        "+4Hz",
        "Because in this town, literally everyone is gay!",
        0,
    ),
    (
        "vo_03",
        "narrator",
        "+30%",
        "+4Hz",
        "First stop Slay Cafe where every single table is packed with gym bros sipping pink iced lattes and rating pop albums before nine A.M.!",
        1,
    ),
    (
        "vo_04",
        "narrator",
        "+30%",
        "+4Hz",
        "Walk one block down and it is a whole street of gay bars! Rainbow Bar, Disco Lounge, Slay Club—packed with neon lights, velvet ropes, and huge bodyguards at every door!",
        2,
    ),
    (
        "vo_05",
        "narrator",
        "+30%",
        "+4Hz",
        "If your outfit does not match, the fashion police pull up in a disco cruiser, spin the mirror ball siren, and upgrade your whole fit right on the sidewalk!",
        1,
    ),
    (
        "vo_06",
        "narrator",
        "+30%",
        "+4Hz",
        "Even crossing the street is a full fashion runway with sidewalk judges holding up ten out of ten scorecards!",
        0,
    ),
    (
        "vo_07",
        "narrator",
        "+26%",
        "+2Hz",
        "Except me! I am still wearing the exact same plain grey hoodie every single day watching the neon bars glow from my window.",
        0,
    ),
    (
        "vo_08",
        "mascot",
        "+30%",
        "+3Hz",
        "They came back with free iced coffee for life and VIP entry past every single bodyguard—okay, fine, deal!",
        1,
    ),
    (
        "vo_09",
        "mascot",
        "+28%",
        "+4Hz",
        "Now catch me walking the rainbow runway every Friday night winning Best Dressed while the whole town goes wild!",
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
    # Normalize HUSS clip to 48kHz stereo clean crisp punch (~0.30s)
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
    print(f"HUSS_CLEAN: {huss_dur:.3f}s ({huss_frames}f)")

    meta = []
    huss_events = []
    cursor = 0

    for lid, speaker, rate, pitch, text, huss_count in LINES:
        mp3_path = os.path.join(OUT_DIR, f"{lid}_raw.mp3")
        wav_path = os.path.join(OUT_DIR, f"{lid}.wav")
        await synth_line(lid, VOICE, rate, pitch, text, mp3_path)

        # Strip leading, trailing, AND internal word pauses (>55ms) for fast viral delivery!
        af = (
            "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-40dB,"
            "silenceremove=stop_periods=-1:stop_duration=0.055:stop_threshold=-38dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.01:start_threshold=-40dB,areverse,"
            "atempo=1.08,"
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
                "file": f"audio/rainbow_town_v3/{lid}.wav",
                "durationSec": round(dur, 4),
                "frames60": f60,
                "startFrame": start_f,
                "endFrame": end_f,
                "text": text,
            }
        )
        print(f"{lid}: {dur:.3f}s ({f60}f) [{start_f}->{end_f}] {text}")
        cursor = end_f + 1

        # Add dedicated clean non-overlapping HUSS pockets right after punchlines!
        for hi in range(huss_count):
            h_start = cursor + 1
            h_end = h_start + huss_frames - 1
            huss_events.append({"startFrame": h_start, "endFrame": h_end, "afterLine": lid})
            print(f"  + HUSS #{hi+1} [{h_start}->{h_end}]")
            cursor = h_end + 1

    total_frames = cursor + 12
    total_sec = total_frames / 60.0
    print(f"TOTAL V3 DURATION: {total_frames} frames ({total_sec:.3f}s @ 60 FPS)")

    # Build ONE sample-accurate master VO + HUSS track (ZERO drift guaranteed!)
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

        # 60 FPS RMS lip-sync array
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

    vo_master_path = os.path.join(OUT_DIR, "vo_master_v3.wav")
    with wave.open(vo_master_path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        buf = bytearray()
        for i in range(total_samples):
            sl = int(max(-0.98, min(0.98, mix_l[i])) * 32767.0)
            sr_val = int(max(-0.98, min(0.98, mix_r[i])) * 32767.0)
            buf.extend(struct.pack("<hh", sl, sr_val))
        w.writeframes(buf)

    # Loop classic In This Town song cleanly to exact total_sec (never stops early!)
    classic_loop_wav = os.path.join(OUT_DIR, "classic_bgm_loop.wav")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-stream_loop",
            "-1",
            "-i",
            CLASSIC_SONG,
            "-t",
            f"{total_sec:.4f}",
            "-af",
            f"afade=t=in:st=0:d=0.05,afade=t=out:st={max(0, total_sec - 0.15):.4f}:d=0.15,loudnorm=I=-16:TP=-1.5:LRA=9",
            "-ar",
            "48000",
            "-ac",
            "2",
            classic_loop_wav,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    manifest_out = {
        "fps": 60,
        "totalFrames": total_frames,
        "totalSec": round(total_sec, 4),
        "lines": meta,
        "hussEvents": huss_events,
    }
    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest_out, f, indent=2)
    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f)
    print("RAINBOW_TOWN_V3_AUDIO_OK")


asyncio.run(main())
