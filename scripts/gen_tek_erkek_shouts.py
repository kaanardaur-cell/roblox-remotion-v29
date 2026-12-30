import asyncio
import os
import subprocess
import edge_tts

OUT_DIR = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion\public\audio\tek_erkek"
os.makedirs(OUT_DIR, exist_ok=True)

VOICE = "tr-TR-EmelNeural"

SHOUTS = [
    ("girl_shout_1_in", "Aç kapıyı! Lütfen bana bak!", "+28%", "+14Hz", True),
    ("girl_shout_2_in", "Çiçek getirdim, dışarı çık!", "+32%", "+7Hz", True),
    ("girl_shout_3_out", "Aç kapıyı! Evlen benimle! Çabuk çık!", "+30%", "+12Hz", False),
    ("girl_shout_4_out", "Buradayım! Hediyemi al!", "+34%", "+18Hz", False),
]

def run(cmd):
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg error: {res.stderr}")

async def main():
    for name, text, rate, pitch, behind_door in SHOUTS:
        raw_mp3 = os.path.join(OUT_DIR, f"{name}_raw.mp3")
        out_wav = os.path.join(OUT_DIR, f"{name}.wav")
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text=text, voice=VOICE, rate=rate, pitch=pitch)
                await comm.save(raw_mp3)
                break
            except Exception as exc:
                if attempt == 3:
                    raise
                print(f"Retry {attempt+1} for {name}: {exc}")
                await asyncio.sleep(1.5)

        if behind_door:
            # Realistic slightly muffled behind-wooden-door EQ + clean trim!
            af = (
                "silenceremove=start_periods=1:start_silence=0.02:start_threshold=-42dB,"
                "highpass=f=240,lowpass=f=1850,"
                "acompressor=threshold=-18dB:ratio=3:attack=5:release=60,"
                "dynaudnorm=f=100:g=9:p=0.82"
            )
        else:
            # Crisp lively outdoor shout EQ!
            af = (
                "silenceremove=start_periods=1:start_silence=0.02:start_threshold=-42dB,"
                "highpass=f=140,equalizer=f=2800:width_type=o:width=1.4:g=2.5,"
                "acompressor=threshold=-16dB:ratio=3:attack=5:release=60,"
                "dynaudnorm=f=100:g=9:p=0.86"
            )

        run(["ffmpeg", "-y", "-i", raw_mp3, "-af", af, "-ar", "48000", "-ac", "1", out_wav])
        os.remove(raw_mp3)
        print(f"Generated {out_wav}")

asyncio.run(main())
