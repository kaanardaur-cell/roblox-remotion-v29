"""
Engine V26 EPIC Audio Upgrade for DerbiYanlisTribunV26:
Preserves the verified single-voice Turkish Puck `vo_master.wav` and generates
Hollywood-grade stadium sound design:
  * sfx_crowd_roar_bed.wav   (52,000-seat Turkish derby ambience that CUTS DEAD on slip-up!)
  * sfx_epic_horror_braam.wav(vinyl scratch + chilling Inception/horror brass braam!)
  * sfx_heartbeat_dread.wav  (loud slow cinematic ba-DUM... ba-DUM... during 13-man glare!)
  * bgm_epic_derby.wav       (cinematic stadium drums -> DEAD SILENCE -> frantic brass/drum chase!)
"""
import json
import math
import random
import struct
import subprocess
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio" / "derbi_yanlis_tribun_v26"
MANIFEST = json.loads((OUT_DIR / "manifest.json").read_text(encoding="utf-8"))
FPS = MANIFEST["fps"]
TOTAL_SEC = MANIFEST["totalSeconds"]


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


def synth_crowd_roar_bed(path: Path, total_sec: float, goal_sec: float, silence_sec: float, chase_sec: float, sr: int = 48000) -> None:
    """52,000-seat live Turkish derby roar bed with goal eruption -> INSTANT DEAD SILENCE -> chase uproar!"""
    n = int(sr * total_sec)
    rng = random.Random(19051907)
    lp1, lp2, hp_prev = 0.0, 0.0, 0.0
    buf = [0.0] * n
    for i in range(n):
        t = i / sr
        if silence_sec <= t < chase_sec:
            buf[i] = 0.0
            continue
        nz = rng.random() * 2 - 1
        lp1 = lp1 * 0.945 + nz * 0.055
        lp2 = lp2 * 0.84 + lp1 * 0.16
        # Subtle rhythmic stadium chant swell
        chant = 0.82 + 0.18 * math.sin(2 * math.pi * 1.15 * t)
        # Huge surge right after penalty goal!
        goal_swell = 1.0
        if goal_sec <= t < silence_sec:
            dt = t - goal_sec
            goal_swell = 1.0 + 0.95 * math.exp(-dt * 0.45)
        elif t >= chase_sec:
            goal_swell = 1.25
        # Sharp cutoff into silence at silence_sec
        cut_env = 1.0
        if silence_sec - 0.06 <= t < silence_sec:
            cut_env = max(0.0, (silence_sec - t) / 0.06)
        fade = min(1.0, t / 0.35) * min(1.0, max(0.0, (total_sec - t) / 0.6))
        sig = (lp1 * 0.42 + lp2 * 0.68) * chant * goal_swell * cut_env * fade
        hp_prev = hp_prev * 0.992 + sig * 0.008
        buf[i] = (sig - hp_prev) * 0.64

    raw = path.with_suffix(".raw.wav")
    write_stereo_wav(raw, buf, sr)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(raw),
            "-af", "bandpass=f=720:width_type=h:w=1100,loudnorm=I=-23:TP=-2.0:LRA=8",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(path),
        ],
        check=True,
    )
    raw.unlink(missing_ok=True)


def synth_epic_horror_braam(path: Path, sr: int = 48000) -> None:
    """Record scratch freeze + colossal chilling cinematic brass BRAAM + eerie high violin shimmer!"""
    dur = 2.8
    n = int(sr * dur)
    out = []
    p_sc = 0.0
    for i in range(n):
        t = i / sr
        # Instant comedic vinyl stop (0..0.18s)
        sc = 0.0
        if t < 0.19:
            u = t / 0.19
            p_sc += 2 * math.pi * (860.0 * (1.0 - 0.82 * u)) / sr
            sc = math.sin(p_sc) * (1.0 - u) * 0.55
        # Deep cinema horn BRAAM (t=0.14..2.75s)
        braam = 0.0
        if t >= 0.12:
            dt = t - 0.12
            env = min(1.0, dt / 0.06) * math.exp(-dt * 1.15)
            f0 = 55.0  # A1 deep cinema brass
            raw_b = (
                math.sin(2 * math.pi * f0 * dt) * 0.55
                + math.sin(2 * math.pi * f0 * 2.0 * dt) * 0.35
                + math.sin(2 * math.pi * f0 * 3.01 * dt) * 0.22
                + math.sin(2 * math.pi * f0 * 4.02 * dt) * 0.12
            )
            braam = math.tanh(raw_b * 1.85) * env * 0.72
            # Subtle dissonant horror violin tension sheen
            violin = (
                math.sin(2 * math.pi * 1318.5 * dt) * 0.06
                + math.sin(2 * math.pi * 1396.9 * dt) * 0.055
            ) * min(1.0, dt / 0.45) * math.exp(-dt * 0.75)
            braam += violin
        out.append(max(-0.96, min(0.96, sc + braam)))
    write_stereo_wav(path, out, sr)


