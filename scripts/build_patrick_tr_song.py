import asyncio
import os
import subprocess
import edge_tts

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
DIR = os.path.join(ROOT, "public", "audio", "patrick_town")
SONG_IN = os.path.join(DIR, "reel_song_master.wav")
OUT_WAV = os.path.join(DIR, "reel_song_tr_v20.wav")


async def main():
    raw_mp3 = os.path.join(DIR, "tr_hook_raw.mp3")
    hook_wav = os.path.join(DIR, "tr_hook_clean.wav")

    for attempt in range(5):
        try:
            comm = edge_tts.Communicate(
                "Bu kasabada!",
                voice="tr-TR-AhmetNeural",
                rate="+20%",
                pitch="+5Hz",
            )
            await comm.save(raw_mp3)
            if os.path.exists(raw_mp3) and os.path.getsize(raw_mp3) > 800:
                break
        except Exception as exc:
            print(f"RETRY tr_hook: {exc}", flush=True)
            await asyncio.sleep(1.0)

    # Trim silence cleanly and master hook to fit snugly inside 0.00s..0.96s before the 1.00s beat drop!
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", raw_mp3,
            "-af",
            "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-38dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.01:start_threshold=-38dB,areverse,"
            "highpass=f=90,equalizer=f=3000:width_type=o:width=1.4:g=2.5,"
            "acompressor=threshold=-16dB:ratio=3:attack=4:release=50,"
            "loudnorm=I=-12.5:TP=-1.0:LRA=7",
            "-ar", "48000", "-ac", "2", hook_wav,
        ],
        check=True,
    )
    if os.path.exists(raw_mp3):
        os.remove(raw_mp3)

    hdur = float(
        subprocess.check_output(
            [
                "ffprobe", "-v", "error", "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1", hook_wav,
            ],
            text=True,
        ).strip()
    )
    print(f"Turkish hook duration: {hdur:.3f}s", flush=True)

    # Adjust speed slightly if needed so "Bu kasabada!" finishes cleanly by 0.94s (leaving crisp beat-drop anticipation!)
    tempo = 1.0 if hdur <= 0.90 else min(1.45, hdur / 0.88)
    # Build seamless 14.98s track: [Turkish "Bu kasabada!" padded to 0.96s] + [exact Reel song from 0.96s..end]
    fc = (
        f"[0:a]atempo={tempo:.3f},apad=whole_dur=0.96,atrim=0:0.96,afade=t=out:st=0.92:d=0.04[hook];"
        f"[1:a]atrim=start=0.96,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.02[song];"
        f"[hook][song]concat=n=2:v=0:a=1,loudnorm=I=-13:TP=-1.0:LRA=8[out]"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", hook_wav, "-i", SONG_IN,
            "-filter_complex", fc,
            "-map", "[out]",
            "-ar", "48000", "-ac", "2",
            OUT_WAV,
        ],
        check=True,
    )
    final_dur = float(
        subprocess.check_output(
            [
                "ffprobe", "-v", "error", "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1", OUT_WAV,
            ],
            text=True,
        ).strip()
    )
    print(f"BUILT {OUT_WAV} | dur={final_dur:.3f}s", flush=True)


asyncio.run(main())
