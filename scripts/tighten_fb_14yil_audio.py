"""
Tightens Puck narration for Fenerbahce14YilAnalizV23:
- Strips internal >80ms pauses + applies 1.12x energetic sports flow
- Exports clean 30fps manifest (~2580f, ~86s) for snappy Shorts pacing & fast render!
"""
import json
import subprocess
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from audio_pipeline_v23 import build_weighted_words, extract_rms_60fps  # noqa: E402

OUT_DIR = ROOT / "public" / "audio" / "fb_14yil_v23"
TMP_DIR = OUT_DIR / "_tight_tmp"
MANIFEST_PATH = OUT_DIR / "manifest.json"
VO_MASTER = OUT_DIR / "vo_master.wav"
OLD_FPS = 60
TARGET_FPS = 30


def main():
    old_manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    old_lines = old_manifest["lines"]
    TMP_DIR.mkdir(parents=True, exist_ok=True)

    orig_backup = OUT_DIR / "vo_master_orig_puck.wav"
    if not orig_backup.exists():
        orig_backup.write_bytes(VO_MASTER.read_bytes())

    cur_frame = 5
    new_items = []
    ffmpeg_inputs = []
    filter_parts = []

    for i, ln in enumerate(old_lines):
        t0 = ln["startFrame"] / float(OLD_FPS)
        t1 = ln["endFrame"] / float(OLD_FPS)
        seg_wav = TMP_DIR / f"seg_{i:02d}.wav"

        af = (
            "silenceremove=start_periods=1:start_silence=0.02:start_threshold=-40dB:"
            "stop_periods=-1:stop_duration=0.085:stop_threshold=-36dB,"
            "areverse,silenceremove=start_periods=1:start_silence=0.02:start_threshold=-40dB,areverse,"
            "atempo=1.12,loudnorm=I=-14:TP=-1.5:LRA=8"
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

        rms = extract_rms_60fps(seg_wav, TARGET_FPS)
        n_f = len(rms)
        start_f = cur_frame
        end_f = start_f + n_f
        delay_ms = int(round((start_f / float(TARGET_FPS)) * 1000))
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
        cur_frame = end_f + 3

    total_frames = cur_frame + 16
    total_sec = total_frames / float(TARGET_FPS)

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
    orig_backup.unlink(missing_ok=True)

    new_manifest = {
        "fps": TARGET_FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 2),
        "voFile": "audio/fb_14yil_v23/vo_master.wav",
        "lines": new_items,
    }
    MANIFEST_PATH.write_text(json.dumps(new_manifest, indent=2), encoding="utf-8")
    print(f"FB_14YIL_TIGHT_OK | {total_frames}f ({total_sec:.2f}s @ {TARGET_FPS}fps)")


if __name__ == "__main__":
    main()
