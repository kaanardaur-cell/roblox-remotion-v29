"""
Engine V26 Turkish Viral Audio, Foley & Stadium BGM Generator for:
  "Beşiktaş Şampiyon Olsa Ne Olurdu?!" (BesiktasSampiyonV26)

- Channel: @Bad0menlarry (Target 34-40s turbo viral sweet spot!)
- Uses genuine calm, witty, cinematic Turkish `Puck` via 5-model Gemini TTS cascade:
  1. gemini-3.1-flash-tts-preview (generateContent API)
  2. gemini-2.5-flash-preview-tts (generateContent API)
  3. gemini-2.5-pro-preview-tts (generateContent API)
  4. gemini-3.8-flash-tts (Interactions API)
  5. gemini-3.8-flash-lite-tts (Interactions API)
- Strictly calm & conversational (NO `!` in TTS input, -16 LUFS, warm EQ -2.2 dB @ 3.2 kHz).
- Separate `tts_text` (spelled-out Turkish numbers for flawless Istanbul Turkish pronunciation)
  and `caption_text` (crisp visual numbers like 90+4', 1-1, #10, 12m).
- Synthesizes bespoke Beşiktaş Cinema Foley & Stadium Anthem BGM:
  * sfx_whistle.wav       (crisp metallic referee pea-whistle)
  * sfx_kick_rocket.wav   (deep leather boot cannon thump + supersonic Mach whoosh!)
  * sfx_goal_roar.wav     (net snap + 42,000 Dolmabahçe stadium crowd eruption + fireworks!)
  * sfx_eagle_swoop.wav   (colossal flapping wings bass pulse + soaring eagle cry!)
  * sfx_statue_fly.wav    (marble pedestal crack + metallic wing spread + sky takeoff!)
  * sfx_ferry_horn.wav    (iconic Istanbul Şehir Hatları Bosphorus ferry horn!)
  * sfx_cafe_record.wav   (deadpan comedic freeze sting + porcelain tea glass clink!)
  * sfx_whoosh.wav        (crisp camera whip-pan air cut)
  * bgm_master.wav        (dramatic black-and-white stadium tension -> epic victory anthem!)
"""
import base64
import json
import math
import os
import random
import struct
import subprocess
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path
from typing import Any

from audio_pipeline_v23 import build_weighted_words, extract_rms_60fps

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio" / "besiktas_sampiyon_v26"
FPS = 60
VOICE_NAME = "Puck"

INTERACTIONS_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions"
GENCONTENT_MODELS = (
    "gemini-3.1-flash-tts-preview",
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-pro-preview-tts",
)
INTERACTIONS_MODELS = ("gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts")
EXHAUSTED: set[str] = set()

