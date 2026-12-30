import asyncio
import json
import math
import os
import subprocess
import wave
import numpy as np
import edge_tts

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "irfan_can")
REF_VID1 = r"C:\Users\kaana\.gemini\antigravity\brain\fe144a5d-f501-4de4-9bb2-5abf777a765c\scratch\irfan_refs\vid1_intro.mp4"
REF_REKOR = r"C:\Users\kaana\.gemini\antigravity\brain\fe144a5d-f501-4de4-9bb2-5abf777a765c\scratch\irfan_refs\irfan_rekor_raw.wav"
os.makedirs(OUT_DIR, exist_ok=True)

FPS = 60
VOICE = "tr-TR-AhmetNeural"

TTS_LINES = [
    ("vo_01", "narrator", "+34%", "+6Hz", "Bu kasabada herkes İrfan Can Kahveci, bütün mahalle sabah beşte kahve içip şut çekiyor. Ben hariç."),
    ("vo_02", "narrator", "+34%", "+6Hz", "Tam sakin sakin frikik atacaktım ki, yan taraftan bir İrfan Can omzuma yaslanıp bağırdı:"),
    ("vo_03", "narrator", "+34%", "+6Hz", "Aldırmadım, sol ayağımla doksana öyle bir astım ki baraj dondu kaldı!"),
    ("vo_04", "narrator", "+34%", "+6Hz", "Ama durmadılar! Şampiyonlar Ligi'nde Atletico Madrid yedi sıfır öndeyken, bir İrfan Can havada röveşatayla doksana çaktı!"),
    ("vo_05", "narrator", "+34%", "+6Hz", "Skor hâlâ yedi bir ama sanki kupayı almış gibi karşımızda keyifle Türk kahvesini yudumladı!"),
    ("vo_06", "narrator", "+34%", "+6Hz", "Yetmedi, kayarak gelen rakibi çimlere oturtup kameraya dönerek o meşhur rahat el hareketini çekti!"),
    ("vo_07", "narrator", "+30%", "+4Hz", "Tamam... Ben de şu bomboş kaleye rahatça vurayım, ne olabilir ki?"),
    ("vo_08", "narrator", "+34%", "+6Hz", "Boş kaleye kaçırdığım an bizzat Kerem Aktürkoğlu'na dönüştüm! İrfan Can'la kol kola girip kasabayı kapattık!"),
]


def run(cmd):
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Command failed: {' '.join(cmd)}\n{res.stderr}")
    return res.stdout.strip()


def probe_duration(path):
    out = run([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ])
    return float(out)


def compute_rms_per_frame(wav_path):
    with wave.open(wav_path, "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        raw = w.readframes(w.getnframes())
    data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)
    spf = sr / FPS
    n_frames = max(1, int(math.ceil(len(data) / spf)))
    vals = []
    for i in range(n_frames):
        s = int(i * spf)
        e = min(len(data), int((i + 1) * spf))
        chunk = data[s:e]
        rms = float(np.sqrt(np.mean(chunk ** 2))) if len(chunk) > 0 else 0.0
        vals.append(rms)
    mx = max(vals) if vals else 1.0
    if mx < 1e-5:
        mx = 1.0
    return [round(min(1.0, (v / mx) * 1.15), 3) for v in vals]


def extract_podcast_intro():
    dst = os.path.join(OUT_DIR, "podcast_intro.wav")
    af = (
        "highpass=f=75,equalizer=f=240:width_type=o:width=1.2:g=1.5,"
        "equalizer=f=3100:width_type=o:width=1.4:g=1.8,"
        "acompressor=threshold=-18dB:ratio=2.8:attack=5:release=60,"
        "afade=t=in:st=0:d=0.03,afade=t=out:st=5.12:d=0.10,dynaudnorm,aresample=48000"
    )
    run([
        "ffmpeg", "-y", "-i", REF_VID1, "-t", "5.22", "-vn",
        "-af", af, "-ac", "1", "-c:a", "pcm_s16le", dst
    ])
    return dst


