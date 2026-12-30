import os
import subprocess

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_VIDEO_DIR = os.path.join(ROOT, "public", "video", "edit_clips")
OUT_AUDIO_DIR = os.path.join(ROOT, "public", "audio", "edit_reel")
os.makedirs(OUT_VIDEO_DIR, exist_ok=True)
os.makedirs(OUT_AUDIO_DIR, exist_ok=True)

MP4_PAZARLIK = os.path.join(ROOT, "out", "BuKasabada_Pazarlik_FINAL.mp4")
MP4_BAHANELER = os.path.join(ROOT, "out", "BuKasabada_Bahaneler_FINAL.mp4")
MP4_ISS_GECMIS = os.path.join(ROOT, "out", "BuKasabada_IssGecmis_FINAL.mp4")
MP4_HUSS_UTOPYA = os.path.join(ROOT, "out", "BuKasabada_HussUtopya_FINAL.mp4")

# 13 hand-picked peak-action clips across ALL 4 Turkish "Bu kasabada..." videos
CLIPS = [
    ("clip_01.mp4", MP4_ISS_GECMIS, "00:00:00.80", "1.1"),  # 1.5s Hook Flash + Neon Shockwave + Volcano/T-Rex
    ("clip_02.mp4", MP4_HUSS_UTOPYA, "00:06.20", "1.1"),    # Berk in Colossal Chocolate Waterfall + Pink Donuts
    ("clip_03.mp4", MP4_PAZARLIK, "00:05.50", "1.1"),       # Floating Berke %50 İNDİRİM
    ("clip_04.mp4", MP4_ISS_GECMIS, "00:09.10", "1.1"),     # Ottoman Bazaar 1550 + Kavuk Merchants
    ("clip_05.mp4", MP4_ISS_GECMIS, "00:15.00", "1.1"),     # Colossal Ancient Egypt Pyramids + Pharaoh Nemes
    ("clip_06.mp4", MP4_HUSS_UTOPYA, "00:11.60", "1.1"),    # Golden Cloud City HER ŞEY: 0 TL
    ("clip_07.mp4", MP4_BAHANELER, "00:08.50", "1.1"),      # Bahaneler Flying Apartment / Chaos
    ("clip_08.mp4", MP4_HUSS_UTOPYA, "00:16.10", "1.1"),    # Neon Cyber Arcade Planet + Flying Car
    ("clip_09.mp4", MP4_ISS_GECMIS, "00:44.80", "1.1"),     # Fez-wearing T-Rex buying 1 Akçe Tea!
    ("clip_10.mp4", MP4_HUSS_UTOPYA, "00:31.60", "1.1"),    # Arda stuck in %99 White Waiting Room
    ("clip_11.mp4", MP4_HUSS_UTOPYA, "00:44.20", "1.1"),    # Endless Monday 07:00 Alarm Clock + Math Exam
    ("clip_12.mp4", MP4_ISS_GECMIS, "00:35.80", "1.2"),     # Golden Crown King of 2026 under Sunbeam
    ("clip_13.mp4", MP4_PAZARLIK, "00:35.10", "1.2"),       # Bowtie Pigeon Stealing House + Mascot Stunned
]


def run(cmd):
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if res.returncode != 0:
        raise RuntimeError(f"Command failed: {' '.join(cmd)}\n{res.stderr[-1000:]}")
    return res.stdout.strip()


def extract_clips():
    print("Extracting 13 crisp 60fps montage clips from all 4 Turkish MP4s...")
    for name, src, start, dur in CLIPS:
        dst = os.path.join(OUT_VIDEO_DIR, name)
        run([
            "ffmpeg", "-y",
            "-ss", start, "-i", src, "-t", dur,
            "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16",
            "-g", "15", "-pix_fmt", "yuv420p", "-r", "60",
            dst,
        ])
        print(f"  OK: {name} <- {os.path.basename(src)} @ {start}")