LINES: list[dict[str, Any]] = [
    {
        "id": "l01_hook",
        "speaker": "narrator",
        "tts_text": "Beşiktaş şampiyon olsa ne olurdu? Dakika doksan artı dört, skor bir bir, Tüpraş Stadyumu nefesini tuttu.",
        "caption_text": "Beşiktaş ŞAMPİYON olsa ne olurdu? Dakika 90+4', skor 1-1, Tüpraş Stadyumu nefesini tuttu.",
        "style": "merak uyandıran, akıcı, sakin ve karizmatik genç Türk hikaye anlatıcısı; kesinlikle bağırmadan, net İstanbul Türkçesiyle",
        "mood": "curious",
        "gap": 0.10,
    },
    {
        "id": "l02_orkun",
        "speaker": "narrator",
        "tts_text": "Bunu atarsa Kartal şampiyon. On numara Orkun Kökçü topun gerisine geçti, hakem düdüğü çaldı.",
        "caption_text": "Bunu atarsa Kartal ŞAMPİYON! #10 Orkun Kökçü topun gerisine geçti, hakem düdüğü çaldı.",
        "style": "gerilimli ama kontrollü, net ve tempolu Türk spor hikayesi anlatıcısı; asla bağırmadan",
        "mood": "focused",
        "gap": 0.14,
    },
    {
        "id": "l03_goal",
        "speaker": "narrator",
        "tts_text": "Orkun gerildi, doksana füze gibi çaktı. Kaleci uçtu ama yetişemedi, top ağlarda, Beşiktaş şampiyon.",
        "caption_text": "Orkun gerildi, doksana FÜZE gibi çaktı! Kaleci uçtu ama yetişemedi, TOP AĞLARDA! BEŞİKTAŞ ŞAMPİYON!",
        "style": "heyecanlı ama net ve kontrollü Türkçe spor anlatıcısı; kesinlikle bağırmadan, her kelimeyi tane tane ve temiz telaffuz ederek",
        "mood": "hype",
        "gap": 0.14,
    },
    {
        "id": "l04_eagle",
        "speaker": "narrator",
        "tts_text": "Ama o an gökyüzü yarıldı. Dolmabahçe'nin üstüne on iki metrelik dev bir Kara Kartal indi ve kupayı pençesiyle sahaya bıraktı.",
        "caption_text": "Ama o an GÖKYÜZÜ YARILDI! Dolmabahçe'nin üstüne 12 metrelik DEV KARA KARTAL indi ve kupayı pençesiyle sahaya bıraktı!",
        "style": "akıcı, tempolu ve hayranlık uyandıran sakin Türk hikaye anlatıcısı; kesinlikle yavaşlamadan doğal hızda",
        "mood": "shocked",
        "gap": 0.12,
    },
    {
        "id": "l05_meydan",
        "speaker": "narrator",
        "tts_text": "Aynı saniyede Beşiktaş Meydanı'ndaki bronz kartal heykeli bile canlanıp gökyüzüne uçtu. Boğaz Köprüsü siyah beyaza büründü, vapurlar korna çalmaya başladı.",
        "caption_text": "Aynı saniyede Beşiktaş Meydanı'ndaki Kartal Heykeli bile canlanıp GÖKYÜZÜNE UÇTU! Boğaz Köprüsü SİYAH-BEYAZ oldu, vapurlar kornaya bastı!",
        "style": "akıcı, hafif esprili, görsel sahneyi canlı anlatan sakin Türkçe anlatıcı",
        "mood": "amazed",
        "gap": 0.14,
    },
    {
        "id": "l06_rivals_cta",
        "speaker": "narrator",
        "tts_text": "Karşı kafedeki Galatasaray ve Fenerbahçe taraftarları ise çayını unutup dondu kaldı. Peki sence Beşiktaş gerçekten şampiyon olsa ilk ne olur? Sıradaki takımı abone olup yorumlara yaz.",
        "caption_text": "Karşı kafedeki Galatasaray ve Fenerbahçe taraftarları ise çayını unutup DONDU KALDI! Sence Beşiktaş şampiyon olsa ilk ne olur? Sıradaki takımı ABONE OLUP yorumlara yaz!",
        "style": "kuru komik, gülümseyen ve izleyiciyle samimi sohbet eden sakin Türkçe anlatıcı; kesinlikle bağırmadan",
        "mood": "smug",
        "gap": 0.10,
    },
]


def load_gemini_key() -> str:
    env_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if env_key:
        return env_key
    for candidate in (ROOT / ".env", ROOT.parent / ".env"):
        if candidate.exists():
            for raw in candidate.read_text(encoding="utf-8", errors="ignore").splitlines():
                line = raw.strip()
                if line.startswith("GEMINI_API_KEY="):
                    val = line.split("=", 1)[1].strip().strip('"').strip("'")
                    if val:
                        return val
    raise RuntimeError("GEMINI_API_KEY not found")


