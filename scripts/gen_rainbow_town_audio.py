import asyncio
import json
import math
import os
import struct
import subprocess
import wave
import edge_tts

OUT_DIR = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\rainbow_town"
os.makedirs(OUT_DIR, exist_ok=True)

VOICE = "en-US-AndrewMultilingualNeural"

# Longer (~38-42s @ 60 FPS), ultra-snappy, show-don't-tell viral script (STRICTLY ZERO AURA!)
LINES = [
    ("vo_01", "narrator", "+30%", "+4Hz", "In this town literally everyone is gay and the whole city runs on iced matcha and disco lights!"),
    ("vo_02", "narrator", "+30%", "+4Hz", "First stop Slay Cafe where every single table is packed with gym bros sipping pink iced lattes and rating pop albums before nine A.M.!"),
    ("vo_03", "narrator", "+30%", "+4Hz", "Walk one block down and it is literally wall to wall gay bars! Rainbow Bar, Disco Lounge, Slay Club, every single corner has a velvet rope and a live dance floor!"),
    ("vo_04", "narrator", "+30%", "+4Hz", "And if your outfit does not match, the fashion police pull up in a disco cruiser, hit the mirror ball siren, and upgrade your entire fit right on the sidewalk!"),
    ("vo_05", "narrator", "+30%", "+4Hz", "Even crossing the street is not normal because every crosswalk is a full fashion runway with sidewalk judges holding up ten out of ten scorecards!"),
    ("vo_06", "narrator", "+26%", "+2Hz", "Except me! I am literally the last guy in town wearing the exact same plain grey hoodie every single day watching the neon gay bars glow from my window!"),
    ("vo_07", "mascot", "+30%", "+3Hz", "My neighbors kicked my door open for an emergency makeover and I said no until they offered free iced coffee for life and VIP entry to every single club!"),
    ("vo_08", "mascot", "+28%", "+4Hz", "Fast forward five minutes now I am strutting down the rainbow runway every Friday night winning Best Dressed while the whole town goes wild!"),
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


def generate_nu_disco_bgm(out_wav: str, duration_sec: float, sr: int = 48000):
    """
    High-energy continuous 126 BPM nu-disco / club-house groove (Fmaj7 - G6 - Em7 - Am9).
    Plays non-stop from frame 0 to the final frame with ZERO silence!
    """
    n_samples = int(round(duration_sec * sr))
    bpm = 126.0
    beat_sec = 60.0 / bpm
    bass_notes = [87.31, 98.00, 82.41, 110.00]
    chords = [
        [349.23, 440.00, 523.25, 659.25],
        [392.00, 493.88, 587.33, 659.25],
        [329.63, 392.00, 493.88, 587.33],
        [220.00, 329.63, 392.00, 493.88],
    ]

    samples = []
    seed = 20261213
    for i in range(n_samples):
        t = i / sr
        beat_pos = t / beat_sec
        bar_idx = int(beat_pos // 4) % 4
        beat_in_bar = beat_pos % 4.0
        sub_beat = beat_pos % 1.0
        eighth_pos = (beat_pos * 2.0) % 1.0
        sixteenth_idx = int((beat_pos * 4.0) % 16)

        kt = sub_beat * beat_sec
        kick = 0.0
        if kt < 0.14:
            kick = math.sin(2.0 * math.pi * (52.0 + 125.0 * math.exp(-kt * 44.0)) * kt) * math.exp(-kt * 25.0) * 0.45

        clap = 0.0
        if int(beat_in_bar) in (1, 3):
            ct = sub_beat * beat_sec
            if ct < 0.11:
                seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
                wn = (seed / 0x3FFFFFFF) - 1.0
                clap = (wn * 0.72 + math.sin(2.0 * math.pi * 245.0 * ct) * 0.28) * math.exp(-ct * 35.0) * 0.26

        hat = 0.0
        if sub_beat >= 0.5:
            ht = (sub_beat - 0.5) * beat_sec
            if ht < 0.08:
                seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
                wn = (seed / 0x3FFFFFFF) - 1.0
                hat = wn * math.exp(-ht * 45.0) * 0.11

        bfreq = bass_notes[bar_idx] * (2.0 if sixteenth_idx % 2 == 1 else 1.0)
        b_env = math.exp(-eighth_pos * 4.4)
        bass = (
            math.sin(2.0 * math.pi * bfreq * t) * 0.7
            + math.sin(2.0 * math.pi * bfreq * 2.0 * t) * 0.3
        ) * b_env * 0.28

        chord = chords[bar_idx]
        stab_env = math.exp(-sub_beat * 5.8) if int(beat_in_bar) in (0, 2) or sixteenth_idx in (6, 14) else 0.22
        sparkle = sum(math.sin(2.0 * math.pi * f * t) for f in chord) * 0.056 * stab_env

        val = kick + clap + hat + bass + sparkle
        fade = min(1.0, i / (sr * 0.02), (n_samples - 1 - i) / (sr * 0.06))
        val = max(-0.95, min(0.95, val * fade))
        samples.append(int(val * 32767.0))

    with wave.open(out_wav, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        buf = bytearray()
        for s16 in samples:
            buf.extend(struct.pack("<hh", s16, s16))
        w.writeframes(buf)


async def main():
    meta = []
    for lid, speaker, rate, pitch, text in LINES:
        mp3_path = os.path.join(OUT_DIR, f"{lid}_raw.mp3")
        wav_path = os.path.join(OUT_DIR, f"{lid}.wav")
        await synth_line(lid, VOICE, rate, pitch, text, mp3_path)
        # Strip leading, trailing, AND internal word pauses (>55ms) so speech flows rapidly with ZERO gaps!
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
        meta.append(
            {
                "id": lid,
                "speaker": speaker,
                "file": f"audio/rainbow_town/{lid}.wav",
                "durationSec": round(dur, 4),
                "frames60": int(math.ceil(dur * 60)),
                "text": text,
            }
        )
        print(f"{lid}: {dur:.3f}s ({int(math.ceil(dur * 60))}f) [{speaker}] {text}")

    # ZERO gap between lines (back-to-back continuous viral flow!)
    cursor = 0
    for item in meta:
        item["startFrame"] = cursor
        item["endFrame"] = cursor + item["frames60"] - 1
        cursor += item["frames60"]

    total_frames = cursor + 10
    total_sec = total_frames / 60.0
    print(f"TOTAL RAINBOW TOWN V2 DURATION: {total_frames} frames ({total_sec:.3f}s @ 60 FPS)")
    generate_nu_disco_bgm(os.path.join(OUT_DIR, "bgm_disco.wav"), total_sec)

    rms_map = {}
    for item in meta:
        wp = os.path.join(OUT_DIR, f"{item['id']}.wav")
        w = wave.open(wp, "rb")
        sr = w.getframerate()
        n = w.getnframes()
        ch = w.getnchannels()
        raw = w.readframes(n)
        w.close()
        samples = struct.unpack("<" + "h" * (n * ch), raw)
        mono = [(samples[i] + samples[i + 1]) * 0.5 / 32768.0 for i in range(0, len(samples), ch)]
        spf = sr / 60.0
        nframes = int(math.ceil(len(mono) / spf))
        vals = []
        for fidx in range(nframes):
            s0 = int(fidx * spf)
            s1 = min(len(mono), int((fidx + 1) * spf))
            if s1 <= s0:
                vals.append(0.0)
            else:
                r = math.sqrt(sum(x * x for x in mono[s0:s1]) / (s1 - s0))
                vals.append(round(min(1.0, r * 3.6), 3))
        rms_map[item["id"]] = vals

    manifest_out = {
        "fps": 60,
        "totalFrames": total_frames,
        "totalSec": round(total_sec, 4),
        "lines": meta,
    }
    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest_out, f, indent=2)
    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f)
    print("RAINBOW_TOWN_V2_AUDIO_OK")


asyncio.run(main())
