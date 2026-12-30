"""
Engine V26 1M-View Turkish Süper Lig Football Audio & Foley Generator for:
  "Derbide Yanlış Tribüne Oturursan Ne Olur?! 😱🟨🟥"
  (DerbiYanlisTribunV26)

- Target: 38-42s tight viral sweet spot (matching Rakamistan's 2.6M-in-4-days 0:42 hit
  and @Bad0menlarry's 226K 0:35 Turkish football hit!)
- 100% pure Turkish Süper Lig football (ZERO "In This Town / Bu Kasabada"!)
- Genuine calm, crisp, witty Turkish `Puck` via 5-model Gemini TTS cascade
- Bespoke Stadium & Derby Comedy Foley SFX:
  * sfx_stadium_ambience.wav (packed roaring derby stand bed — cuts to DEAD SILENCE on slip-up!)
  * sfx_whistle.wav          (90+4' penalty referee whistle)
  * sfx_kick_goal.wav        (rocket penalty kick + net snap + brief cheer!)
  * sfx_record_silence.wav   (dead-stop comedic vinyl freeze + chilling horror sub-sting!)
  * sfx_head_turn_creak.wav  (eerie synchronized slow crowd glare tension drone!)
  * sfx_sprint_chase.wav     (frantic sneaker footsteps up concrete stadium stairs + crowd shout!)
  * sfx_whoosh.wav           (crisp whip-pan camera swoosh)
  * bgm_derby.wav            (high-tension derby heartbeat groove -> cuts DEAD on head-turn -> chase beat!)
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
OUT_DIR = ROOT / "public" / "audio" / "derbi_yanlis_tribun_v26"
FPS = 60
VOICE_NAME = "Puck"

INTERACTIONS_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions"
GENCONTENT_MODELS = (
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-pro-preview-tts",
    "gemini-3.1-flash-tts-preview",
)
INTERACTIONS_MODELS = ("gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts")
EXHAUSTED: set[str] = set()

LINES: list[dict[str, Any]] = [
    {
        "id": "l01_hook",
        "speaker": "mert",
        "tts_text": "Derbide yanlışlıkla rakip tribüne oturursan ne olur? Dakika doksan artı dört, skor bir bir ve ben Fener formasıyla Galatasaray tribününün tam ortasındayım.",
        "caption_text": "Derbide YANLIŞLIKLA rakip tribüne oturursan ne olur? Dakika 90+4', skor 1-1 ve ben Fener formasıyla GS tribününün TAM ORTASINDAYIM!",
        "style": "merak uyandıran, akıcı, komik gerilim kuran sakin genç Türk hikaye anlatıcısı; kesinlikle bağırmadan, net İstanbul Türkçesiyle",
        "mood": "panicked",
        "gap": 0.10,
    },
    {
        "id": "l02_crowd_bjk",
        "speaker": "mert",
        "tts_text": "Sağımda kırk yıllık tribün lideri, solumda meşale yakan fanatik abi var. Arkamdaki koltukta ise bir Beşiktaşlı da yanlışlıkla buraya düşmüş, kimseye çaktırmadan çayını içiyor.",
        "caption_text": "Sağımda 40 yıllık tribün lideri, solumda meşaleli fanatik abi... Arkamda ise bir BEŞİKTAŞLI da yanlışlıkla buraya düşmüş, çaktırmadan ÇAY İÇİYOR!",
        "style": "kuru komik, gülümseten ve akıcı genç Türk anlatıcı; hiç bağırmadan espriyi net veren doğal sohbet tonu",
        "mood": "amused",
        "gap": 0.10,
    },
    {
        "id": "l03_penalty_goal",
        "speaker": "mert",
        "tts_text": "Tam nefesimi tutup maç bitsin diye dua ederken, Fenerbahçe penaltı kazandı. Top doksana füze gibi gidince kendimi tutamadım, refleksle fırlayıp goool be diye bağırdım.",
        "caption_text": "Tam maç bitsin diye dua ederken FB PENALTI kazandı! Top doksana FÜZE gibi gidince refleksle fırlayıp 'GOOOL BE!' diye bağırdım!",
        "style": "tempolu, heyecanlı ama kontrollü ve temiz Türkçe spor anlatıcısı; kesinlikle bağırmadan ve ses çatlatmadan",
        "mood": "hype",
        "gap": 0.24,
    },
    {
        "id": "l04_dead_silence",
        "speaker": "mert",
        "tts_text": "O saniye bütün tribünde çıt çıkmadı. On altı Galatasaraylı aynı anda ağır çekimde kafayı bana çevirdi. Beşiktaşlı abi çayını bırakıp çoktan tüydü.",
        "caption_text": "O saniye bütün tribünde ÇIT ÇIKMADI... Bütün Galatasaraylılar aynı anda AĞIR ÇEKİMDE kafayı bana çevirdi! Beşiktaşlı abi çayı bırakıp ÇOKTAN TÜYDÜ!",
        "style": "komik dehşet ve gerilim barındıran, sakin ama vurucu Türkçe hikaye anlatıcısı; doğal ve net",
        "mood": "terrified",
        "gap": 0.12,
    },
    {
        "id": "l05_escape_cta",
        "speaker": "mert",
        "tts_text": "Benimse stadyum merdivenlerinde ömrümün en hızlı deparı başladı. Peki sen olsan golde sevinir miydin, yoksa taş kesilip susar mıydın? Takımını yorumlara yazıp abone ol.",
        "caption_text": "Benimse merdivenlerde ömrümün EN HIZLI DEPARI başladı! Sen olsan golde SEVİNİR MİYDİN, yoksa SUSAR MIYDIN? Takımını yoruma yazıp ABONE OL!",
        "style": "enerjik, eğlenceli, samimi kapanış yapan sakin Türk anlatıcı; kesinlikle bağırmadan",
        "mood": "happy",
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
        print(f"[TTS] {model} ({VOICE_NAME}) try {attempt + 1}: {text[:54]}...", flush=True)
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
        print(f"[TTS] {model} ({VOICE_NAME}) try {attempt + 1}: {text[:54]}...", flush=True)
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
    dur = 0.50
    n = int(sr * dur)
    out = []
    for i in range(n):
        t = i / sr
        env = min(1.0, t / 0.02) * min(1.0, (dur - t) / 0.07)
        trill = 1.0 + 0.045 * math.sin(2 * math.pi * 42.0 * t)
        s = (
            math.sin(2 * math.pi * 2800.0 * trill * t) * 0.52
            + math.sin(2 * math.pi * 3160.0 * trill * t) * 0.34
        )
        out.append(s * env * 0.56)
    write_stereo_wav(path, out, sr)


def synth_kick_goal(path: Path, sr: int = 48000) -> None:
    dur = 1.25
    n = int(sr * dur)
    rng = random.Random(1905)
    lp = 0.0
    out = []
    for i in range(n):
        t = i / sr
        kf = 160.0 * math.exp(-t * 26.0) + 42.0
        thump = math.sin(2 * math.pi * kf * t) * math.exp(-t * 9.5) * 0.85
        raw = rng.random() * 2 - 1
        lp = lp * 0.90 + raw * 0.10
        whoosh = lp * math.sin(min(1.0, t / 0.65) * math.pi) * 0.52
        net = 0.0
        if t >= 0.58:
            dt = t - 0.58
            net = (rng.random() * 2 - 1) * math.exp(-dt * 20.0) * 0.48
        out.append((thump + whoosh + net) * 0.86)
    write_stereo_wav(path, out, sr)


def synth_record_silence(path: Path, sr: int = 48000) -> None:
    """Iconic vinyl record scratch dead-stop + chilling deep sub-bass dread!"""
    dur = 1.45
    n = int(sr * dur)
    out = []
    p1, p2 = 0.0, 0.0
    for i in range(n):
        t = i / sr
        sc = 0.0
        if t < 0.22:
            u = t / 0.22
            f = 720.0 * (1.0 - 0.78 * u)
            p1 += 2 * math.pi * f / sr
            sc = math.sin(p1) * (1.0 - u) * 0.55
        sub = 0.0
        if t >= 0.18:
            dt = t - 0.18
            f2 = 76.0 * math.exp(-dt * 0.55) + 36.0
            p2 += 2 * math.pi * f2 / sr
            sub = math.tanh(math.sin(p2) * 1.4) * math.exp(-dt * 1.8) * 0.72
        out.append((sc + sub) * 0.84)
    write_stereo_wav(path, out, sr)


def synth_sprint_chase(path: Path, sr: int = 48000) -> None:
    """Frantic comedic fast sneaker footsteps on concrete stairs + rising chase energy!"""
    dur = 2.6
    n = int(sr * dur)
    rng = random.Random(1907)
    out = []
    step_interval = 0.145
    for i in range(n):
        t = i / sr
        lt = t % step_interval
        step = 0.0
        if lt < 0.045:
            thud = math.sin(2 * math.pi * (120.0 * math.exp(-lt * 45.0) + 55.0) * lt) * math.exp(-lt * 45.0)
            slap = (rng.random() * 2 - 1) * math.exp(-lt * 70.0) * 0.4
            step = (thud * 0.65 + slap) * 0.72
        env = min(1.0, t / 0.15) * min(1.0, (dur - t) / 0.35)
        out.append(step * env)
    write_stereo_wav(path, out, sr)


def synth_whoosh(path: Path, sr: int = 48000) -> None:
    dur = 0.25
    n = int(sr * dur)
    rng = random.Random(1908)
    lp = 0.0
    out = []
    for i in range(n):
        t = i / sr
        u = t / dur
        lp = lp * 0.84 + (rng.random() * 2 - 1) * 0.16
        out.append(lp * math.sin(u * math.pi) * 0.68)
    write_stereo_wav(path, out, sr)


def synth_derby_bgm(path: Path, total_sec: float, silence_start: float, chase_start: float, sr: int = 48000) -> None:
    """
    Dynamic 3-act Turkish Derby Score:
    - Act 1 (0 .. silence_start): intense stadium drum pulse + bass tension
    - Act 2 (silence_start .. chase_start): COMPLETE DEAD SILENCE (for the viral 16-man head turn!)
    - Act 3 (chase_start .. end): frantic high-BPM comedic sprint escape beat!
    """
    n = int(sr * total_sec)
    buf = [0.0] * n
    roots = [73.42, 65.41, 58.27, 65.41]
    chase_notes = [293.66, 349.23, 392.0, 440.0, 392.0, 349.23, 329.63, 293.66]

    for i in range(n):
        t = i / sr
        if silence_start <= t < chase_start:
            buf[i] = 0.0
            continue

        is_chase = t >= chase_start
        bpm = 152.0 if is_chase else 124.0
        beat_sec = 60.0 / bpm
        bp = t / beat_sec
        bi = int(bp)
        bt = (bp - bi) * beat_sec

        kick = 0.0
        if bt < 0.18:
            kf = (138.0 if is_chase else 108.0) * math.exp(-bt * 24.0) + 42.0
            kick = math.sin(2 * math.pi * kf * bt) * math.exp(-bt * 12.0) * (0.56 if is_chase else 0.44)

        snare = 0.0
        if bi % 2 == 1 and bt < 0.10:
            nz = math.sin(i * 0.713) * math.cos(i * 2.13)
            snare = nz * math.exp(-bt * 28.0) * (0.28 if is_chase else 0.16)

        bar = (bi // 4) % 4
        rf = roots[bar]
        bass = math.tanh(math.sin(2 * math.pi * rf * t) * 1.4) * 0.24

        lead = 0.0
        if is_chase:
            lf = chase_notes[bi % len(chase_notes)]
            lead = math.sin(2 * math.pi * lf * t) * math.exp(-bt * 6.5) * 0.16

        fade = min(1.0, t / 0.25) * min(1.0, max(0.0, (total_sec - t) / 0.55))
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

    total_frames = cur + 26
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

    silence_sec = items[3]["startFrame"] / FPS
    chase_sec = items[4]["startFrame"] / FPS

    synth_whistle(OUT_DIR / "sfx_whistle.wav")
    synth_kick_goal(OUT_DIR / "sfx_kick_goal.wav")
    synth_record_silence(OUT_DIR / "sfx_record_silence.wav")
    synth_sprint_chase(OUT_DIR / "sfx_sprint_chase.wav")
    synth_whoosh(OUT_DIR / "sfx_whoosh.wav")
    synth_derby_bgm(OUT_DIR / "bgm_master.wav", total_sec, silence_sec, chase_sec)

    manifest = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 3),
        "voFile": "audio/derbi_yanlis_tribun_v26/vo_master.wav",
        "bgmFile": "audio/derbi_yanlis_tribun_v26/bgm_master.wav",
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