def extract_real_irfan_rekor():
    dst = os.path.join(OUT_DIR, "irfan_rekor.wav")
    af = (
        "highpass=f=90,equalizer=f=250:width_type=o:width=1.2:g=1.5,"
        "equalizer=f=3200:width_type=o:width=1.4:g=2.2,"
        "acompressor=threshold=-18dB:ratio=3.0:attack=5:release=60,"
        "afade=t=in:st=0:d=0.02,afade=t=out:st=1.70:d=0.06,dynaudnorm,aresample=48000"
    )
    run([
        "ffmpeg", "-y", "-ss", "6.02", "-to", "7.78", "-i", REF_REKOR,
        "-af", af, "-ac", "1", "-c:a", "pcm_s16le", dst
    ])
    return dst


def generate_sfx():
    # Comedic Turkish coffee "hüüüp!" slurp + satisfied "aaah" shimmer (0.62s)
    sip_dst = os.path.join(OUT_DIR, "sfx_coffee_sip.wav")
    run([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i", "anoisesrc=color=pink:duration=0.58:sample_rate=48000",
        "-f", "lavfi", "-i", "sine=frequency=440:duration=0.58:sample_rate=48000",
        "-filter_complex",
        "[0:a]bandpass=f=1350:width_type=q:w=2.4,tremolo=f=14:d=0.55,volume=1.15[n];"
        "[1:a]vibrato=f=9:d=0.4,volume=0.06[s];"
        "[n][s]amix=inputs=2:duration=shortest,afade=t=in:st=0:d=0.10,afade=t=out:st=0.40:d=0.18,aformat=channel_layouts=stereo",
        sip_dst
    ])
    # Crisp 05:00 morning alarm bell chime (0.55s)
    alarm_dst = os.path.join(OUT_DIR, "sfx_alarm_ring.wav")
    run([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i", "sine=frequency=1480:duration=0.55:sample_rate=48000",
        "-f", "lavfi", "-i", "sine=frequency=2220:duration=0.55:sample_rate=48000",
        "-filter_complex",
        "[0:a][1:a]amix=inputs=2,tremolo=f=18:d=0.85,afade=t=in:st=0:d=0.02,afade=t=out:st=0.40:d=0.15,volume=0.55,aformat=channel_layouts=stereo",
        alarm_dst
    ])


async def gen_tts_line(key, text, rate, pitch):
    mp3_path = os.path.join(OUT_DIR, f"{key}_raw.mp3")
    wav_path = os.path.join(OUT_DIR, f"{key}.wav")
    comm = edge_tts.Communicate(text, VOICE, rate=rate, pitch=pitch)
    await comm.save(mp3_path)

    af = (
        "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-42dB:"
        "stop_periods=-1:stop_duration=0.14:stop_threshold=-42dB,"
        "highpass=f=85,equalizer=f=220:width_type=o:width=1.2:g=2,"
        "equalizer=f=3200:width_type=o:width=1.4:g=1.5,"
        "acompressor=threshold=-18dB:ratio=3:attack=5:release=60,dynaudnorm,aresample=48000"
    )
    run(["ffmpeg", "-y", "-i", mp3_path, "-af", af, "-ac", "1", "-c:a", "pcm_s16le", wav_path])
    os.remove(mp3_path)
    return wav_path


