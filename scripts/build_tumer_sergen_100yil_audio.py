"""
Engine V28 — Real Viral Turkish Football Audio -> Epic 3D Cinema Reenactment:
  "TÜMER METİN ANLATIYOR: SERGEN'İN 100. YIL ŞAMPİYONLUK GOLÜ! (GERÇEK SES)"

Uses 100% REAL archival audio (ZERO AI TTS!):
  1. Tümer Metin's legendary 2M-view 3 Adam story (`tumer_114s.wav`) — seamless breath-pause edits
     covering Nevzat Demir Tesisleri twin-room dreams -> Sergen & Tümer vs Bülent ("Tom & Jerry")
     -> Sergen's foot feint -> Tümer's Mondragon empty-net dream -> Sergen's genius angled pass
     -> "Ben Sergen'in filminde yardımcı oyuncuyum!"
  2. Real 2003 İnönü Stadium archival commentary by Ercan Taner (`ercan_gol.wav`):
     "Sergen! Yanında Tümer var! Tümer topu aldı! SERGEN VE GOOOOOOL!! SERGEN ATTI, ŞAMPİYONLUK GELDİ!!"
  3. Custom Epic Emotional Cinema Piano + Swelling Strings Score (`bgm_epic_100yil.wav`) that
     underlies Tümer's story softly and swells heroically into the 2003 goal climax!
"""
import json
import math
import random
import struct
import subprocess
import wave
from pathlib import Path
from typing import Any

from audio_pipeline_v23 import build_weighted_words, extract_rms_60fps

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio" / "tumer_sergen_100yil"
SRC_DIR = OUT_DIR / "_src"
FPS = 60

TUMER_SRC = SRC_DIR / "tumer_114s.wav"
ERCAN_SRC = SRC_DIR / "ercan_gol.wav"