def call_gencontent_tts(model: str, text: str, style: str, out_raw: Path, api_key: str) -> None:
    if model in EXHAUSTED:
        raise RuntimeError(f"{model} exhausted")
    prompt = f"Aşağıdaki Türkçe metni {style} tarzında, bağırmadan, akıcı ve dengeli ses tonuyla oku: {text}"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE_NAME}},
            },
        },
    }
    for attempt in range(3):
        print(f"[TTS] {model} ({VOICE_NAME}) try {attempt + 1}: {text[:52]}...", flush=True)
        req = urllib.request.Request(
            f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
            data=json.dumps(payload).encode("utf-8"),
            headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            part = body.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0]
            inline = part.get("inlineData", {})
            data_b64 = inline.get("data", "")
            if not data_b64:
                raise RuntimeError(f"Empty inlineData from {model}")
            pcm = base64.b64decode(data_b64)
            with wave.open(str(out_raw), "wb") as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(24000)
                wf.writeframes(pcm)
            print(f"[TTS] OK ({model}) -> {out_raw.name}", flush=True)
            return
        except urllib.error.HTTPError as err:
            txt = err.read().decode("utf-8", "ignore")
            print(f"[TTS] {model} HTTP {err.code}: {txt[:200]}", flush=True)
            if "per day" in txt.lower() or "rpd" in txt.lower() or err.code in (400, 403, 404):
                EXHAUSTED.add(model)
                raise
            if attempt < 2:
                time.sleep(22 if err.code == 429 else 5)
            else:
                raise


def call_interactions_tts(model: str, text: str, style: str, out_raw: Path, api_key: str) -> None:
    if model in EXHAUSTED:
        raise RuntimeError(f"{model} exhausted")
    payload = {
        "model": model,
        "input": [{
            "type": "user_input",
            "content": [{
                "type": "text",
                "text": text,
                "annotations": [{"type": "speech_metadata", "style": style}],
            }],
        }],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": [{"voice": VOICE_NAME}]},
    }
    for attempt in range(2):
        print(f"[TTS] {model} ({VOICE_NAME}) try {attempt + 1}: {text[:52]}...", flush=True)
        req = urllib.request.Request(
            INTERACTIONS_ENDPOINT,
            data=json.dumps(payload).encode("utf-8"),
            headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            audio_b64 = None
            for step in body.get("steps", []):
                if step.get("type") == "model_output":
                    for part in step.get("content", []):
                        if part.get("type") == "audio" and part.get("data"):
                            audio_b64 = part["data"]
            if not audio_b64:
                raise RuntimeError(f"Empty audio payload from {model}")
            out_raw.write_bytes(base64.b64decode(audio_b64))
            print(f"[TTS] OK ({model}) -> {out_raw.name}", flush=True)
            return
        except urllib.error.HTTPError as err:
            txt = err.read().decode("utf-8", "ignore")
            print(f"[TTS] {model} HTTP {err.code}: {txt[:200]}", flush=True)
            if "per day" in txt.lower() or "rpd" in txt.lower() or err.code in (400, 403, 404):
                EXHAUSTED.add(model)
                raise
            if attempt == 0:
                time.sleep(20 if err.code == 429 else 4)
            else:
                raise


def synth_puck_line(text: str, style: str, out_raw: Path, api_key: str) -> str:
    clean_text = text.replace("!", ".")
    for model in GENCONTENT_MODELS:
        if model in EXHAUSTED:
            continue
        try:
            call_gencontent_tts(model, clean_text, style, out_raw, api_key)
            return model
        except Exception:
            continue
    for model in INTERACTIONS_MODELS:
        if model in EXHAUSTED:
            continue
        try:
            call_interactions_tts(model, clean_text, style, out_raw, api_key)
            return model
        except Exception:
            continue
    raise RuntimeError("All 5 Gemini Puck TTS models failed or exhausted!")


def postprocess_puck_wav(raw_wav: Path, clean_wav: Path, tempo: float = 1.22) -> None:
    af = (
        "highpass=f=80,"
        "silenceremove=start_periods=1:start_silence=0.03:start_threshold=-42dB"
        ":stop_periods=-1:stop_duration=0.14:stop_threshold=-38dB,"
        "areverse,silenceremove=start_periods=1:start_silence=0.03:start_threshold=-42dB,areverse,"
        f"atempo={tempo:.3f},"
        "equalizer=f=3200:t=q:w=1.4:g=-2.2,"
        "loudnorm=I=-16:TP=-1.5:LRA=7"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(raw_wav),
            "-af", af, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(clean_wav),
        ],
        check=True,
    )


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


