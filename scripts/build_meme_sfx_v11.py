import math
import os
import struct
import wave

ROOT = r"C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "memes_v11")
os.makedirs(OUT_DIR, exist_ok=True)
SR = 44100


def write_wav(name, samples):
    path = os.path.join(OUT_DIR, name)
    # Soft peak limit to -6 dB (0.50 linear ceiling, clean & never harsh)
    peak = max((abs(s) for s in samples), default=1.0)
    scale = 0.56 / max(peak, 1e-6)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for s in samples:
            v = max(-0.98, min(0.98, math.tanh(s * scale * 1.15)))
            buf.extend(struct.pack("<h", int(v * 32767)))
        wf.writeframes(bytes(buf))
    print("  OK:", name)


def lcg(seed):
    s = seed & 0xFFFFFFFF
    while True:
        s = (1664525 * s + 1013904223) & 0xFFFFFFFF
        yield (s / 2147483648.0) - 1.0


def build_all():
    # 1. vine_boom_heavy.wav
    n = int(SR * 1.45)
    ph = 0.0
    out = []
    for i in range(n):
        t = i / SR
        f = 120.0 * math.exp(-t * 5.0) + 38.0
        ph += 2 * math.pi * f / SR
        env = math.exp(-t * 2.5) * (1 - math.exp(-t * 180))
        out.append((math.sin(ph) + 0.25 * math.sin(ph * 2) * math.exp(-t * 6)) * env)
    write_wav("vine_boom_heavy.wav", out)

    # 2. metal_pipe_drop.wav (inharmonic resonant steel clang)
    n = int(SR * 1.9)
    rng = lcg(12)
    freqs = [418.0, 689.0, 1134.0, 1692.0, 2345.0, 3110.0]
    out = []
    for i in range(n):
        t = i / SR
        w = next(rng) * math.exp(-t * 38.0) * 0.55
        ring = sum(math.sin(2 * math.pi * f * t) * math.exp(-t * (1.8 + idx * 0.65)) / (idx + 1) ** 0.5 for idx, f in enumerate(freqs))
        out.append(w + ring * 0.55)
    write_wav("metal_pipe_drop.wav", out)

    # 3. boowomp_sad.wav (SpongeBob descending brass boowomp)
    n = int(SR * 1.05)
    ph = 0.0
    out = []
    for i in range(n):
        t = i / SR
        f = 245.0 * math.exp(-t * 1.35) + 75.0
        ph += 2 * math.pi * f / SR
        env = min(1.0, t / 0.05) * math.exp(-max(0.0, t - 0.15) * 2.8)
        s = (math.sin(ph) * 0.65 + math.sin(ph * 2) * 0.35 + math.sin(ph * 3) * 0.18) * env
        out.append(s)
    write_wav("boowomp_sad.wav", out)

    # 4. rizz_chord.wav (smooth R&B Rhodes electric piano chord)
    n = int(SR * 1.35)
    notes = [261.63, 311.13, 392.0, 466.16, 587.33]
    out = []
    for i in range(n):
        t = i / SR
        val = 0.0
        for idx, f in enumerate(notes):
            dt = max(0.0, t - idx * 0.045)
            if t >= idx * 0.045:
                env = min(1.0, dt / 0.025) * math.exp(-dt * 2.1)
                val += (math.sin(2 * math.pi * f * dt) + 0.2 * math.sin(4 * math.pi * f * dt)) * env
        out.append(val * 0.3)
    write_wav("rizz_chord.wav", out)

    # 5. aura_gain_chime.wav (bright ascending harmonic shimmer)
    n = int(SR * 1.1)
    notes = [523.25, 659.25, 783.99, 1046.5]
    out = []
    for i in range(n):
        t = i / SR
        val = 0.0
        for idx, f in enumerate(notes):
            st = idx * 0.06
            if t >= st:
                dt = t - st
                val += math.sin(2 * math.pi * f * dt) * math.exp(-dt * 4.2) * 0.4
        out.append(val)
    write_wav("aura_gain_chime.wav", out)

    # 6. aura_loss_crash.wav (descending minor drop + shatter thud)
    n = int(SR * 1.15)
    rng = lcg(66)
    ph = 0.0
    out = []
    for i in range(n):
        t = i / SR
        f = 320.0 * math.exp(-t * 2.4) + 52.0
        ph += 2 * math.pi * f / SR
        w = next(rng) * math.exp(-t * 14.0) * 0.4
        out.append(math.sin(ph) * math.exp(-t * 2.8) + w)
    write_wav("aura_loss_crash.wav", out)

    # 7. emergency_klaxon.wav (double urgent alert horn)
    n = int(SR * 1.2)
    out = []
    for i in range(n):
        t = i / SR
        gate = 1.0 if (0.0 <= t < 0.45 or 0.58 <= t < 1.05) else 0.0
        f = 580.0 + 95.0 * math.sin(2 * math.pi * 6.5 * t)
        s = (math.sin(2 * math.pi * f * t) * 0.6 + math.sin(2 * math.pi * f * 1.5 * t) * 0.3) * gate * 0.7
        out.append(s)
    write_wav("emergency_klaxon.wav", out)

    # 8. gta_wasted_boom.wav (cinematic slow-mo low metallic boom)
    n = int(SR * 2.1)
    ph = 0.0
    out = []
    for i in range(n):
        t = i / SR
        f = 88.0 * math.exp(-t * 1.6) + 34.0
        ph += 2 * math.pi * f / SR
        env = min(1.0, t / 0.03) * math.exp(-t * 1.4)
        shimmer = math.sin(2 * math.pi * 220 * t) * math.exp(-t * 3.5) * 0.2
        out.append((math.sin(ph) * 0.9 + shimmer) * env)
    write_wav("gta_wasted_boom.wav", out)

    # 9. cartoon_bonk.wav (woody hollow cartoon bonk)
    n = int(SR * 0.45)
    ph = 0.0
    out = []
    for i in range(n):
        t = i / SR
        f = 420.0 * math.exp(-t * 9.0) + 190.0
        ph += 2 * math.pi * f / SR
        env = min(1.0, t / 0.008) * math.exp(-t * 11.0)
        out.append(math.sin(ph) * env)
    write_wav("cartoon_bonk.wav", out)

    # 10. goofy_run_bongo.wav (rapid cartoon bongo scamper)
    n = int(SR * 1.1)
    out = []
    hits = [0.0, 0.11, 0.22, 0.33, 0.44, 0.55, 0.66, 0.77, 0.88]
    for i in range(n):
        t = i / SR
        val = 0.0
        for idx, ht in enumerate(hits):
            if t >= ht:
                dt = t - ht
                f = (290.0 if idx % 2 == 0 else 395.0) * math.exp(-dt * 12.0) + 140.0
                val += math.sin(2 * math.pi * f * dt) * math.exp(-dt * 26.0)
        out.append(val)
    write_wav("goofy_run_bongo.wav", out)

    # 11. record_scratch_clean.wav (vinyl zip scratch)
    n = int(SR * 0.48)
    rng = lcg(111)
    ph = 0.0
    out = []
    for i in range(n):
        t = i / SR
        f = 180.0 + 1350.0 * abs(math.sin(math.pi * t / 0.24))
        ph += 2 * math.pi * f / SR
        env = math.sin(math.pi * min(1.0, t / 0.48))
        out.append((math.sin(ph) * 0.55 + next(rng) * 0.22) * env)
    write_wav("record_scratch_clean.wav", out)

    # 12. windows_error_pop.wav (iconic 2-tone error chord)
    n = int(SR * 0.75)
    out = []
    for i in range(n):
        t = i / SR
        env = min(1.0, t / 0.01) * math.exp(-t * 5.2)
        s = (math.sin(2 * math.pi * 349.23 * t) + math.sin(2 * math.pi * 233.08 * t) + 0.5 * math.sin(2 * math.pi * 523.25 * t)) * env * 0.4
        out.append(s)
    write_wav("windows_error_pop.wav", out)

    # 13. dramatic_riser_whoosh.wav (cinematic transition riser)
    n = int(SR * 1.25)
    rng = lcg(131)
    lp = 0.0
    out = []
    for i in range(n):
        t = i / SR
        prog = t / 1.25
        alpha = 0.03 + prog * 0.28
        lp = lp * (1 - alpha) + next(rng) * alpha
        env = (prog ** 1.8) * math.exp(-max(0.0, t - 1.05) * 16.0)
        tone = math.sin(2 * math.pi * (80 + 360 * prog * prog) * t) * 0.25
        out.append((lp * 1.4 + tone) * env)
    write_wav("dramatic_riser_whoosh.wav", out)

    # 14. anime_flash_zing.wav (crisp anime katana/aura zing)
    n = int(SR * 0.85)
    out = []
    for i in range(n):
        t = i / SR
        env = min(1.0, t / 0.015) * math.exp(-t * 4.5)
        s = (math.sin(2 * math.pi * 1560 * t) * 0.4 + math.sin(2 * math.pi * 2340 * t) * 0.3 + math.sin(2 * math.pi * 780 * t) * 0.3) * env
        out.append(s)
    write_wav("anime_flash_zing.wav", out)

    # 15. crowd_gasp_murmur.wav (soft shocked crowd inhale/gasp)
    n = int(SR * 0.95)
    rng = lcg(151)
    lp1 = 0.0
    lp2 = 0.0
    out = []
    for i in range(n):
        t = i / SR
        w = next(rng)
        lp1 = lp1 * 0.85 + w * 0.15
        lp2 = lp2 * 0.96 + lp1 * 0.04
        band = lp1 - lp2
        env = math.sin(math.pi * min(1.0, t / 0.55)) * (1.0 if t < 0.55 else math.exp(-(t - 0.55) * 6.0))
        out.append(band * env * 2.2)
    write_wav("crowd_gasp_murmur.wav", out)


if __name__ == "__main__":
    print("Generating 15 Engine V11 Viral Meme SFX...")
    build_all()
    print("ALL 15 V11 MEME SFX READY!")