# Clean breath-pause-aligned segments from real archival audio (ZERO mid-word chops!)
# Speed 1.06 on Tümer keeps his real voice 100% natural while tightening mobile Shorts rhythm;
# Ercan Taner's legendary goal call stays 100% pure untouched 1.00x!
SEGMENTS: list[dict[str, Any]] = [
    {
        "id": "seg01_nevzat_demir",
        "src": TUMER_SRC,
        "t0": 35.85,
        "t1": 53.95,
        "speed": 1.06,
        "speaker": "tumer",
        "caption_blocks": [
            (0.00, 3.60, "Bir gece önce NEVZAT DEMİR tesislerinde düşünüyorsun...", ["NEVZAT", "DEMİR"]),
            (3.60, 7.60, "Diyorsun ki: Maç 1-0 TÜMER METİN biter, şampiyonluk gelir!", ["1-0", "TÜMER", "METİN"]),
            (7.60, 10.75, "Kendince bi senaryo oynuyorsun kafanda...", []),
            (10.75, 13.70, "Ama yan odada SERGEN de oynuyor o senaryoyu!", ["SERGEN"]),
            (13.70, 17.05, "O da diyor ki: 1-0 SERGEN YALÇIN golüyle biter!", ["SERGEN", "YALÇIN"]),
        ],
    },
    {
        "id": "seg02_tom_jerry",
        "src": TUMER_SRC,
        "t0": 56.65,
        "t1": 65.45,
        "speed": 1.06,
        "speaker": "tumer",
        "caption_blocks": [
            (0.00, 3.20, "Top SERGEN'le BÜLENT karşı karşıya kaldığında...", ["SERGEN'LE", "BÜLENT"]),
            (3.20, 4.95, "Bu TOM VE JERRY gibidir!", ["TOM", "JERRY"]),
            (4.95, 8.25, "Yanına da ben geldiysem Bülent'in hali İÇLER ACISI!", ["İÇLER", "ACISI"]),
        ],
    },
    {
        "id": "seg03_feint_mondragon",
        "src": TUMER_SRC,
        "t0": 70.85,
        "t1": 88.85,
        "speed": 1.06,
        "speaker": "tumer",
        "caption_blocks": [
            (0.00, 4.65, "Sergen driblinge başladı, AYAK DEĞİŞTİRME metodu var...", ["AYAK", "DEĞİŞTİRME"]),
            (4.65, 7.65, "Ayağı değiştirdi, Bülent GERİ GERİ koşmaya başladı!", ["GERİ"]),
            (7.65, 10.35, "Dedim ki: BENİM SENARYOM GERÇEK OLUYOR!", ["SENARYOM", "GERÇEK"]),
            (10.35, 14.35, "Sergen çıkaracak, MONDRAGON'la karşı karşıya kalacağım...", ["MONDRAGON'LA"]),
            (14.35, 16.95, "Göstereceğim, çekeceğim, BOŞ KALEYE vuracağım!", ["BOŞ", "KALEYE"]),
        ],
    },
    {
        "id": "seg04_yardimci_oyuncu",
        "src": TUMER_SRC,
        "t0": 89.65,
        "t1": 112.90,
        "speed": 1.06,
        "speaker": "tumer",
        "caption_blocks": [
            (0.00, 2.35, "Ne zaman top Sergen'in ayağından çıktı...", ["SERGEN'İN"]),
            (2.35, 5.35, "Ben o zaman YARDIMCI OYUNCU olduğumu anladım!", ["YARDIMCI", "OYUNCU"]),
            (5.35, 9.25, "Çünkü Sergen o topu öyle bi attı ki... AÇILI!", ["AÇILI"]),
            (9.25, 12.10, "Mecbur ONA ÇIKARMAK zorundasın!", ["ÇIKARMAK"]),
            (12.10, 17.50, "Golü at diye atmadı, BEN Bİ DAHA ALAYIM diye attı!", ["Bİ", "DAHA", "ALAYIM"]),
            (17.50, 21.90, "Anladım ki ben SERGEN'İN FİLMİNDE YARDIMCI OYUNCUYUM!", ["SERGEN'İN", "YARDIMCI", "OYUNCUYUM"]),
        ],
    },
    {
        "id": "seg05_ercan_gol",
        "src": ERCAN_SRC,
        "t0": 5.05,
        "t1": 18.45,
        "speed": 1.00,
        "speaker": "ercan",
        "caption_blocks": [
            (0.00, 2.25, "SERGEN! Yanında Tümer var!", ["SERGEN"]),
            (2.25, 4.30, "Tümer'e doğru... TÜMER TOPU ALDI!", ["TÜMER"]),
            (4.30, 7.60, "SERGEN VE GOOOOOOOL!!", ["SERGEN", "GOOOOOOOL"]),
            (7.60, 10.75, "SERGEN ATTI! ŞAMPİYONLUK GELDİ!!", ["SERGEN", "ŞAMPİYONLUK"]),
            (10.75, 13.40, "SERGEN ATTI, ŞAMPİYONLUK GELDİ!! ★ 100. YIL ★", ["100.", "YIL", "ŞAMPİYONLUK"]),
        ],
    },
]


def write_stereo_wav(path: Path, samples: list[float], sr: int = 48000) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        buf = bytearray()
        for s in samples:
            v = max(-32767, min(32767, int(max(-0.98, min(0.98, s)) * 32767.0)))
            buf.extend(struct.pack("<hh", v, v))
        wf.writeframes(bytes(buf))