def synth_whistle(path: Path, sr: int = 48000) -> None:
    dur = 0.62
    n = int(sr * dur)
    out = []
    for i in range(n):
        t = i / sr
        env = min(1.0, t / 0.025) * min(1.0, (dur - t) / 0.08)
        trill = 1.0 + 0.045 * math.sin(2 * math.pi * 42.0 * t)
        s = (
            math.sin(2 * math.pi * 2780.0 * trill * t) * 0.52
            + math.sin(2 * math.pi * 3140.0 * trill * t) * 0.34
            + math.sin(2 * math.pi * 5560.0 * t) * 0.10
        )
        out.append(s * env * 0.56)
    write_stereo_wav(path, out, sr)


def synth_kick_rocket(path: Path, sr: int = 48000) -> None:
    dur = 0.92
    n = int(sr * dur)
    rng = random.Random(1903)
    lp = 0.0
    out = []
    for i in range(n):
        t = i / sr
        kf = 165.0 * math.exp(-t * 28.0) + 42.0
        thump = math.sin(2 * math.pi * kf * t) * math.exp(-t * 9.5) * 0.85
        snap = (rng.random() * 2 - 1) * math.exp(-t * 48.0) * 0.45
        raw_air = (rng.random() * 2 - 1)
        lp = lp * 0.88 + raw_air * 0.12
        whoosh_env = math.sin(min(1.0, max(0.0, (t - 0.04) / 0.82)) * math.pi)
        whoosh = lp * whoosh_env * 0.65
        out.append((thump + snap + whoosh) * 0.88)
    write_stereo_wav(path, out, sr)


def synth_goal_roar(path: Path, sr: int = 48000) -> None:
    dur = 3.6
    n = int(sr * dur)
    rng = random.Random(19032)
    lp1, lp2 = 0.0, 0.0
    out = []
    for i in range(n):
        t = i / sr
        # Net snap transient at t=0..0.15s
        net = (rng.random() * 2 - 1) * math.exp(-t * 22.0) * 0.45
        # Massive 42,000 stadium roar swell
        nz = rng.random() * 2 - 1
        lp1 = lp1 * 0.93 + nz * 0.07
        lp2 = lp2 * 0.78 + lp1 * 0.22
        crowd_env = min(1.0, t / 0.28) * min(1.0, (dur - t) / 0.85)
        roar = (lp1 * 0.48 + lp2 * 0.65) * crowd_env * 0.78
        # Sub-bass eruption + celebratory fireworks pops
        sub = math.sin(2 * math.pi * 54.0 * t) * math.exp(-t * 2.2) * 0.48
        fw = 0.0
        for pop_t in (0.55, 1.15, 1.85, 2.55):
            if t >= pop_t:
                dt = t - pop_t
                fw += (rng.random() * 2 - 1) * math.exp(-dt * 18.0) * 0.34
        out.append((net + roar + sub + fw) * 0.86)
    write_stereo_wav(path, out, sr)