async def main():
    rms_map = {}
    durations = {}

    podcast_wav = extract_podcast_intro()
    durations["podcast_intro"] = probe_duration(podcast_wav)
    rms_map["podcast_intro"] = compute_rms_per_frame(podcast_wav)
    print(f"Extracted podcast_intro: {durations['podcast_intro']:.3f}s")

    rekor_wav = extract_real_irfan_rekor()
    durations["irfan_rekor"] = probe_duration(rekor_wav)
    rms_map["irfan_rekor"] = compute_rms_per_frame(rekor_wav)
    print(f"Extracted REAL irfan_rekor: {durations['irfan_rekor']:.3f}s")

    generate_sfx()
    print("Generated sfx_coffee_sip.wav & sfx_alarm_ring.wav")

    for key, speaker, rate, pitch, text in TTS_LINES:
        wav_path = await gen_tts_line(key, text, rate, pitch)
        durations[key] = probe_duration(wav_path)
        rms_map[key] = compute_rms_per_frame(wav_path)
        print(f"Generated {key}: {durations[key]:.3f}s -> {text}")

    def sec_to_f(s):
        return int(round(s * FPS))

    # Build exact zero-gap 60 FPS timeline
    # Scene 0: Authentic Red-Lit Podcast Intro (0..318 = 5.30s)
    s0_start = 0
    podcast_start = 2
    podcast_dur = sec_to_f(durations["podcast_intro"])  # ~313 frames
    podcast_irfan_cut = podcast_start + 157  # 2.62s: İrfan Can speaks!
    podcast_laugh_cut = podcast_start + 259  # 4.32s: Merih laughs!
    s0_end = podcast_start + podcast_dur + 4
    cursor = s0_end

    # Scene 1: "Bu kasabada herkes İrfan Can Kahveci... Ben hariç."
    s1_start = cursor
    vo01_start = s1_start + 6
    vo01_dur = sec_to_f(durations["vo_01"])
    ben_haric_zoom = vo01_start + vo01_dur - 34
    s1_end = vo01_start + vo01_dur + 10
    cursor = s1_end

    # Scene 2: Immediate Free Kick + "Hadi lan, kıracaksın benim rekoru!" + Mascot Top-Corner Goal!
    s2_start = cursor
    vo02_start = s2_start + 6
    vo02_dur = sec_to_f(durations["vo_02"])
    irfan_rekor_start = vo02_start + vo02_dur + 6
    irfan_rekor_dur = sec_to_f(durations["irfan_rekor"])
    vo03_start = irfan_rekor_start + irfan_rekor_dur + 8
    vo03_dur = sec_to_f(durations["vo_03"])
    s2_mascot_kick = vo03_start + 28
    s2_mascot_goal = s2_mascot_kick + 46
    s2_end = max(vo03_start + vo03_dur + 12, s2_mascot_goal + 24)
    cursor = s2_end

    # Scene 3: Champions League Night — Atletico Madrid 7-0 Up -> Bicycle Kick Röveşata (7-1) + Turkish Coffee Sip!
    s3_start = cursor
    vo04_start = s3_start + 6
    vo04_dur = sec_to_f(durations["vo_04"])
    s3_rovesata_kick = vo04_start + vo04_dur - 66
    s3_rovesata_goal = s3_rovesata_kick + 42
    vo05_start = max(vo04_start + vo04_dur + 8, s3_rovesata_goal + 8)
    vo05_dur = sec_to_f(durations["vo_05"])
    s3_coffee_sip = vo05_start + vo05_dur - 54
    s3_end = vo05_start + vo05_dur + 12
    cursor = s3_end

    # Scene 4: ST7oJUS-pxc Iconic Spin-Dribble + Defender on Grass + Cool Hand Wave!
    s4_start = cursor
    vo06_start = s4_start + 6
    vo06_dur = sec_to_f(durations["vo_06"])
    s4_dribble_spin = s4_start + 34
    s4_cool_wave = vo06_start + vo06_dur - 78
    s4_end = vo06_start + vo06_dur + 14
    cursor = s4_end

    # Scene 5: Sunset Twist — Mascot Scores Top-Corner While Sipping Coffee Without Spilling!
    s5_start = cursor
    record_scratch = s5_start
    vo07_start = s5_start + 22
    vo07_dur = sec_to_f(durations["vo_07"])
    s5_mascot_kick = vo07_start + vo07_dur + 8
    s5_mascot_goal = s5_mascot_kick + 52
    vo08_start = s5_mascot_goal + 8
    vo08_dur = sec_to_f(durations["vo_08"])
    s5_end = vo08_start + vo08_dur + 14
    cursor = s5_end

    # Scene 6: Complete Uncut Triple HUSS! -> HUSS!! -> HUSS!!! + Deadpan Wink + Black Fade
    s6_start = cursor
    huss1 = s6_start
    huss2 = huss1 + 45
    huss3 = huss2 + 45
    wink = huss3 + 70
    fade_out = wink + 46
    total_duration = fade_out + 46

    lines = [
        {
            "id": "podcast_intro_a",
            "file": "audio/irfan_can/podcast_intro.wav",
            "startFrame": podcast_start,
            "endFrame": podcast_irfan_cut - 2,
            "durationSec": round((podcast_irfan_cut - 2 - podcast_start) / FPS, 3),
            "text": "Sabah erken maçlar biliyorsun, saat 5'te 7'de...",
            "speaker": "merih",
            "audioMuted": False,
            "isMasterPodcastAudio": True,
            "audioDurationFrames": podcast_dur + 4,
        },
        {
            "id": "podcast_intro_b",
            "file": "audio/irfan_can/podcast_intro.wav",
            "startFrame": podcast_irfan_cut,
            "endFrame": podcast_laugh_cut - 2,
            "durationSec": round((podcast_laugh_cut - 2 - podcast_irfan_cut) / FPS, 3),
            "text": "Golle uyandırmak istiyorum onları ya.",
            "speaker": "irfan",
            "audioMuted": True,
        },
    ]

    frame_lookup = {
        "vo_01": (vo01_start, vo01_dur),
        "vo_02": (vo02_start, vo02_dur),
        "irfan_rekor": (irfan_rekor_start, irfan_rekor_dur),
        "vo_03": (vo03_start, vo03_dur),
        "vo_04": (vo04_start, vo04_dur),
        "vo_05": (vo05_start, vo05_dur),
        "vo_06": (vo06_start, vo06_dur),
        "vo_07": (vo07_start, vo07_dur),
        "vo_08": (vo08_start, vo08_dur),
    }

    for key, speaker, _, _, text in TTS_LINES:
        sf, df = frame_lookup[key]
        lines.append({
            "id": key,
            "file": f"audio/irfan_can/{key}.wav",
            "startFrame": sf,
            "endFrame": sf + df,
            "durationSec": round(durations[key], 3),
            "text": text,
            "speaker": speaker,
        })
        if key == "vo_02":
            rsf, rdf = frame_lookup["irfan_rekor"]
            lines.append({
                "id": "irfan_rekor",
                "file": "audio/irfan_can/irfan_rekor.wav",
                "startFrame": rsf,
                "endFrame": rsf + rdf,
                "durationSec": round(durations["irfan_rekor"], 3),
                "text": "Hadi ulan, benim rekoru kıracaksın!",
                "speaker": "irfan",
            })

    manifest = {
        "fps": FPS,
        "durationFrames": total_duration,
        "durationSec": round(total_duration / FPS, 2),
        "markers": {
            "podcastStart": podcast_start,
            "podcastIrfanCut": podcast_irfan_cut,
            "podcastLaughCut": podcast_laugh_cut,
            "benHaricZoomFrame": ben_haric_zoom,
            "irfanRekorFrame": irfan_rekor_start,
            "s2MascotKickFrame": s2_mascot_kick,
            "s2MascotGoalFrame": s2_mascot_goal,
            "s3RovesataKickFrame": s3_rovesata_kick,
            "s3RovesataGoalFrame": s3_rovesata_goal,
            "s3CoffeeSipFrame": s3_coffee_sip,
            "s4DribbleSpinFrame": s4_dribble_spin,
            "s4CoolWaveFrame": s4_cool_wave,
            "recordScratchFrame": record_scratch,
            "s5MascotKickFrame": s5_mascot_kick,
            "s5MascotGoalFrame": s5_mascot_goal,
            "tripleHuss1Frame": huss1,
            "tripleHuss2Frame": huss2,
            "tripleHuss3Frame": huss3,
            "winkFrame": wink,
            "fadeOutStartFrame": fade_out,
        },
        "hussHits": [
            {"frame": huss1, "file": "audio/gs_town/huss_068.wav", "duration": 42, "hasBoom": False, "label": "HUSS!"},
            {"frame": huss2, "file": "audio/gs_town/huss_068.wav", "duration": 42, "hasBoom": False, "label": "HUSS!!"},
            {"frame": huss3, "file": "audio/gs_town/huss_068.wav", "duration": 44, "hasBoom": True, "label": "HUSS!!!"},
        ],
        "scenes": {
            "s0PodcastHook": {"start": s0_start, "end": s0_end},
            "s1TownIntro": {"start": s1_start, "end": s1_end},
            "s2FreeKickRekor": {"start": s2_start, "end": s2_end},
            "s3AtleticoRovesata": {"start": s3_start, "end": s3_end},
            "s4CoolWaveDribble": {"start": s4_start, "end": s4_end},
            "s5CoffeeFreeKick": {"start": s5_start, "end": s5_end},
            "s6TripleHussWink": {"start": s6_start, "end": total_duration},
        },
        "lines": lines,
    }

    with open(os.path.join(OUT_DIR, "vo_rms.json"), "w", encoding="utf-8") as f:
        json.dump(rms_map, f)
    with open(os.path.join(OUT_DIR, "vo_manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print(f"\nDONE! Total duration: {total_duration} frames ({total_duration/FPS:.2f}s)")
    print(json.dumps(manifest["scenes"], indent=2))
    print(json.dumps(manifest["markers"], indent=2))


if __name__ == "__main__":
    asyncio.run(main())
