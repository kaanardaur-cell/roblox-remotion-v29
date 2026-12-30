import asyncio
import json
import math
import os
import struct
import subprocess
import wave
import edge_tts

OUT_DIR = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\infinite_loop"
os.makedirs(OUT_DIR, exist_ok=True)

# 3 distinct speakers at fast viral Shorts pace!
LINES = [
    (
        "vo_01",
        "mascot",
        "en-US-AndrewMultilingualNeural",
        "+28%",
        "+4Hz",
        "In this town, everyone makes In This Town videos!",
    ),
    (
        "vo_02",
        "kevin",
        "en-US-BrianMultilingualNeural",
        "+30%",
        "+6Hz",
        "In this town, everyone makes In This Town videos!",
    ),
    (
        "vo_03",
        "toby",
        "en-US-GuyNeural",
        "+30%",
        "+4Hz",
        "In this town, everyone makes In This Town videos!",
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


def generate_seamless_loop_bgm(out_wav: str, duration_sec: float, sr: int = 48000):
    n_samples = int(round(duration_sec * sr))
    # Force exact multiple of 4 bars (~120 BPM) so chord progression wraps seamlessly
    target_bars = duration_sec * (120.0 / 60.0) / 4.0
    num_bars = max(4, int(round(target_bars / 4.0)) * 4)
    total_beats = num_bars * 4
    beat_sec = duration_sec / total_beats
    print(f"BGM Loop: {duration_sec:.4f}s = {num_bars} bars ({total_beats} beats, {60.0 / beat_sec:.2f} BPM)")

    bass_notes = [110.0, 87.31, 130.81, 98.0]
    arp_chords = [
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 349.23],
        [261.63, 329.63, 392.0, 523.25],
        [196.0, 246.94, 293.66, 392.0],
    ]

    samples = []
    noise_seed = 7654321
    for i in range(n_samples):
        t = i / sr
        beat_pos = t / beat_sec
        bar_idx = int(beat_pos // 4) % 4
        beat_in_bar = beat_pos % 4.0
        sub_beat = beat_pos % 1.0
        eighth_pos = (beat_pos * 2.0) % 1.0
        sixteenth_idx = int((beat_pos * 4.0) % 16)

        kick_t = sub_beat * beat_sec
        kick = 0.0
        if kick_t < 0.14:
            k_env = math.exp(-kick_t * 28.0)
            k_freq = 52.0 + 115.0 * math.exp(-kick_t * 42.0)
            kick = math.sin(2.0 * math.pi * k_freq * kick_t) * k_env * 0.42

        snare = 0.0
        if int(beat_in_bar) in (1, 3):
            s_t = sub_beat * beat_sec
            if s_t < 0.11:
                noise_seed = (noise_seed * 1103515245 + 12345) & 0x7FFFFFFF
                wn = (noise_seed / 0x3FFFFFFF) - 1.0
                s_env = math.exp(-s_t * 36.0)
                snare = (wn * 0.65 + math.sin(2.0 * math.pi * 210.0 * s_t) * 0.35) * s_env * 0.24

        hat = 0.0
        h_t = eighth_pos * (beat_sec * 0.5)
        if h_t < 0.035:
            noise_seed = (noise_seed * 1103515245 + 12345) & 0x7FFFFFFF
            wn = (noise_seed / 0x3FFFFFFF) - 1.0
            hat = wn * math.exp(-h_t * 95.0) * 0.08

        bfreq = bass_notes[bar_idx]
        b_env = math.exp(-eighth_pos * 4.2) * (1.0 if sixteenth_idx % 2 == 0 else 0.7)
        bass = (
            math.sin(2.0 * math.pi * bfreq * t) * 0.72
            + math.sin(2.0 * math.pi * bfreq * 2.0 * t) * 0.28
        ) * b_env * 0.28

        chord = arp_chords[bar_idx]
        afreq = chord[sixteenth_idx % 4]
        p_t = ((beat_pos * 4.0) % 1.0) * (beat_sec * 0.25)
        pluck_env = math.exp(-p_t * 16.0)
        pluck = (
            math.sin(2.0 * math.pi * afreq * t) * 0.75
            + math.sin(2.0 * math.pi * afreq * 2.0 * t) * 0.25
        ) * pluck_env * 0.14

        val = kick + snare + hat + bass + pluck
        edge = min(i, n_samples - 1 - i)
        if edge < 96:
            val *= edge / 96.0
        val = max(-0.95, min(0.95, val))
        samples.append(int(val * 32767.0))

    with wave.open(out_wav, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        stereo = bytearray()
        for s16 in samples:
            stereo.extend(struct.pack("<hh", s16, s16))
        w.writeframes(stereo)


async def main():
    meta = []
    for lid, speaker, voice, rate, pitch, text in LINES:
        mp3_path = os.path.join(OUT_DIR, f"{lid}_raw.mp3")
        wav_path = os.path.join(OUT_DIR, f"{lid}.wav")
        await synth_line(lid, voice, rate, pitch, text, mp3_path)

        af = (
            "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-40dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.01:start_threshold=-40dB,areverse,"
            "atempo=1.12,"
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
                "file": f"audio/infinite_loop/{lid}.wav",
                "durationSec": round(dur, 4),
                "frames60": int(math.ceil(dur * 60)),
                "text": text,
            }
        )
        print(f"{lid}: {dur:.3f}s ({int(math.ceil(dur * 60))}f) [{speaker}] {text}")

    # Fast viral pacing: each room ~2.4s (144 frames) -> 432 frames total (7.200s @ 60 FPS, 4 bars @ 133.33 BPM)!
    segment_frames = 144
    total_frames = segment_frames * 3  # 432 frames = 7.200s
    for idx, item in enumerate(meta):
        start = idx * segment_frames + 10
        item["startFrame"] = start
        item["endFrame"] = start + item["frames60"] - 1

    total_sec = total_frames / 60.0
    print(f"TOTAL HOUSE LOOP: {total_frames} frames ({total_sec:.3f}s @ 60 FPS)")
    generate_seamless_loop_bgm(os.path.join(OUT_DIR, "bgm_loop.wav"), total_sec)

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
    print("HOUSE_LOOP_AUDIO_OK")


asyncio.run(main())