def synth_eagle_swoop(path: Path, sr: int = 48000) -> None:
    """Colossal 12m Black Eagle wingbeats + iconic soaring high eagle cry!"""
    dur = 2.8
    n = int(sr * dur)
    rng = random.Random(19033)
    lp = 0.0
    out = []
    cry_phase = 0.0
    for i in range(n):
        t = i / sr
        # Three massive rhythmic deep wingbeat air pulses
        wing = 0.0
        for wt in (0.18, 0.92, 1.66):
            dt = t - wt
            if 0.0 <= dt < 0.55:
                wenv = math.sin((dt / 0.55) * math.pi)
                raw = rng.random() * 2 - 1
                lp = lp * 0.94 + raw * 0.06
                bass = math.sin(2 * math.pi * (58.0 - 16.0 * dt) * dt) * 0.48
                wing += (lp * 0.85 + bass) * wenv
        # Stylized piercing eagle screech sweep at t=0.45..1.55s
        cry = 0.0
        if 0.42 <= t <= 1.55:
            u = (t - 0.42) / 1.13
            cenv = math.sin(u * math.pi) * (0.85 + 0.15 * math.sin(2 * math.pi * 24.0 * t))
            cf = 2450.0 - 780.0 * (u ** 1.3) + 65.0 * math.sin(2 * math.pi * 16.0 * t)
            cry_phase += 2 * math.pi * cf / sr
            cry = (math.sin(cry_phase) * 0.42 + math.sin(cry_phase * 2.0) * 0.14) * cenv * 0.36
        # Trophy drop metallic thud at t=2.15s
        drop = 0.0
        if t >= 2.10:
            dt = t - 2.10
            drop = (
                math.sin(2 * math.pi * 68.0 * dt) * math.exp(-dt * 12.0) * 0.55
                + math.sin(2 * math.pi * 880.0 * dt) * math.exp(-dt * 9.0) * 0.28
            )
        out.append((wing * 0.82 + cry + drop) * 0.85)
    write_stereo_wav(path, out, sr)


def synth_statue_fly(path: Path, sr: int = 48000) -> None:
    """Bronze marble crack + heroic metallic wing takeoff into the sky!"""
    dur = 2.1
    n = int(sr * dur)
    rng = random.Random(19034)
    lp = 0.0
    out = []
    for i in range(n):
        t = i / sr
        # Marble stone crack at t=0..0.35s
        crack = (rng.random() * 2 - 1) * math.exp(-t * 14.0) * 0.55
        rumble = math.sin(2 * math.pi * 52.0 * t) * math.exp(-t * 3.8) * 0.52
        # Bronze shimmer chime
        bronze = (
            math.sin(2 * math.pi * 520.0 * t) * 0.25
            + math.sin(2 * math.pi * 1040.0 * t) * 0.15
        ) * math.exp(-t * 3.2)
        # Ascending sky jet air whoosh at t=0.45..1.9s
        whoosh = 0.0
        if t >= 0.40:
            u = min(1.0, (t - 0.40) / 1.55)
            lp = lp * 0.89 + (rng.random() * 2 - 1) * 0.11
            whoosh = lp * math.sin(u * math.pi) * 0.72
        out.append((crack + rumble + bronze + whoosh) * 0.84)
    write_stereo_wav(path, out, sr)


def synth_ferry_horn(path: Path, sr: int = 48000) -> None:
    """Warm iconic Istanbul Şehir Hatları Bosphorus Vapur foghorn!"""
    dur = 1.9
    n = int(sr * dur)
    out = []
    for i in range(n):
        t = i / sr
        env = min(1.0, t / 0.14) * min(1.0, (dur - t) / 0.35)
        # Rich dual-tone maritime horn (D3 + A3 slightly detuned brassy warmth)
        s = (
            math.sin(2 * math.pi * 146.8 * t) * 0.42
            + math.sin(2 * math.pi * 293.6 * t) * 0.24
            + math.sin(2 * math.pi * 220.0 * t) * 0.22
            + math.sin(2 * math.pi * 440.0 * t) * 0.10
        )
        out.append(math.tanh(s * 1.35) * env * 0.58)
    write_stereo_wav(path, out, sr)