def synth_epic_100yil_bgm(path: Path, total_sec: float, climax_sec: float, sr: int = 48000) -> None:
    """
    Epic Nostalgic Football Cinema Score (Hans Zimmer / Netflix Documentary style!):
    - Warm emotional minor piano arpeggio + lush cello/string pad during Tümer's story
    - Swells heroically with booming timpani & bright brass fifths right on Ercan Taner's goal climax!
    - Proper phase accumulation everywhere (ZERO glitch!)
    """
    n = int(sr * total_sec)
    buf = [0.0] * n
    # Emotional epic progression: Am -> F -> C -> G (timeless football nostalgia!)
    chords = [
        [220.00, 261.63, 329.63, 440.00],  # Am
        [174.61, 220.00, 261.63, 349.23],  # F
        [130.81, 196.00, 261.63, 329.63],  # C
        [196.00, 246.94, 293.66, 392.00],  # G
    ]
    basses = [110.00, 87.31, 65.41, 98.00]
    arp = [0, 1, 2, 3, 2, 1, 2, 3]
    beat_sec = 60.0 / 92.0

    str_phases = [0.0, 0.0, 0.0, 0.0]
    bass_phase = 0.0
    piano_phase = 0.0

    for i in range(n):
        t = i / sr
        bp = t / beat_sec
        bar = (int(bp) // 4) % len(chords)
        step = int(bp * 2.0) % len(arp)
        st = ((bp * 2.0) - int(bp * 2.0)) * (beat_sec * 0.5)

        in_climax = t >= climax_sec - 0.8
        climax_ramp = max(0.0, min(1.0, (t - (climax_sec - 1.2)) / 2.2))

        # Lush warm string ensemble pad (swells dramatically at climax!)
        pad = 0.0
        for ci, cf in enumerate(chords[bar]):
            str_phases[ci] += (2.0 * math.pi * cf) / sr
            p = str_phases[ci]
            pad += (math.sin(p) + 0.22 * math.sin(2.0 * p) + 0.08 * math.sin(3.0 * p)) * 0.095
        pad *= 0.45 + 0.75 * climax_ramp

        # Delicate cinema piano arpeggio
        pf = chords[bar][arp[step]] * (2.0 if in_climax else 1.0)
        piano_phase += (2.0 * math.pi * pf) / sr
        p_env = min(1.0, st / 0.012) * math.exp(-st * 4.5)
        piano = (math.sin(piano_phase) + 0.20 * math.sin(2.0 * piano_phase)) * p_env * (0.14 + 0.06 * climax_ramp)

        # Deep warm cello/sub-bass foundation
        bass_phase += (2.0 * math.pi * basses[bar]) / sr
        bass = (math.sin(bass_phase) + 0.18 * math.sin(2.0 * bass_phase)) * (0.20 + 0.16 * climax_ramp)

        # Epic cinema drum pulse entering on climax!
        drum = 0.0
        if in_climax:
            bt = (bp - int(bp)) * beat_sec
            if bt < 0.22:
                df = 95.0 * math.exp(-bt * 18.0) + 40.0
                drum = math.sin(2.0 * math.pi * df * bt) * math.exp(-bt * 12.0) * 0.42 * climax_ramp

        fade = min(1.0, t / 0.6) * min(1.0, max(0.0, (total_sec - t) / 1.2))
        buf[i] = (pad + piano + bass + drum) * 0.72 * fade

    raw = path.with_suffix(".raw.wav")
    write_stereo_wav(raw, buf, sr)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(raw),
            "-af", "lowpass=f=5200,loudnorm=I=-23:TP=-2.0:LRA=7",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(path),
        ],
        check=True,
    )
    raw.unlink(missing_ok=True)


def synth_whoosh(path: Path, sr: int = 48000) -> None:
    dur = 0.36
    n = int(sr * dur)
    rng = random.Random(1903)
    lp = 0.0
    out = []
    for i in range(n):
        t = i / sr
        u = t / dur
        lp = lp * 0.84 + (rng.random() * 2 - 1) * 0.16
        env = math.sin(u * math.pi)
        out.append(lp * env * 0.75)
    write_stereo_wav(path, out, sr)


