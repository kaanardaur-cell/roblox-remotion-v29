import asyncio
import json
import math
import os
import shutil
import struct
import subprocess
import wave
import edge_tts

OUT_DIR = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\fighter_town_v17"
HUSS_TRIPLE_SRC = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\height_bank\huss_085.wav"
CLASSIC_SONG = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\intro_song.mp3"
COMBAT_SFX_SRC = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\messi_vs_ronaldo_v16"
os.makedirs(OUT_DIR, exist_ok=True)

VOICE = "en-US-AndrewMultilingualNeural"

# Expressive emphasis, dynamic pacing, crystal-clear "ass", ZERO "aura"!
# (id, speaker, rate, pitch, atempo, caption_text, tts_text, post_tag)
LINES = [
    (
        "vo_01",
        "mascot",
        "+16%",
        "+3Hz",
        1.02,
        "I was just walking with my girlfriend, when Mike Tyson slapped her ass—so I snapped!",
        "I was just walking with my girlfriend... when Mike Tyson walked right up, and SLAPPED her ass! So I snapped!",
        "huss_triple_punch_tyson",
    ),
    (
        "vo_02",
        "mascot",
        "+14%",
        "+1Hz",
        1.02,
        "He didn't even blink—he just smiled, knocked me out COLD in one hit, and carried my girl away!",
        "He didn't even blink! He just smiled at me... knocked me out COLD in ONE hit... and literally carried my girl away!",
        "none",
    ),
    (
        "vo_03",
        "narrator",
        "+16%",
        "+4Hz",
        1.03,
        "Because in this town, EVERYONE is a pro fighter—except me!",
        "Because in this town... EVERYONE is a pro fighter! Except me.",
        "huss1",
    ),
    (
        "vo_04",
        "narrator",
        "+16%",
        "+3Hz",
        1.02,
        "The next day I was walking with my grandma, and Conor McGregor strutted right up and slapped her ass!",
        "The next day, I was walking with my grandma... and Conor McGregor strutted right up, and SLAPPED her ass!",
        "huss_triple_punch_mcgregor",
    ),
    (
        "vo_05",
        "mascot",
        "+16%",
        "+4Hz",
        1.03,
        "Bro literally LAUGHED in my face and beat me up right in front of my grandma!",
        "Bro literally LAUGHED in my face... and beat me up right in front of my grandma!",
        "huss1",
    ),
    (
        "vo_06",
        "mascot",
        "+15%",
        "+2Hz",
        1.02,
        "So the next day I went out completely ALONE—then I saw Khamzat Chimaev staring straight at me...",
        "So the next day, I went out completely ALONE... until I saw Khamzat Chimaev staring straight at me...",
        "pause_freeze",
    ),
    (
        "vo_07",
        "mascot",
        "+24%",
        "+7Hz",
        1.04,
        "YEAH NOPE, I'M OUT!!",
        "YEAH NOPE! I'M OUT!!",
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
    for sfx_name in (
        "sfx_punch_heavy.wav",
        "sfx_slap_smack.wav",
        "sfx_whoosh_swing.wav",
        "sfx_double_kick_ko.wav",
    ):
        src_p = os.path.join(COMBAT_SFX_SRC, sfx_name)
        dst_p = os.path.join(OUT_DIR, sfx_name)
        if os.path.exists(src_p):
            shutil.copy2(src_p, dst_p)

    # ORIGINAL ICONIC TRIPLE "HUSS HUSS HUSS!" (huss_085.wav, trimmed tightly at -30dB start so HUSS #1 hits on frame +1!)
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

    # Measure the EXACT 3 syllable onset frames inside huss_triple_clean.wav automatically!
    _, htl_check, _ = read_wav_stereo_f32(huss_triple)
    spf_chk = 48000.0 / 60.0
    fr_rms = []
    for fidx in range(ht_frames):
        s0, s1 = int(fidx * spf_chk), min(len(htl_check), int((fidx + 1) * spf_chk))
        fr_rms.append(math.sqrt(sum(htl_check[k] ** 2 for k in range(s0, s1)) / max(1, s1 - s0)))
    # Detect rising edges above 0.10 separated by >= 8 frames (exact 3 HUSS onsets!)
    beat_offsets = []
    for fidx, rv in enumerate(fr_rms):
        if rv >= 0.10 and (not beat_offsets or fidx - beat_offsets[-1] >= 8):
            beat_offsets.append(fidx)
    while len(beat_offsets) < 3:
        beat_offsets.append(int(round(len(beat_offsets) * ht_frames / 3.0)))
    beat_offsets = beat_offsets[:3]
    print(f"ORIGINAL TRIPLE HUSS (huss_085): {ht_dur:.3f}s ({ht_frames}f) | EXACT 3 BEATS @ +{beat_offsets}f")

    meta = []
    huss_events = []
    triple_punch_events = []
    cursor = 0

    for lid, speaker, rate, pitch, tempo, caption_text, tts_text, post_tag in LINES:
        mp3_path = os.path.join(OUT_DIR, f"{lid}_raw.mp3")
        wav_path = os.path.join(OUT_DIR, f"{lid}_v2.wav")
        if not (os.path.exists(wav_path) and os.path.getsize(wav_path) > 15000):
            await synth_line(lid, VOICE, rate, pitch, tts_text, mp3_path)
            await asyncio.sleep(1.2)

            # Gentle pause-preserving trim so dramatic ellipses (...) keep crisp comedic emphasis!
            af = (
                "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-46dB,"
                "silenceremove=stop_periods=-1:stop_duration=0.18:stop_threshold=-46dB,"
                "areverse,silenceremove=start_periods=1:start_duration=0.01:start_threshold=-46dB,areverse,"
                f"atempo={tempo:.2f},"
                "highpass=f=85,equalizer=f=210:width_type=o:width=1.2:g=2.2,"
                "equalizer=f=3200:width_type=o:width=1.4:g=2.4,"
                "acompressor=threshold=-17dB:ratio=2.8:attack=5:release=60,"
                "loudnorm=I=-14.0:TP=-1.5:LRA=9"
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
                "file": f"audio/fighter_town_v17/{lid}_v2.wav",
                "durationSec": round(dur, 4),
                "frames60": f60,
                "startFrame": start_f,
                "endFrame": end_f,
                "text": caption_text,
            }
        )
        print(f"{lid}: {dur:.3f}s ({f60}f) [{start_f}->{end_f}] {caption_text}")
        cursor = end_f + 1

        if post_tag in ("huss_triple_punch_tyson", "huss_triple_punch_mcgregor"):
            combo_id = "tyson" if post_tag.endswith("_tyson") else "mcgregor"
            # PLAY ONE SINGLE ORIGINAL huss_085.wav ("huss huss huss") AND SYNC 1 PUNCH TO EACH OF ITS 3 BEATS!
            combo_start = cursor + 3
            combo_end = combo_start + ht_frames - 1
            huss_events.append(
                {"startFrame": combo_start, "endFrame": combo_end, "afterLine": lid, "fast": True, "combo": combo_id}
            )
            punch_starts = []
            for p_idx in range(3):
                p_start = combo_start + beat_offsets[p_idx]
                p_end = (
                    combo_start + beat_offsets[p_idx + 1] - 1
                    if p_idx < 2
                    else combo_end
                )
                punch_starts.append({"punchIndex": p_idx, "startFrame": p_start, "endFrame": p_end})
                print(f"  + ORIGINAL TRIPLE-HUSS BEAT #{p_idx + 1} [{p_start}->{p_end}] ({combo_id})")
            meta.append(
                {
                    "id": f"huss_combo_{combo_id}",
                    "speaker": "mascot",
                    "file": "audio/fighter_town_v17/huss_triple_clean.wav",
                    "durationSec": round(ht_dur, 4),
                    "frames60": ht_frames,
                    "startFrame": combo_start,
                    "endFrame": combo_end,
                    "text": "HUSS! HUSS! HUSS!",
                }
            )
            triple_punch_events.append(
                {
                    "combo": combo_id,
                    "startFrame": combo_start,
                    "endFrame": combo_end,
                    "punches": punch_starts,
                }
            )
            # Clean 42-frame dramatic zoom-in pause on Mike Tyson's / Conor's smiling face right after 3rd HUSS punch!
            cursor = combo_end + 42
        elif post_tag == "huss1":
            h_start = cursor + 3
            h_end = h_start + ht_frames - 1
            huss_events.append({"startFrame": h_start, "endFrame": h_end, "afterLine": lid, "fast": False})
            print(f"  + CLASSIC TRIPLE HUSS [{h_start}->{h_end}]")
            cursor = h_end + 8
        elif post_tag == "pause_freeze":
            # Crisp 30-frame (~0.50s) comedic record-scratch freeze staring at Khamzat before sprinting!
            cursor += 30

    total_frames = cursor + 78
    total_sec = total_frames / 60.0
    print(f"TOTAL FIGHTER TOWN V17.2 DURATION: {total_frames} frames ({total_sec:.3f}s @ 60 FPS)")

    sr = 48000
    total_samples = int(round(total_sec * sr))
    mix_l = [0.0] * total_samples
    mix_r = [0.0] * total_samples
    rms_map = {}

    for item in meta:
        if item["id"].startswith("huss_combo_"):
            rms_map[item["id"]] = [round(min(1.0, r * 3.5), 3) for r in fr_rms]
            continue
        wp = os.path.join(OUT_DIR, f"{item['id']}_v2.wav")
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
        gain = 0.94 if ev.get("fast") else 0.86
        for i in range(len(htl)):
            idx = off + i
            if idx < total_samples:
                mix_l[idx] += htl[i] * gain
                mix_r[idx] += htr[i] * gain

    vo_master = os.path.join(OUT_DIR, "vo_master.wav")
    write_wav_stereo_f32(vo_master, sr, mix_l, mix_r)

    # 100% Continuous Classic "In This Town" BGM (ZERO phonk remix!)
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

    by_id = {m["id"]: m for m in meta}
    freeze_s0 = int(round((by_id["vo_06"]["endFrame"] / 60.0) * sr))
    freeze_s1 = int(round((by_id["vo_07"]["startFrame"] / 60.0) * sr))

    bgm_l = [0.0] * total_samples
    bgm_r = [0.0] * total_samples
    ncl = len(cl_l)
    for i in range(total_samples):
        duck = 0.16 if freeze_s0 <= i <= freeze_s1 else 1.0
        bgm_l[i] = cl_l[i % ncl] * 0.24 * duck
        bgm_r[i] = cl_r[i % ncl] * 0.24 * duck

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
        "triplePunchEvents": triple_punch_events,
    }
    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f)

    print("DONE! Generated Fighter Town V17.2 audio assets.")


if __name__ == "__main__":
    asyncio.run(main())
