import asyncio
import json
import math
import os
import shutil
import struct
import subprocess
import wave
import edge_tts

OUT_DIR = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\search_history_v18"
HUSS_TRIPLE_SRC = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\height_bank\huss_085.wav"
CLASSIC_SONG = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\intro_song.mp3"
COMBAT_SFX_SRC = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\messi_vs_ronaldo_v16"
os.makedirs(OUT_DIR, exist_ok=True)

VOICE = "en-US-AndrewMultilingualNeural"

# ULTRA-FAST VIRAL PACING (+26% to +28%, atempo 1.06, zero dead air!) & PEAK ABSURDITY!
# (id, speaker, rate, pitch, atempo, caption_text, tts_text, post_tag)
LINES = [
    (
        "vo_01",
        "mascot",
        "+26%",
        "+4Hz",
        1.06,
        "A 300-pound bodybuilder was crying in front of a DUCK—because his head literally said 'how to fight a duck and win'!",
        "A 300-pound bodybuilder was crying in front of a DUCK, because his head literally said: how to fight a duck and win!",
        "none",
    ),
    (
        "vo_02",
        "narrator",
        "+27%",
        "+4Hz",
        1.06,
        "Because in this town, your LAST Google search floats above your head 24/7—and you can NEVER delete it!",
        "Because in this town, your LAST Google search floats above your head 24/7—and you can NEVER delete it!",
        "huss_triple",
    ),
    (
        "vo_03",
        "narrator",
        "+27%",
        "+4Hz",
        1.06,
        "The sweetest grandma on my block searched 'how to hijack a nuclear submarine'—and the cop patrolling beside her searched 'how to arrest my own reflection'!",
        "The sweetest grandma on my block searched: how to hijack a nuclear submarine! And the cop patrolling beside her searched: how to arrest my own reflection!",
        "none",
    ),
    (
        "vo_04",
        "narrator",
        "+27%",
        "+4Hz",
        1.06,
        "My friend was at a fancy restaurant on a first date until his head updated LIVE to 'how to fake a heart attack to skip the $9,999 bill'!",
        "My friend was at a fancy restaurant on a first date, until his head updated LIVE to: how to fake a heart attack to skip the nine thousand dollar bill!",
        "huss_triple",
    ),
    (
        "vo_05",
        "mascot",
        "+26%",
        "+4Hz",
        1.06,
        "Thank god I'm smart—I ONLY search 'cute puppies'! Until my little brother stole my phone for ONE second!",
        "Thank god I'm smart—I ONLY search cute puppies! Until my little brother stole my phone for ONE second!",
        "huss_tap_combo",
    ),
    (
        "vo_06",
        "mascot",
        "+28%",
        "+6Hz",
        1.06,
        "Now the whole town is chasing me—and even the MAYOR is running WITH me!",
        "Now the whole town is chasing me—and even the MAYOR is running WITH me!",
        "huss_triple",
    ),
    (
        "vo_07",
        "mascot",
        "+24%",
        "+3Hz",
        1.05,
        "Be honest—what's floating above YOUR head right now?",
        "Be honest—what's floating above YOUR head right now?",
        "none",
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
    voices = [voice, voice, voice, voice, "en-US-ChristopherNeural", "en-US-GuyNeural"]
    for attempt in range(8):
        v = voices[min(attempt, len(voices) - 1)]
        try:
            comm = edge_tts.Communicate(text, voice=v, rate=rate, pitch=pitch)
            await comm.save(mp3_path)
            if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 1000:
                if v != voice:
                    print(f"NOTE {lid}: used fallback voice {v}")
                return
        except Exception as exc:
            wait_s = min(6.0, 2.0 + attempt * 0.8)
            print(f"RETRY {lid} attempt {attempt + 1} ({v}): {exc} -> sleeping {wait_s:.1f}s")
            await asyncio.sleep(wait_s)
    raise RuntimeError(f"Failed to synthesize {lid}")


async def main():
    slap_src = os.path.join(COMBAT_SFX_SRC, "sfx_slap_smack.wav")
    if os.path.exists(slap_src):
        shutil.copy2(slap_src, os.path.join(OUT_DIR, "sfx_slap_smack.wav"))

    huss_triple = os.path.join(OUT_DIR, "huss_triple_clean.wav")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            HUSS_TRIPLE_SRC,
            "-af",
            "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-28dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.01:start_threshold=-34dB,areverse,"
            "loudnorm=I=-13.5:TP=-1.5:LRA=6",
            "-ar",
            "48000",
            "-ac",
            "2",
            huss_triple,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    ht_dur = probe_duration(huss_triple)
    ht_frames = int(math.ceil(ht_dur * 60))

    _, htl_chk, _ = read_wav_stereo_f32(huss_triple)
    spf_chk = 48000.0 / 60.0
    fr_rms = []
    for fidx in range(ht_frames):
        s0, s1 = int(fidx * spf_chk), min(len(htl_chk), int((fidx + 1) * spf_chk))
        fr_rms.append(math.sqrt(sum(htl_chk[k] ** 2 for k in range(s0, s1)) / max(1, s1 - s0)))
    beat_offsets = []
    for fidx, rv in enumerate(fr_rms):
        if rv >= 0.10 and (not beat_offsets or fidx - beat_offsets[-1] >= 8):
            beat_offsets.append(fidx)
    while len(beat_offsets) < 3:
        beat_offsets.append(int(round(len(beat_offsets) * ht_frames / 3.0)))
    beat_offsets = beat_offsets[:3]

    meta = []
    huss_events = []
    tap_combo_event = None
    cursor = 0

    for lid, speaker, rate, pitch, tempo, caption_text, tts_text, post_tag in LINES:
        mp3_path = os.path.join(OUT_DIR, f"{lid}_raw.mp3")
        wav_path = os.path.join(OUT_DIR, f"{lid}_fast.wav")
        if not (os.path.exists(wav_path) and os.path.getsize(wav_path) > 15000):
            await synth_line(lid, VOICE, rate, pitch, tts_text, mp3_path)
            await asyncio.sleep(1.0)

            af = (
                "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-45dB,"
                "silenceremove=stop_periods=-1:stop_duration=0.07:stop_threshold=-44dB,"
                "areverse,silenceremove=start_periods=1:start_duration=0.01:start_threshold=-45dB,areverse,"
                f"atempo={tempo:.2f},"
                "highpass=f=85,equalizer=f=210:width_type=o:width=1.2:g=2.0,"
                "equalizer=f=3200:width_type=o:width=1.4:g=2.2,"
                "acompressor=threshold=-17dB:ratio=2.8:attack=5:release=55,"
                "loudnorm=I=-14.0:TP=-1.5:LRA=8"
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
                "file": f"audio/search_history_v18/{lid}_fast.wav",
                "durationSec": round(dur, 4),
                "frames60": f60,
                "startFrame": start_f,
                "endFrame": end_f,
                "text": caption_text,
            }
        )
        print(f"{lid}: {dur:.3f}s ({f60}f) [{start_f}->{end_f}] {caption_text}")
        cursor = end_f + 1

        if post_tag == "huss_triple":
            h_start = cursor + 2
            h_end = h_start + ht_frames - 1
            huss_events.append({"startFrame": h_start, "endFrame": h_end, "afterLine": lid})
            print(f"  + TRIPLE HUSS [{h_start}->{h_end}]")
            cursor = h_end + 3
        elif post_tag == "huss_tap_combo":
            h_start = cursor + 2
            h_end = h_start + ht_frames - 1
            huss_events.append({"startFrame": h_start, "endFrame": h_end, "afterLine": lid, "tapCombo": True})
            tap_beats = [h_start + b for b in beat_offsets]
            tap_combo_event = {
                "startFrame": h_start,
                "endFrame": h_end,
                "tapFrames": tap_beats,
                "fbiFlashFrame": h_end + 3,
                "mayorRevealFrame": h_end + 40,
                "mayorScratchFrame": h_end + 62,
            }
            print(f"  + BROTHER TAP TRIPLE-HUSS [{h_start}->{h_end}] beats={tap_beats}")
            cursor = h_end + 86
        else:
            cursor += 2

    total_frames = cursor + 24
    total_sec = total_frames / 60.0
    print(f"TOTAL FAST VIRAL SEARCH HISTORY DURATION: {total_frames} frames ({total_sec:.3f}s @ 60 FPS)")

    sr = 48000
    total_samples = int(round(total_sec * sr))
    mix_l = [0.0] * total_samples
    mix_r = [0.0] * total_samples
    rms_map = {}

    for item in meta:
        wp = os.path.join(OUT_DIR, f"{item['id']}_fast.wav")
        _, l_ch, r_ch = read_wav_stereo_f32(wp)
        gain = 0.96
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

    _, htl, htr = read_wav_stereo_f32(huss_triple)
    for ev in huss_events:
        off = int(round((ev["startFrame"] / 60.0) * sr))
        gain = 0.92 if ev.get("tapCombo") else 0.85
        for i in range(len(htl)):
            idx = off + i
            if idx < total_samples:
                mix_l[idx] += htl[i] * gain
                mix_r[idx] += htr[i] * gain

    vo_master = os.path.join(OUT_DIR, "vo_master.wav")
    write_wav_stereo_f32(vo_master, sr, mix_l, mix_r)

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

    duck_s0 = int(round((tap_combo_event["mayorScratchFrame"] / 60.0) * sr))
    duck_s1 = int(round(((tap_combo_event["mayorScratchFrame"] + 22) / 60.0) * sr))

    bgm_l = [0.0] * total_samples
    bgm_r = [0.0] * total_samples
    ncl = len(cl_l)
    for i in range(total_samples):
        duck = 0.15 if duck_s0 <= i <= duck_s1 else 1.0
        bgm_l[i] = cl_l[i % ncl] * 0.25 * duck
        bgm_r[i] = cl_r[i % ncl] * 0.25 * duck

    bgm_master = os.path.join(OUT_DIR, "bgm_master.wav")
    write_wav_stereo_f32(bgm_master, sr, bgm_l, bgm_r)
    if os.path.exists(classic_tmp):
        os.remove(classic_tmp)

    manifest = {
        "fps": 60,
        "totalFrames": total_frames,
        "totalSec": round(total_sec, 4),
        "lines": meta,
        "hussEvents": huss_events,
        "tapComboEvent": tap_combo_event,
    }
    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f)

    print("DONE! Generated FAST & ABSURD Search History V18.2 audio assets.")


if __name__ == "__main__":
    asyncio.run(main())