def synth_kick_boom(path: Path, sr: int = 48000) -> None:
    """Thunderbolt left-foot Sergen strike boom + crisp leather thwack!"""
    dur = 0.55
    n = int(sr * dur)
    rng = random.Random(1904)
    out = []
    for i in range(n):
        t = i / sr
        f = 155.0 * math.exp(-t * 18.0) + 42.0
        sub = math.sin(2 * math.pi * f * t) * math.exp(-t * 7.5) * 0.82
        slap = (rng.random() * 2 - 1) * math.exp(-t * 55.0) * 0.45
        out.append(sub + slap)
    write_stereo_wav(path, out, sr)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    tmp_dir = OUT_DIR / "_tmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    cur_frame = 8
    ff_in: list[str] = []
    flt: list[str] = []
    manifest_segments: list[dict[str, Any]] = []
    caption_beats: list[dict[str, Any]] = []
    climax_start_sec = 0.0

    for i, seg in enumerate(SEGMENTS):
        seg_wav = tmp_dir / f"seg_{i:02d}.wav"
        dur_src = seg["t1"] - seg["t0"]
        af_parts = [
            f"atrim=start={seg['t0']:.3f}:duration={dur_src:.3f}",
            "asetpts=PTS-STARTPTS",
            "highpass=f=85",
            f"atempo={seg['speed']:.3f}",
            "afade=t=in:st=0:d=0.05",
            f"afade=t=out:st={max(0.1, (dur_src / seg['speed']) - 0.08):.3f}:d=0.08",
            "loudnorm=I=-15:TP=-1.2:LRA=8",
        ]
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error", "-i", str(seg["src"]),
                "-af", ",".join(af_parts),
                "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
                str(seg_wav),
            ],
            check=True,
        )
        rms = extract_rms_60fps(seg_wav, FPS)
        sf = cur_frame
        ef = sf + len(rms)
        if seg["id"] == "seg05_ercan_gol":
            climax_start_sec = sf / FPS

        delay_ms = int(round((sf / FPS) * 1000))
        ff_in.extend(["-i", str(seg_wav)])
        flt.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[a{i}]")

        seg_dur_sec = len(rms) / FPS
        for bi, (bt0, bt1, btext, bred) in enumerate(seg["caption_blocks"]):
            bf0 = sf + int(round(min(bt0, seg_dur_sec - 0.1) * FPS))
            bf1 = sf + int(round(min(bt1, seg_dur_sec) * FPS))
            if bf1 <= bf0 + 4:
                bf1 = min(ef, bf0 + 12)
            caption_beats.append({
                "id": f"{seg['id']}_c{bi:02d}",
                "startFrame": bf0,
                "endFrame": bf1,
                "mode": "goldQuote" if seg["speaker"] == "ercan" else "default",
                "redWords": bred,
                "words": build_weighted_words(btext, bf0, bf1),
            })

        manifest_segments.append({
            "id": seg["id"],
            "speaker": seg["speaker"],
            "startFrame": sf,
            "endFrame": ef,
            "durationSec": round(seg_dur_sec, 3),
            "rms": rms,
        })
        # Crisp breath transition between cuts (slightly dramatic 0.22s beat right before Ercan Taner's climax!)
        gap_frames = 14 if i == 3 else 5
        cur_frame = ef + gap_frames

    total_frames = cur_frame + 36
    total_sec = total_frames / FPS
    labels = "".join(f"[a{i}]" for i in range(len(SEGMENTS)))
    amix = (
        f"{';'.join(flt)};"
        f"{labels}amix=inputs={len(SEGMENTS)}:duration=longest:normalize=0,"
        f"apad=whole_dur={total_sec:.3f},alimiter=limit=0.96[out]"
    )
    vo_master = OUT_DIR / "vo_master.wav"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", *ff_in,
            "-filter_complex", amix, "-map", "[out]",
            "-t", f"{total_sec:.3f}", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            str(vo_master),
        ],
        check=True,
    )

    synth_epic_100yil_bgm(OUT_DIR / "bgm_epic_100yil.wav", total_sec, climax_start_sec)
    synth_whoosh(OUT_DIR / "sfx_whoosh_flashback.wav")
    synth_kick_boom(OUT_DIR / "sfx_kick_boom.wav")

    manifest = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 3),
        "climaxStartFrame": int(round(climax_start_sec * FPS)),
        "voFile": "audio/tumer_sergen_100yil/vo_master.wav",
        "bgmFile": "audio/tumer_sergen_100yil/bgm_epic_100yil.wav",
        "segments": manifest_segments,
        "captions": caption_beats,
    }
    (OUT_DIR / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(f"\n=== DONE: {total_sec:.2f}s ({total_frames} frames @ {FPS}fps) ===", flush=True)
    for s in manifest_segments:
        print(f"  {s['id']} ({s['speaker']}): [{s['startFrame']}..{s['endFrame']}] ({s['durationSec']:.2f}s)", flush=True)


if __name__ == "__main__":
    main()
