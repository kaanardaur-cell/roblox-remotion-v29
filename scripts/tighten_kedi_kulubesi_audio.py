"""
Tightens existing Gemini Puck `vo_master.wav` lines for BuKasabadaKediKulubesiV23:
- Cuts internal pauses >0.10s and speeds flow slightly (`atempo=1.07`) while preserving Puck emotion
- Tightens inter-line gaps to 0.06s (4f) so narration flows seamlessly with zero dead air!
"""
import json
import subprocess
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from audio_pipeline_v23 import build_weighted_words, extract_rms_60fps  # noqa: E402

OUT_DIR = ROOT / "public" / "audio" / "kedi_kulubesi_v23"
TMP_DIR = OUT_DIR / "_tight_tmp"
MANIFEST_PATH = OUT_DIR / "manifest.json"
VO_MASTER = OUT_DIR / "vo_master.wav"
FPS = 60


def main():
    old_manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    old_lines = old_manifest["lines"]
    TMP_DIR.mkdir(parents=True, exist_ok=True)

    # Backup original master once before modifying
    orig_backup = OUT_DIR / "vo_master_orig_puck.wav"
    if not orig_backup.exists():
        orig_backup.write_bytes(VO_MASTER.read_bytes())

    cur_frame = 8
    new_items = []
    ffmpeg_inputs = []
    filter_parts = []

    for i, ln in enumerate(old_lines):
        t0 = ln["startFrame"] / float(FPS)
        t1 = ln["endFrame"] / float(FPS)
        seg_wav = TMP_DIR / f"seg_{i:02d}.wav"

        # Extract line from original Puck master, trim internal >0.10s pauses & apply 1.07x natural flow
        af = (
            "silenceremove=start_periods=1:start_silence=0.02:start_threshold=-40dB:"
            "stop_periods=-1:stop_duration=0.10:stop_threshold=-36dB,"
            "areverse,silenceremove=start_periods=1:start_silence=0.02:start_threshold=-40dB,areverse,"
            "atempo=1.07,loudnorm=I=-14:TP=-1.5:LRA=8"
        )
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-ss", f"{t0:.3f}", "-to", f"{t1:.3f}",
                "-i", str(orig_backup),
                "-af", af,
                "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
                str(seg_wav),
            ],
            check=True,
        )

        rms = extract_rms_60fps(seg_wav, FPS)
        n_f = len(rms)
        start_f = cur_frame
        end_f = start_f + n_f
        delay_ms = int(round((start_f / float(FPS)) * 1000))
        ffmpeg_inputs.extend(["-i", str(seg_wav)])
        filter_parts.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[a{i}]")

        new_items.append({
            "id": ln["id"],
            "speaker": ln["speaker"],
            "text": ln["text"],
            "mood": ln["mood"],
            "sfx": ln["sfx"],
            "startFrame": start_f,
            "endFrame": end_f,
            "words": build_weighted_words(ln["text"], start_f, end_f),
            "rms": rms,
        })
        # Tight 4-frame (0.067s) gap between lines, 8-frame breath before final dog twist!
        gap_f = 8 if i == len(old_lines) - 2 else 4
        cur_frame = end_f + gap_f

    total_frames = cur_frame + 28
    total_sec = total_frames / float(FPS)

    mix_labels = "".join(f"[a{i}]" for i in range(len(new_items)))
    amix = f"{';'.join(filter_parts)};{mix_labels}amix=inputs={len(new_items)}:duration=longest:normalize=0,apad=whole_dur={total_sec:.3f},alimiter=limit=0.95[out]"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            *ffmpeg_inputs,
            "-filter_complex", amix,
            "-map", "[out]",
            "-t", f"{total_sec:.3f}",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            str(VO_MASTER),
        ],
        check=True,
    )

    for f in TMP_DIR.glob("*"):
        f.unlink(missing_ok=True)
    TMP_DIR.rmdir()
    # Remove backup so public/ stays lean
    orig_backup.unlink(missing_ok=True)

    new_manifest = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 2),
        "voFile": "audio/kedi_kulubesi_v23/vo_master.wav",
        "lines": new_items,
    }
    MANIFEST_PATH.write_text(json.dumps(new_manifest, indent=2), encoding="utf-8")
    print(f"TIGHTENED_PUCK_OK | {total_frames}f ({total_sec:.2f}s @ {FPS}fps)")
    for it in new_items:
        print(f"  {it['id']} {it['startFrame']}..{it['endFrame']}f: {it['text']}")


if __name__ == "__main__":
    main()