def synth_cafe_record(path: Path, sr: int = 48000) -> None:
    """Deadpan comedic freeze + tiny porcelain Turkish tea glass clink!"""
    dur = 0.85
    n = int(sr * dur)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / sr
        # Brief comedic downward pitch drop
        sc = 0.0
        if t < 0.24:
            u = t / 0.24
            f = 520.0 * (1.0 - 0.72 * u)
            phase += 2 * math.pi * f / sr
            sc = math.sin(phase) * (1.0 - u) * 0.35
        # Crisp tea glass spoon clink at t=0.22s
        clink = 0.0
        if t >= 0.20:
            dt = t - 0.20
            clink = (
                math.sin(2 * math.pi * 2380.0 * dt) * 0.36
                + math.sin(2 * math.pi * 4120.0 * dt) * 0.20
            ) * math.exp(-dt * 12.0)
        out.append((sc + clink) * 0.78)
    write_stereo_wav(path, out, sr)


def synth_whoosh(path: Path, sr: int = 48000) -> None:
    dur = 0.28
    n = int(sr * dur)
    rng = random.Random(19035)
    lp = 0.0
    out = []
    for i in range(n):
        t = i / sr
        u = t / dur
        lp = lp * 0.84 + (rng.random() * 2 - 1) * 0.16
        env = math.sin(u * math.pi)
        out.append(lp * env * 0.68)
    write_stereo_wav(path, out, sr)