def synth_heartbeat_dread(path: Path, sr: int = 48000) -> None:
    """Heavy pounding cinema heartbeat (ba-DUM... ba-DUM...) during the 13-man glare!"""
    dur = 6.2
    n = int(sr * dur)
    out = [0.0] * n
    cycle = 0.96
    for i in range(n):
        t = i / sr
        ct = t % cycle
        s = 0.0
        # Lub (t=0.0)
        if ct < 0.16:
            f = 72.0 * math.exp(-ct * 16.0) + 38.0
            s += math.sin(2 * math.pi * f * ct) * math.exp(-ct * 14.0) * 0.72
        # Dub (t=0.22)
        if 0.22 <= ct < 0.42:
            dt = ct - 0.22
            f = 92.0 * math.exp(-dt * 18.0) + 42.0
            s += math.sin(2 * math.pi * f * dt) * math.exp(-dt * 12.0) * 0.92
        env = min(1.0, t / 0.2) * min(1.0, (dur - t) / 0.4)
        out[i] = math.tanh(s * 1.2) * env * 0.78
    write_stereo_wav(path, out, sr)


def synth_epic_derby_bgm(path: Path, total_sec: float, silence_sec: float, chase_sec: float, sr: int = 48000) -> None:
    """Epic cinematic war-drum stadium tension -> TOTAL DEAD SILENCE -> heroic frantic orchestral chase!"""
    n = int(sr * total_sec)
    buf = [0.0] * n
    roots_pre = [73.42, 65.41, 58.27, 65.41]
    roots_chase = [73.42, 87.31, 98.00, 110.00]
    staccato = [293.66, 349.23, 440.0, 392.0, 440.0, 523.25, 440.0, 392.0]

    for i in range(n):
        t = i / sr
        if silence_sec <= t < chase_sec:
            buf[i] = 0.0
            continue
        is_chase = t >= chase_sec
        bpm = 158.0 if is_chase else 126.0
        beat_sec = 60.0 / bpm
        bp = t / beat_sec
        bi = int(bp)
        bt = (bp - bi) * beat_sec

        # Massive cinematic taiko / stadium war drum kick
        kick = 0.0
        if bt < 0.22:
            kf = (148.0 if is_chase else 112.0) * math.exp(-bt * 24.0) + 40.0
            kick = math.sin(2 * math.pi * kf * bt) * math.exp(-bt * 10.5) * (0.64 if is_chase else 0.48)

        # Rapid 16th-note driving thriller snare / rim percussion on chase!
        snare = 0.0
        sub_bt = (bp * (2.0 if is_chase else 1.0)) % 1.0 * (beat_sec / (2.0 if is_chase else 1.0))
        if (is_chase or bi % 2 == 1) and sub_bt < 0.09:
            nz = math.sin(i * 0.713) * math.cos(i * 2.13)
            snare = nz * math.exp(-sub_bt * 30.0) * (0.28 if is_chase else 0.18)

        bar = (bi // 4) % 4
        rf = roots_chase[bar] if is_chase else roots_pre[bar]
        bass = math.tanh((math.sin(2 * math.pi * rf * t) + 0.45 * math.sin(4 * math.pi * rf * t)) * 1.6) * (0.30 if is_chase else 0.24)

        # Driving heroic staccato strings/brass lead during escape chase!
        lead = 0.0
        if is_chase:
            lf = staccato[bi % len(staccato)]
            lead = (
                math.sin(2 * math.pi * lf * t) * 0.18
                + math.sin(2 * math.pi * lf * 2.0 * t) * 0.07
            ) * math.exp(-bt * 5.2)

        fade = min(1.0, t / 0.25) * min(1.0, max(0.0, (total_sec - t) / 0.5))
        buf[i] = (kick + snare + bass + lead) * 0.65 * fade

    raw = path.with_suffix(".raw.wav")
    write_stereo_wav(raw, buf, sr)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(raw),
            "-af", "lowpass=f=7800,loudnorm=I=-21:TP=-2.0:LRA=7",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(path),
        ],
        check=True,
    )
    raw.unlink(missing_ok=True)


def main() -> None:
    goal_sec = 1356 / FPS
    silence_sec = 1575 / FPS
    chase_sec = 2085 / FPS
    synth_crowd_roar_bed(OUT_DIR / "sfx_crowd_roar_bed.wav", TOTAL_SEC, goal_sec, silence_sec, chase_sec)
    synth_epic_horror_braam(OUT_DIR / "sfx_epic_horror_braam.wav")
    synth_heartbeat_dread(OUT_DIR / "sfx_heartbeat_dread.wav")
    synth_epic_derby_bgm(OUT_DIR / "bgm_epic_derby.wav", TOTAL_SEC, silence_sec, chase_sec)
    print("ALL EPIC DERBY AUDIO LAYERS SYNTHESIZED!", flush=True)


if __name__ == "__main__":
    main()
