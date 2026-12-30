import asyncio
import json
import math
import os
import struct
import subprocess
import wave
import edge_tts

OUT_DIR = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\horror_town"
os.makedirs(OUT_DIR, exist_ok=True)

VOICE = "en-US-AndrewMultilingualNeural"
RATE = "+28%"
PITCH = "+3Hz"

# Snappy, zero-gap horror-comedy script (~35s @ 60 FPS, ZERO "aura"!)
LINES = [
    ("vo_01", "narrator", "+28%", "+4Hz", "In this town, everyone is a horror movie character!"),
    ("vo_02", "narrator", "+28%", "+3Hz", "That's Timmy down by the storm drain—he won't stop handing out red balloons to the mailman."),
    ("vo_03", "narrator", "+28%", "+3Hz", "At the corner store, the haunted doll is arguing over coupons while a vampire buys garlic-free smoothies."),
    ("vo_04", "narrator", "+28%", "+3Hz", "My neighbor in the hockey mask borrows sugar at midnight, and the guy in the black cloak runs the HOA."),
    ("vo_05", "narrator", "+14%", "+0Hz", "Except me."),
    ("vo_06", "mascot", "+26%", "+2Hz", "I'm literally just a normal guy trying to relax."),
    ("vo_07", "mascot", "+28%", "+3Hz", "Every night they kick my door down trying to scare me... until I tell them I just mopped the floor."),
    ("vo_08", "mascot", "+26%", "+2Hz", "Suddenly they're taking their boots off and whispering sorry. Turns out even monsters fear a freshly mopped floor."),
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


def generate_spooky_comedy_bgm(out_wav: str, duration_sec: float, sr: int = 48000):
    """
    Playful spooky-comedy pizzicato/organ + punchy sub-beat BGM (118 BPM, C minor / harmonic minor).
    """
    n_samples = int(round(duration_sec * sr))
    bpm = 118.0
    beat_sec = 60.0 / bpm
    # C minor spooky-quirky progression: Cm - Ab - Fm - G7
    bass_notes = [65.41, 51.91, 87.31, 98.0]
    arp_chords = [
        [261.63, 311.13, 392.00, 493.88],  # Cm(maj7) mystery
        [207.65, 261.63, 311.13, 392.00],  # Abmaj7
        [174.61, 207.65, 261.63, 349.23],  # Fm
        [196.00, 246.94, 293.66, 392.00],  # G7
    ]

    samples = []
    seed = 9876543
    for i in range(n_samples):
        t = i / sr
        beat_pos = t / beat_sec
        bar_idx = int(beat_pos // 4) % 4
        beat_in_bar = beat_pos % 4.0
        sub_beat = beat_pos % 1.0
        eighth_pos = (beat_pos * 2.0) % 1.0
        sixteenth_idx = int((beat_pos * 4.0) % 16)

        # Deep cinematic kick on beats 0 & 2
        kick = 0.0
        if int(beat_in_bar) in (0, 2):
            kt = sub_beat * beat_sec
            if kt < 0.16:
                kick = math.sin(2.0 * math.pi * (48.0 + 95.0 * math.exp(-kt * 36.0)) * kt) * math.exp(-kt * 22.0) * 0.42

        # Crisp rimshot/tick on 1 & 3
        snare = 0.0
        if int(beat_in_bar) in (1, 3):
            st = sub_beat * beat_sec
            if st < 0.09:
                seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
                wn = (seed / 0x3FFFFFFF) - 1.0
                snare = (wn * 0.55 + math.sin(2.0 * math.pi * 420.0 * st) * 0.45) * math.exp(-st * 42.0) * 0.20

        # Creepy-quirky pizzicato bass
        bfreq = bass_notes[bar_idx]
        b_env = math.exp(-eighth_pos * 5.0)
        bass = (math.sin(2.0 * math.pi * bfreq * t) * 0.75 + math.sin(2.0 * math.pi * bfreq * 2.0 * t) * 0.25) * b_env * 0.28

        # Spooky celesta/music-box arpeggio
        chord = arp_chords[bar_idx]
        afreq = chord[sixteenth_idx % 4]
        pt = ((beat_pos * 4.0) % 1.0) * (beat_sec * 0.25)
        p_env = math.exp(-pt * 14.0)
        celesta = (math.sin(2.0 * math.pi * afreq * 2.0 * t) * 0.72 + math.sin(2.0 * math.pi * afreq * 4.0 * t) * 0.18) * p_env * 0.16

        val = kick + snare + bass + celesta
        # Smooth 40ms fade-in/out
        fade = min(1.0, i / (sr * 0.04), (n_samples - 1 - i) / (sr * 0.06))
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


def generate_thunder_sfx(out_wav: str, sr: int = 48000):
    """Punchy lightning crack + rolling thunder rumble (~1.3s) for Frame 0 hook!"""
    dur = 1.3
    n = int(sr * dur)
    seed = 424242
    buf = bytearray()
    lp = 0.0
    for i in range(n):
        t = i / sr
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        wn = (seed / 0x3FFFFFFF) - 1.0
        # Sharp crack in first 0.12s + deep low-passed rumble
        crack = wn * math.exp(-t * 28.0) * 0.75
        lp = lp * 0.94 + wn * 0.06
        rumble = (lp * 3.8 + math.sin(2.0 * math.pi * 44.0 * t) * 0.35) * math.exp(-t * 2.4)
        val = max(-0.95, min(0.95, (crack + rumble) * 0.85))
        s16 = int(val * 32767.0)
        buf.extend(struct.pack("<hh", s16, s16))
    with wave.open(out_wav, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(buf)


async def main():
    meta = []
    for lid, speaker, rate, pitch, text in LINES:
        mp3_path = os.path.join(OUT_DIR, f"{lid}_raw.mp3")
        wav_path = os.path.join(OUT_DIR, f"{lid}.wav")
        await synth_line(lid, VOICE, rate, pitch, text, mp3_path)
        tempo = "1.02" if lid == "vo_05" else "1.06"
        af = (
            "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-40dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.01:start_threshold=-40dB,areverse,"
            f"atempo={tempo},"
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
                "file": f"audio/horror_town/{lid}.wav",
                "durationSec": round(dur, 4),
                "frames60": int(math.ceil(dur * 60)),
                "text": text,
            }
        )
        print(f"{lid}: {dur:.3f}s ({int(math.ceil(dur * 60))}f) [{speaker}] {text}")

    cursor = 0
    for item in meta:
        item["startFrame"] = cursor
        item["endFrame"] = cursor + item["frames60"] - 1
        if item["id"] == "vo_01":
            # Tight 3s first-hook pacing (extend slightly to frame 192 if needed so 3-shot intro breathes cleanly)
            cursor = max(cursor + item["frames60"] + 6, 192)
        elif item["id"] == "vo_05":
            # Dramatic 0.45s (27f) zoom-in pause after "Except me."
            cursor += item["frames60"] + 27
        elif item["id"] == "vo_08":
            cursor += item["frames60"] + 16
        else:
            cursor += item["frames60"] + 4

    total_frames = cursor
    total_sec = total_frames / 60.0
    print(f"TOTAL HORROR TOWN DURATION: {total_frames} frames ({total_sec:.3f}s @ 60 FPS)")

    generate_spooky_comedy_bgm(os.path.join(OUT_DIR, "bgm_horror.wav"), total_sec)
    generate_thunder_sfx(os.path.join(OUT_DIR, "sfx_thunder.wav"))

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
    print("HORROR_TOWN_AUDIO_OK")


asyncio.run(main())