def synth_bjk_anthem_bgm(path: Path, total_sec: float, goal_sec: float, sr: int = 48000) -> None:
    """
    Two-phase cinematic Beşiktaş stadium score:
    - Before goal: tense deep marching snare & low heartbeat bass (90+4' penalty tension!)
    - After goal: triumphant anthemic black-and-white stadium brass/synth lift!
    """
    bpm = 128.0
    beat_sec = 60.0 / bpm
    n = int(sr * total_sec)
    buf = [0.0] * n
    roots_pre = [73.42, 73.42, 65.41, 69.30]     # Tense D-minor stadium hold
    roots_post = [73.42, 87.31, 98.00, 110.00]   # Heroic D -> F -> G -> A victory lift!
    melody_post = [293.66, 349.23, 440.0, 392.0, 440.0, 523.25, 440.0, 392.0]

    for i in range(n):
        t = i / sr
        bp = t / beat_sec
        bi = int(bp)
        bf = bp - bi
        bt = bf * beat_sec
        is_post = t >= goal_sec

        # Heartbeat kick
        kick = 0.0
        if bt < 0.20:
            kf = (128.0 if is_post else 96.0) * math.exp(-bt * 22.0) + 40.0
            kick = math.sin(2 * math.pi * kf * bt) * math.exp(-bt * 11.0) * (0.58 if is_post else 0.42)

        # Marching stadium snare on offbeats after goal
        snare = 0.0
        if is_post and bi % 2 == 1 and bt < 0.12:
            nz = math.sin(i * 0.713) * math.cos(i * 2.13)
            snare = nz * math.exp(-bt * 26.0) * 0.24

        bar = (bi // 4) % 4
        rf = roots_post[bar] if is_post else roots_pre[bar]
        pulse = 0.55 + 0.45 * math.exp(-((bp * 2.0) % 1.0) * 4.5)
        bass = math.tanh((math.sin(2 * math.pi * rf * t) + 0.42 * math.sin(4 * math.pi * rf * t)) * 1.4) * 0.26 * pulse

        lead = 0.0
        if is_post:
            lf = melody_post[(bi // 2) % len(melody_post)]
            lead = (
                math.sin(2 * math.pi * lf * t) * 0.14
                + math.sin(2 * math.pi * lf * 1.5 * t) * 0.05
            ) * math.exp(-bt * 3.8)
        else:
            # Subtle high tension ticking shimmer before penalty
            if bt < 0.05:
                lead = math.sin(2 * math.pi * 880.0 * t) * math.exp(-bt * 55.0) * 0.06

        fade = min(1.0, t / 0.30) * min(1.0, max(0.0, (total_sec - t) / 0.65))
        buf[i] = (kick + snare + bass + lead) * 0.62 * fade

    raw = path.with_suffix(".raw.wav")
    write_stereo_wav(raw, buf, sr)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(raw),
            "-af", "lowpass=f=7600,loudnorm=I=-22:TP=-2.0:LRA=7",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(path),
        ],
        check=True,
    )
    raw.unlink(missing_ok=True)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    tmp_dir = OUT_DIR / "_tmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    api_key = load_gemini_key()

    cur = 10
    ff_in: list[str] = []
    flt: list[str] = []
    items: list[dict[str, Any]] = []
    models_used: dict[str, str] = {}

    for i, ln in enumerate(LINES):
        raw = tmp_dir / f"raw_{i:02d}.wav"
        clean = tmp_dir / f"clean_{i:02d}.wav"
        if not raw.exists():
            used = synth_puck_line(ln["tts_text"], ln["style"], raw, api_key)
            models_used[ln["id"]] = used
        else:
            models_used[ln["id"]] = "cached"
        postprocess_puck_wav(raw, clean, tempo=1.22)
        rms = extract_rms_60fps(clean, FPS)
        sf = cur
        ef = sf + len(rms)
        delay_ms = int(round((sf / FPS) * 1000))
        ff_in.extend(["-i", str(clean)])
        flt.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[a{i}]")
        items.append({
            "id": ln["id"],
            "speaker": ln["speaker"],
            "text": ln["caption_text"],
            "ttsText": ln["tts_text"],
            "mood": ln["mood"],
            "sfx": None,
            "startFrame": sf,
            "endFrame": ef,
            "words": build_weighted_words(ln["caption_text"], sf, ef),
            "rms": rms,
        })
        cur = ef + max(6, int(round(ln["gap"] * FPS)))

    total_frames = cur + 28
    total_sec = total_frames / FPS
    labels = "".join(f"[a{i}]" for i in range(len(items)))
    amix = (
        f"{';'.join(flt)};"
        f"{labels}amix=inputs={len(items)}:duration=longest:normalize=0,"
        f"apad=whole_dur={total_sec:.3f},alimiter=limit=0.95[out]"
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

    # Goal moment happens midway through l03_goal
    goal_line = items[2]
    goal_sec = (goal_line["startFrame"] + (goal_line["endFrame"] - goal_line["startFrame"]) * 0.45) / FPS

    synth_whistle(OUT_DIR / "sfx_whistle.wav")
    synth_kick_rocket(OUT_DIR / "sfx_kick_rocket.wav")
    synth_goal_roar(OUT_DIR / "sfx_goal_roar.wav")
    synth_eagle_swoop(OUT_DIR / "sfx_eagle_swoop.wav")
    synth_statue_fly(OUT_DIR / "sfx_statue_fly.wav")
    synth_ferry_horn(OUT_DIR / "sfx_ferry_horn.wav")
    synth_cafe_record(OUT_DIR / "sfx_cafe_record.wav")
    synth_whoosh(OUT_DIR / "sfx_whoosh.wav")
    synth_bjk_anthem_bgm(OUT_DIR / "bgm_master.wav", total_sec, goal_sec)

    manifest = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 3),
        "voFile": "audio/besiktas_sampiyon_v26/vo_master.wav",
        "bgmFile": "audio/besiktas_sampiyon_v26/bgm_master.wav",
        "modelsUsed": models_used,
        "lines": items,
    }
    (OUT_DIR / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(f"\n=== DONE: {total_sec:.2f}s ({total_frames} frames @ {FPS}fps) ===", flush=True)
    for it in items:
        print(f"  {it['id']}: [{it['startFrame']}..{it['endFrame']}] ({(it['endFrame']-it['startFrame'])/FPS:.2f}s)", flush=True)
        w_str = " ".join(f"{w['word']}@{w['startFrame']}" for w in it["words"])
        print(f"    {w_str}", flush=True)


if __name__ == "__main__":
    main()