def build_edit_audio():
    print("Mastering 10.80s beat-synced hype edit soundtrack (setup muffled -> drop explosion -> clean loop)...")
    beat_src = os.path.join(ROOT, "public", "audio", "evil_jerk_from_start.mp3")
    riser_src = os.path.join(ROOT, "public", "audio", "memes_v11", "dramatic_riser_whoosh.wav")
    boom_src = os.path.join(ROOT, "public", "audio", "memes_v11", "vine_boom_heavy.wav")
    tap_src = os.path.join(ROOT, "public", "audio", "height_bank", "sfx_tap.wav")
    huss_src = os.path.join(ROOT, "public", "audio", "height_bank", "huss_085.wav")
    iss_src = os.path.join(ROOT, "public", "audio", "iss_samples", "iss_3_uclu_meme_hype.wav")

    out_wav = os.path.join(OUT_AUDIO_DIR, "edit_master_beat.wav")

    # Timeline (10.80s total = 648f @ 60fps):
    # 0.00s - 2.27s (0..136f): Muffled low-pass beat intro + crisp tap clicks on 0.87s, 1.33s, 1.80s
    # 2.27s - 3.00s (136..180f): Dramatic riser whoosh building into DROP
    # 3.00s - 10.40s (180..624f): Full-power bass-boosted edit drop + Vine Boom @ 3.00s + HUSS!/ISSS! hype chops!
    # 10.40s - 10.80s (624..648f): Smooth silence fade for seamless loop
    filter_complex = (
        "[0:a]aloop=loop=-1:size=2000000,atrim=0:2.27,lowpass=f=480,volume=0.38,afade=t=in:st=0:d=0.08,afade=t=out:st=2.15:d=0.12[intro_bed];"
        "[0:a]aloop=loop=-1:size=2000000,atrim=0:7.48,equalizer=f=65:width_type=o:width=1.3:g=4.5,equalizer=f=3200:width_type=o:width=1.4:g=1.5,"
        "volume=0.92,afade=t=in:st=0:d=0.02,afade=t=out:st=7.25:d=0.23,adelay=3000|3000[drop_bed];"
        "[1:a]atrim=0:0.75,afade=t=in:st=0:d=0.04,afade=t=out:st=0.68:d=0.07,volume=0.82,adelay=2267|2267[riser];"
        "[2:a]atrim=0:0.9,volume=0.95,adelay=3000|3000[boom1];"
        "[2:a]atrim=0:0.8,volume=0.75,adelay=7900|7900[boom2];"
        "[3:a]atrim=0:0.15,volume=0.65,adelay=867|867[t1];"
        "[3:a]atrim=0:0.15,volume=0.65,adelay=1333|1333[t2];"
        "[3:a]atrim=0:0.15,volume=0.65,adelay=1800|1800[t3];"
        "[3:a]atrim=0:0.18,volume=0.82,adelay=2267|2267[t4];"
        "[4:a]atrim=0:0.55,afade=t=out:st=0.48:d=0.07,volume=0.88,adelay=3020|3020[huss1];"
        "[5:a]atrim=0:0.65,afade=t=out:st=0.58:d=0.07,volume=0.86,adelay=5567|5567[iss1];"
        "[4:a]atrim=0:0.60,afade=t=out:st=0.52:d=0.08,volume=0.90,adelay=8600|8600[huss2];"
        "[intro_bed][drop_bed][riser][boom1][boom2][t1][t2][t3][t4][huss1][iss1][huss2]"
        "amix=inputs=12:duration=longest:normalize=0,"
        "atrim=0:10.80,afade=t=out:st=10.55:d=0.25,alimiter=limit=0.92[out]"
    )

    run([
        "ffmpeg", "-y",
        "-i", beat_src,
        "-i", riser_src,
        "-i", boom_src,
        "-i", tap_src,
        "-i", huss_src,
        "-i", iss_src,
        "-filter_complex", filter_complex,
        "-map", "[out]",
        "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le",
        out_wav,
    ])
    print(f"  OK: {out_wav}")


if __name__ == "__main__":
    extract_clips()
    build_edit_audio()
    print("DONE! All 13 montage clips & master edit beat ready.")
