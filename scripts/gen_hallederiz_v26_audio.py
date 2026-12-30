"""
Engine V26 Turkish Viral Audio, Foley & BGM Generator for:
  "Bu Kasabada Her 'Hallederiz' Dediğinde, O İş İki Katına Çıkar!"
  (BuKasabadaHallederizV26)

- Uses genuine calm, witty, deadpan Turkish `Puck` via 5-model Gemini TTS cascade:
  1. gemini-3.8-flash-tts (Interactions API)
  2. gemini-3.8-flash-lite-tts (Interactions API)
  3. gemini-3.1-flash-tts-preview (generateContent API)
  4. gemini-2.5-flash-preview-tts (generateContent API)
  5. gemini-2.5-pro-preview-tts (generateContent API)
- Strictly calm & conversational (NO `!` in TTS input, -16 LUFS, warm EQ -2.2 dB @ 3.2 kHz).
- Separate `tts_text` (spelled-out Turkish numbers for flawless Istanbul Turkish pronunciation)
  and `caption_text` (crisp visual numbers like 2021, 10 TL, 4.096x for viral captions!).
- Synthesizes bespoke Turkish Cinema Foley, Sub-Bass Drops & Two-Act BGM:
  * sfx_glass_clink.wav    (colossal crystal tea glass resonance thud)
  * sfx_metal_screw.wav    (giant steel screw heavy clank on asphalt)
  * sfx_paper_whoosh.wav   (towering math worksheet flutter & dramatic sting)
  * sfx_pop_grow.wav       (snappy ascending scale-doubling pop for 10 TL x2 -> x12!)
  * sfx_sub_drop_bank.wav  (massive 45-85 Hz sub-bass drop + bakkal roof burst!)
  * sfx_door_slam.wav      (dramatic Maliye / Tax Inspectors entrance slam!)
  * sfx_gold_cascade.wav   (sparkling metallic gold bars pouring out of giant tea glass!)
  * sfx_whoosh.wav         (crisp GPU whip-pan camera cut air whoosh)
  * bgm_master.wav         (Act 1-3 witty plucked Turkish storytelling groove -> mute-drop -> Act 4 mysterious golden vault bass groove)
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
OUT_DIR = ROOT / "public" / "audio" / "hallederiz_v26"
FPS = 60
VOICE_NAME = "Puck"

INTERACTIONS_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions"
INTERACTIONS_MODELS = ("gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts")
GENCONTENT_MODELS = (
    "gemini-3.1-flash-tts-preview",
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-pro-preview-tts",
)
EXHAUSTED: set[str] = set()

LINES: list[dict[str, Any]] = [
    {
        "id": "l01_hook",
        "speaker": "mert",
        "tts_text": "Bu kasabada bir işe her hallederiz dediğinde, o işin boyutu fiziksel olarak iki katına çıkıyor.",
        "caption_text": "Bu kasabada bir işe her HALLEDERİZ dediğinde, o işin boyutu fiziksel olarak 2 katına çıkıyor.",
        "style": "sakin, ölü-suratlı, zeki ve akıcı genç Türk hikaye anlatıcısı; doğal sohbet tonunda, kesinlikle bağırmadan, net İstanbul Türkçesiyle",
        "mood": "deadpan",
        "gap": 0.12,
    },
    {
        "id": "l02_cay",
        "speaker": "mert",
        "tts_text": "Abim iki bin yirmi bir yılında tek bir çay bardağını yıkamaya üşendi, hallederiz dedi. Üç yıl erteledi. Şimdi salonda dört metrelik dev bir çay bardağı var, televizyonu bile göremiyoruz.",
        "caption_text": "Abim 2021 yılında tek bir çay bardağını yıkamaya üşendi, hallederiz dedi. 3 yıl erteledi. Şimdi salonda 4 metrelik dev bir çay bardağı var, televizyonu bile göremiyoruz.",
        "style": "kuru komik, sakin ve samimi Türk hikaye anlatıcısı; günlük dert anlatır gibi doğal, eşit ses seviyesinde",
        "mood": "chill",
        "gap": 0.14,
    },
    {
        "id": "l03_usta",
        "speaker": "mert",
        "tts_text": "Mahalledeki tamirci Hüseyin Usta, komşunun kapısındaki tek bir vidaya hallederiz abla dedi. Sekiz kere erteledi. Şu an o vida apartman kadar büyüdü, bütün caddeyi kapattı.",
        "caption_text": "Mahalledeki tamirci Hüseyin Usta, komşunun kapısındaki tek bir vidaya hallederiz abla dedi. 8 kere erteledi. Şu an o vida apartman kadar büyüdü, bütün caddeyi kapattı.",
        "style": "hafif gülümseyen, sakin ve akıcı Türkçe hikaye anlatımı; hiç bağırmadan espriyi net veren ton",
        "mood": "curious",
        "gap": 0.14,
    },
    {
        "id": "l04_odev",
        "speaker": "mert",
        "tts_text": "En yakın arkadaşım Emre ise, tek sayfalık matematik ödevine yedi gün boyunca hallederiz dedi. Ödev kağıdı gökdelen oldu, çocuk aşağıdan bakıp ağlıyor.",
        "caption_text": "En yakın arkadaşım Emre ise, tek sayfalık matematik ödevine 7 gün boyunca hallederiz dedi. Ödev kağıdı gökdelen oldu, çocuk aşağıdan bakıp ağlıyor.",
        "style": "ironik, sakin ve tempolu Türkçe anlatım; doğal vurgu, eşit ses düzeyi",
        "mood": "smug",
        "gap": 0.14,
    },
    {
        "id": "l05_bakkal",
        "speaker": "mert",
        "tts_text": "Ben ise bu kuralı hiç bozmadım, her işimi anında yaparım. Ta ki dün cebimdeki son on liraya bakıp, kasabanın en büyük açığını bulana kadar. Bakkala girdim, masaya on lira koydum ve tam on iki kere hallederiz dedim.",
        "caption_text": "Ben ise bu kuralı hiç bozmadım, her işimi anında yaparım. Ta ki dün cebimdeki son 10 TL'ye bakıp kasabanın en büyük açığını bulana kadar. Bakkala girdim, masaya 10 TL koydum ve tam 12 kere HALLEDERİZ dedim.",
        "style": "merak uyandıran, zeki bir plan anlatır gibi akıcı ve sakin Türkçe anlatıcı, asla bağırmadan",
        "mood": "scheming",
        "gap": 0.12,
    },
    {
        "id": "l06_patlama",
        "speaker": "mert",
        "tts_text": "On lira gözlerimin önünde ikiye, dörde, dört bin katına katlandı. Dev bir banknota dönüşüp bakkalın tavanını patlattı. Tam zengin oldum derken, kapıdan maliye memurları girdi. Meğer dev paranın vergisi de dört bin katına çıkıyormuş.",
        "caption_text": "10 TL gözlerimin önünde 2'ye, 4'e, 4.096 katına katlandı. Dev bir banknota dönüşüp bakkalın tavanını patlattı. Tam zengin oldum derken kapıdan MALİYE memurları girdi. Meğer dev paranın vergisi de 4.096 katına çıkıyormuş.",
        "style": "hızlı, akıcı, komik şaşkınlık barındıran ama kontrollü ve sakin ses seviyesinde Türkçe anlatım",
        "mood": "panicked",
        "gap": 0.16,
    },
    {
        "id": "l07_depo",
        "speaker": "mert",
        "tts_text": "Ama o an tuhaf bir şey fark ettim. Bakkal amca hiç şaşırmamıştı. Meğer kasabanın tüm akıllıları yeraltındaki gizli depoda, küçücük bir altına her sabah hallederiz deyip, şehrin altını altın madenine çevirmişler.",
        "caption_text": "Ama o an tuhaf bir şey fark ettim. Bakkal amca hiç şaşırmamıştı. Meğer kasabanın tüm akıllıları yeraltındaki GİZLİ DEPODA küçücük bir altına her sabah hallederiz deyip şehrin altını altın madenine çevirmişler.",
        "style": "gizemli büyük bir sırrı açığa çıkaran sakin, etkileyici ve doğal Türkçe anlatıcı",
        "mood": "curious",
        "gap": 0.14,
    },
    {
        "id": "l08_twist_cta",
        "speaker": "mert",
        "tts_text": "Hatta eve döndüğümde şok oldum. Benim abim tembel falan değilmiş, üç yıldır salondaki o dev çay bardağının içinde gizli altın saklıyormuş. Peki sen bu kasabada olsan, ilk neye hallederiz derdin? Yorumlara yaz, en zeki cevabı seçiyorum.",
        "caption_text": "Hatta eve döndüğümde şok oldum. Benim abim tembel falan değilmiş, 3 yıldır salondaki o dev çay bardağının içinde GİZLİ ALTIN saklıyormuş. Peki sen bu kasabada olsan ilk neye hallederiz derdin? Yorumlara yaz!",
        "style": "kurnazca gülümseyen, şaşırtıcı final sürprizini patlatan ve izleyiciyle samimi sohbet eden sakin Türkçe anlatıcı",
        "mood": "mischievous",
        "gap": 0.12,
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
                time.sleep(24 if err.code == 429 else 5)
            else:
                raise


def synth_puck_line(text: str, style: str, out_raw: Path, api_key: str) -> str:
    clean_text = text.replace("!", ".")
    for model in INTERACTIONS_MODELS:
        if model in EXHAUSTED:
            continue
        try:
            call_interactions_tts(model, clean_text, style, out_raw, api_key)
            return model
        except Exception:
            continue
    for model in GENCONTENT_MODELS:
        if model in EXHAUSTED:
            continue
        try:
            call_gencontent_tts(model, clean_text, style, out_raw, api_key)
            return model
        except Exception:
            continue
    raise RuntimeError("All 5 Gemini Puck TTS models failed or exhausted!")


def postprocess_puck_wav(raw_wav: Path, clean_wav: Path, tempo: float = 1.18) -> None:
    """
    Snappy viral Turkish mastering:
    - Trim leading/trailing silence + tighten pauses > 0.22s
    - Crisp 1.18x natural viral pacing (zero chipmunk via FFmpeg atempo)
    - Warm EQ (-2.2 dB @ 3.2 kHz, highpass 80 Hz)
    - Smooth broadcast -16 LUFS loudnorm
    """
    af = (
        "highpass=f=80,"
        "silenceremove=start_periods=1:start_silence=0.03:start_threshold=-42dB"
        ":stop_periods=-1:stop_duration=0.22:stop_threshold=-40dB,"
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


def synth_glass_clink(path: Path, sr: int = 48000) -> None:
    """Giant Turkish tea glass deep crystal ring + spoon clink."""
    dur = 1.1
    n = int(sr * dur)
    out = []
    for i in range(n):
        t = i / sr
        ring = (
            math.sin(2 * math.pi * 780.0 * t) * 0.42
            + math.sin(2 * math.pi * 1575.0 * t) * 0.28
            + math.sin(2 * math.pi * 2410.0 * t) * 0.16
        ) * math.exp(-t * 4.5)
        thud = math.sin(2 * math.pi * (95.0 * math.exp(-t * 14.0) + 46.0) * t) * math.exp(-t * 10.0) * 0.55
        out.append((ring + thud) * 0.82)
    write_stereo_wav(path, out, sr)


def synth_metal_screw(path: Path, sr: int = 48000) -> None:
    """Heavy industrial giant steel screw slam on asphalt."""
    dur = 1.0
    n = int(sr * dur)
    rng = random.Random(701)
    out = []
    for i in range(n):
        t = i / sr
        sub = math.sin(2 * math.pi * (82.0 * math.exp(-t * 10.0) + 38.0) * t) * math.exp(-t * 6.5) * 0.72
        clang = (
            math.sin(2 * math.pi * 420.0 * t) * 0.35
            + math.sin(2 * math.pi * 685.0 * t) * 0.26
            + math.sin(2 * math.pi * 1140.0 * t) * 0.16
        ) * math.exp(-t * 7.2)
        grit = (rng.random() * 2 - 1) * math.exp(-t * 28.0) * 0.35
        out.append((sub + clang + grit) * 0.84)
    write_stereo_wav(path, out, sr)


def synth_pop_grow(path: Path, sr: int = 48000) -> None:
    """Snappy ascending scale-doubling synth pop."""
    dur = 0.34
    n = int(sr * dur)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / sr
        u = t / dur
        f = 260.0 * (2.2 ** u)
        phase += 2 * math.pi * f / sr
        env = math.sin(min(1.0, u / 0.12) * math.pi * 0.5) * math.exp(-u * 4.2)
        out.append((math.sin(phase) * 0.65 + math.sin(phase * 2.0) * 0.22) * env * 0.78)
    write_stereo_wav(path, out, sr)


def synth_sub_drop_bank(path: Path, sr: int = 48000) -> None:
    """Massive 45-85 Hz chest-punch sub-bass drop + bakkal roof explosion!"""
    dur = 2.2
    n = int(sr * dur)
    rng = random.Random(702)
    lp = 0.0
    out = []
    phase = 0.0
    for i in range(n):
        t = i / sr
        freq = 95.0 * math.exp(-t * 2.6) + 42.0
        phase += 2 * math.pi * freq / sr
        sub = math.sin(phase) * min(1.0, t / 0.015) * math.exp(-t * 1.55) * 0.85
        nz = rng.random() * 2 - 1
        lp += (nz - lp) * 0.18
        burst = lp * math.exp(-t * 8.0) * 0.58
        paper_rip = (rng.random() * 2 - 1) * math.exp(-((t - 0.12) ** 2) / 0.005) * 0.38
        out.append(math.tanh((sub + burst + paper_rip) * 1.15) * 0.88)
    write_stereo_wav(path, out, sr)


def synth_door_slam(path: Path, sr: int = 48000) -> None:
    """Dramatic Maliye / Tax Inspectors entrance slam + suspense chord sting."""
    dur = 1.25
    n = int(sr * dur)
    rng = random.Random(703)
    lp = 0.0
    out = []
    for i in range(n):
        t = i / sr
        slam = math.sin(2 * math.pi * (110.0 * math.exp(-t * 18.0) + 45.0) * t) * math.exp(-t * 11.0) * 0.78
        nz = rng.random() * 2 - 1
        lp += (nz - lp) * 0.25
        crack = lp * math.exp(-t * 26.0) * 0.5
        # Dramatic minor sting chord (D-F-Ab)
        sting = (
            math.sin(2 * math.pi * 146.83 * t)
            + math.sin(2 * math.pi * 174.61 * t)
            + math.sin(2 * math.pi * 207.65 * t)
        ) * 0.16 * math.exp(-t * 2.2)
        out.append(math.tanh((slam + crack + sting) * 1.1) * 0.84)
    write_stereo_wav(path, out, sr)


def synth_gold_cascade(path: Path, sr: int = 48000) -> None:
    """Sparkling cascading gold bars metallic shimmer + sub warmth."""
    dur = 1.8
    n = int(sr * dur)
    rng = random.Random(704)
    out = [0.0] * n
    # 18 sparkling metallic gold bar clinks cascading over 1.2s
    for k in range(18):
        t0 = k * 0.062 + rng.random() * 0.02
        base_f = 1350.0 + rng.random() * 1450.0
        s0 = int(t0 * sr)
        for j in range(int(0.28 * sr)):
            idx = s0 + j
            if idx >= n:
                break
            lt = j / sr
            clink = (
                math.sin(2 * math.pi * base_f * lt) * 0.5
                + math.sin(2 * math.pi * base_f * 1.49 * lt) * 0.3
            ) * math.exp(-lt * 16.0) * 0.24
            out[idx] += clink
    for i in range(n):
        t = i / sr
        shimmer = math.sin(2 * math.pi * 523.25 * t) * math.exp(-t * 2.5) * 0.14
        out[i] = math.tanh((out[i] + shimmer) * 1.15) * 0.82
    write_stereo_wav(path, out, sr)


def synth_whoosh(path: Path, sr: int = 48000) -> None:
    dur = 0.36
    n = int(sr * dur)
    rng = random.Random(705)
    lp = 0.0
    out = []
    for i in range(n):
        t = i / sr
        u = t / dur
        env = math.sin(u * math.pi) ** 1.7
        nz = rng.random() * 2 - 1
        lp += (nz - lp) * (0.04 + 0.22 * math.sin(u * math.pi))
        tone = math.sin(2 * math.pi * (145.0 + 250.0 * math.sin(u * math.pi)) * t) * 0.13
        out.append((lp * 1.15 + tone) * env * 0.72)
    write_stereo_wav(path, out, sr)


def synth_turkish_cinema_bgm(
    path: Path,
    total_sec: float,
    mute_start: float,
    mute_end: float,
    vault_start: float,
    sr: int = 48000,
) -> None:
    """
    Two-Act Viral Turkish Storytelling BGM:
    - Acts 1-3: Witty plucked Hijaz-flavored pizzicato marimba & crisp upright bass groove
    - Comedic Mute-Drop on Maliye Inspectors reveal
    - Act 4 (Secret Gold Vault & Abim's Gold Tea Glass Twist): Sleek mysterious golden heist bass + warm synth chords!
    """
    n = int(sr * total_sec)
    out = [0.0] * n

    bpm1 = 124.0
    beat1 = 60.0 / bpm1
    # Catchy playful minor/Hijaz-kissed storytelling notes (D-Eb-F#-G-A-G-F#-D)
    mel1 = [293.66, 311.13, 369.99, 392.00, 440.00, 392.00, 369.99, 293.66]
    bass1 = [146.83, 146.83, 110.00, 110.00, 116.54, 116.54, 110.00, 146.83]

    bpm2 = 100.0
    beat2 = 60.0 / bpm2
    chords2 = [
        [293.66, 349.23, 440.00, 523.25],  # Dm7
        [233.08, 293.66, 349.23, 440.00],  # Bbmaj7
        [196.00, 233.08, 293.66, 349.23],  # Gm7
        [220.00, 277.18, 329.63, 392.00],  # A7
    ]
    bass2 = [73.42, 58.27, 98.00, 55.00]

    for i in range(n):
        t = i / sr
        fade_end = min(1.0, max(0.0, (total_sec - t) / 1.2))
        if mute_start <= t < mute_end:
            out[i] = 0.0
            continue

        if t < vault_start:
            bp = t / beat1
            bi = int(bp)
            bt = (bp - bi) * beat1
            nf = mel1[bi % len(mel1)]
            bf = bass1[(bi // 2) % len(bass1)]
            pluck = (
                math.sin(2 * math.pi * nf * t) * 0.52
                + math.sin(2 * math.pi * nf * 2.0 * t) * 0.18
            ) * math.exp(-bt * 12.0)
            bass = math.sin(2 * math.pi * bf * t) * math.exp(-bt * 5.8) * 0.44
            darbuka_tick = math.sin(2 * math.pi * 1280.0 * t) * math.exp(-bt * 48.0) * (0.14 if bi % 2 == 1 else 0.05)
            out[i] = (pluck * 0.35 + bass * 0.42 + darbuka_tick) * fade_end * 0.56
        else:
            lt = t - vault_start
            env_in = min(1.0, lt / 0.4)
            bp = lt / beat2
            bi = int(bp)
            bt = (bp - bi) * beat2
            bar = (bi // 4) % len(chords2)
            bar_t = (bp % 4.0) * beat2
            ch_env = min(1.0, bar_t / 0.05) * math.exp(-bar_t * 0.65)
            pad = sum(math.sin(2 * math.pi * cf * t) * 0.15 for cf in chords2[bar])
            sub = math.sin(2 * math.pi * bass2[bar] * t) * math.exp(-bt * 2.6) * 0.50
            kick = 0.0
            if bi % 2 == 0 and bt < 0.18:
                kf = 108.0 * math.exp(-bt * 24.0) + 46.0
                kick = math.sin(2 * math.pi * kf * bt) * math.exp(-bt * 16.0) * 0.38
            out[i] = (pad * ch_env * 0.55 + sub * 0.48 + kick * 0.44) * env_in * fade_end * 0.62

    write_stereo_wav(path, out, sr)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    tmp_dir = OUT_DIR / "_tmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    api_key = load_gemini_key()
    lead_in_frames = 12
    tail_frames = 38
    cur_frame = lead_in_frames

    items: list[dict[str, Any]] = []
    ffmpeg_inputs: list[str] = []
    filter_parts: list[str] = []

    for i, ln in enumerate(LINES):
        raw_wav = tmp_dir / f"{ln['id']}_raw.wav"
        clean_wav = tmp_dir / f"{ln['id']}_clean.wav"
        if not (clean_wav.exists() and clean_wav.stat().st_size > 12000):
            if i > 0:
                time.sleep(3.5)
            used_model = synth_puck_line(ln["tts_text"], ln["style"], raw_wav, api_key)
            postprocess_puck_wav(raw_wav, clean_wav, tempo=1.18)
            print(f"[DONE] {ln['id']} via {used_model}", flush=True)

        rms = extract_rms_60fps(clean_wav, FPS)
        n_f = len(rms)
        start_f = cur_frame
        end_f = start_f + n_f
        delay_ms = int(round((start_f / float(FPS)) * 1000))
        ffmpeg_inputs.extend(["-i", str(clean_wav)])
        filter_parts.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[a{i}]")

        items.append({
            "id": ln["id"],
            "speaker": ln["speaker"],
            "text": ln["caption_text"],
            "ttsText": ln["tts_text"],
            "mood": ln["mood"],
            "startFrame": start_f,
            "endFrame": end_f,
            "words": build_weighted_words(ln["caption_text"], start_f, end_f),
            "rms": rms,
        })
        cur_frame = end_f + max(8, int(round(ln["gap"] * FPS)))

    total_frames = cur_frame + tail_frames
    total_sec = total_frames / float(FPS)

    vo_master = OUT_DIR / "vo_master.wav"
    mix_labels = "".join(f"[a{i}]" for i in range(len(items)))
    amix = (
        f"{';'.join(filter_parts)};"
        f"{mix_labels}amix=inputs={len(items)}:duration=longest:normalize=0,"
        f"apad=whole_dur={total_sec:.3f},alimiter=limit=0.95[out]"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            *ffmpeg_inputs,
            "-filter_complex", amix,
            "-map", "[out]",
            "-t", f"{total_sec:.3f}",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            str(vo_master),
        ],
        check=True,
    )

    # Synthesize all bespoke Foley & Cinema SFX
    synth_glass_clink(OUT_DIR / "sfx_glass_clink.wav")
    synth_metal_screw(OUT_DIR / "sfx_metal_screw.wav")
    synth_pop_grow(OUT_DIR / "sfx_pop_grow.wav")
    synth_sub_drop_bank(OUT_DIR / "sfx_sub_drop_bank.wav")
    synth_door_slam(OUT_DIR / "sfx_door_slam.wav")
    synth_gold_cascade(OUT_DIR / "sfx_gold_cascade.wav")
    synth_whoosh(OUT_DIR / "sfx_whoosh.wav")

    # Compute exact Maliye mute-drop & Act 4 Secret Gold Vault BGM switch
    patlama_ln = items[5]
    depo_ln = items[6]
    maliye_word = next((w for w in patlama_ln["words"] if "maliye" in w["word"].lower()), None)
    mute_start = ((maliye_word["startFrame"] - 10) if maliye_word else (patlama_ln["startFrame"] + 240)) / float(FPS)
    vault_start = (depo_ln["startFrame"] - 4) / float(FPS)
    synth_turkish_cinema_bgm(
        OUT_DIR / "bgm_master.wav",
        total_sec=total_sec,
        mute_start=mute_start,
        mute_end=vault_start,
        vault_start=vault_start,
    )

    manifest = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 2),
        "voFile": "audio/hallederiz_v26/vo_master.wav",
        "bgmFile": "audio/hallederiz_v26/bgm_master.wav",
        "lines": items,
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

    for p in tmp_dir.glob("*"):
        p.unlink(missing_ok=True)
    tmp_dir.rmdir()

    print(f"\n=== TURKISH HALLEDERIZ V26 AUDIO READY: {total_sec:.2f}s ({total_frames} frames @ {FPS}fps) ===", flush=True)
    keys = [
        "2", "2021", "4", "televizyonu", "hüseyin", "8", "apartman", "emre", "7",
        "gökdelen", "10", "12", "4.096", "patlattı", "maliye", "vergisi",
        "şaşırmamıştı", "depoda", "altın", "abim", "bardağının", "yorumlara",
    ]
    for ln in items:
        print(f"LINE {ln['id']}: [{ln['startFrame']}..{ln['endFrame']}] ({(ln['endFrame']-ln['startFrame'])/FPS:.2f}s)", flush=True)
        for w in ln["words"]:
            low = w["word"].lower()
            if any(k in low for k in keys):
                print(f"   word {w['word']!r}: {w['startFrame']}..{w['endFrame']}", flush=True)


if __name__ == "__main__":
    main()
