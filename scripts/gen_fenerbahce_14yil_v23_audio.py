"""
Generates emotional Gemini 3.8 Flash TTS (`Puck`) Turkish narration
for Fenerbahce14YilAnalizV23 (year-by-year 2014-2026 analysis).
"""
import asyncio
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from audio_pipeline_v23 import build_v23_audio_manifest  # noqa: E402

OUT_DIR = ROOT / "public" / "audio" / "fb_14yil_v23"
DATA_OUT = ROOT / "src" / "data" / "fb14YilV23Data.ts"

VOICES = {
    "narrator": "Puck",
}

LINES = [
    {
        "id": "fb_00",
        "speaker": "narrator",
        "text": "Fenerbahçe tam on dört yıldır neden şampiyon olamıyor? Gelin her seneyi tek tek inceleyelim!",
        "style": "Turkish male sports storyteller, dramatic hook with intense curiosity and energy",
        "mood": "curious",
        "gap": 0.1,
        "sfx": "vineBoom",
    },
    {
        "id": "fb_01",
        "speaker": "narrator",
        "text": "2014-15! İsmail Kartal ile yarış sürerken Rize'deki kurşunlanma olayı takımı yıktı, yetmiş dört puanla ikinci olduk.",
        "style": "Turkish male narrator, fast serious storytelling turning somber and shocked",
        "mood": "shocked",
        "gap": 0.08,
        "sfx": "v11CrowdGasp",
    },
    {
        "id": "fb_02",
        "speaker": "narrator",
        "text": "2015-16! Van Persie ve Nani geldi ama Pereira ile yıldızlar kavga edince kupa Beşiktaş'a gitti.",
        "style": "Turkish male narrator, energetic frustrated sports commentary",
        "mood": "angry",
        "gap": 0.08,
        "sfx": "v11CartoonBonk",
    },
    {
        "id": "fb_03",
        "speaker": "narrator",
        "text": "2016-17! Yanlış kadro planıyla Advocaat dönemi erken koptu, ligi üçüncü bitirdik.",
        "style": "Turkish male narrator, disappointed and fast-paced",
        "mood": "exhausted",
        "gap": 0.08,
        "sfx": "v11Boowomp",
    },
    {
        "id": "fb_04",
        "speaker": "narrator",
        "text": "2017-18! Aykut Kocaman müthiş seri yakaladı ama ilk yarıdaki iç saha kayıplarıyla üç puanla kaçtı.",
        "style": "Turkish male narrator, tense and heartbreakingly close",
        "mood": "worried",
        "gap": 0.08,
        "sfx": "vineBoom",
    },
    {
        "id": "fb_05",
        "speaker": "narrator",
        "text": "2018-19! Cocu kriziyle küme düşme hattına kadar indik, Ersun Yanal anca altıncı yapabildi.",
        "style": "Turkish male narrator, shocked disbelief and panic at relegation danger",
        "mood": "terrified",
        "gap": 0.08,
        "sfx": "v11EmergencyKlaxon",
    },
    {
        "id": "fb_06",
        "speaker": "narrator",
        "text": "2019-20! Devre arası üst üste mağlubiyetler geldi, hoca gitti, yedinci sırada kaldık.",
        "style": "Turkish male narrator, defeated sighing frustration",
        "mood": "crying",
        "gap": 0.08,
        "sfx": "v11AuraLoss",
    },
    {
        "id": "fb_07",
        "speaker": "narrator",
        "text": "2020-21! Kadıköy'de Sivasspor'a kaybedince şampiyonluk kaçtı, averajla üçüncü olduk!",
        "style": "Turkish male narrator, dramatic heartbreak and disbelief",
        "mood": "panicked",
        "gap": 0.08,
        "sfx": "v11RecordScratch",
    },
    {
        "id": "fb_08",
        "speaker": "narrator",
        "text": "2021-22! Pereira yine gönderildi, İsmail Kartal toparladı ama Trabzonspor'a yetişemedik.",
        "style": "Turkish male narrator, fast rhythmic commentary",
        "mood": "worried",
        "gap": 0.08,
        "sfx": "v11CartoonBonk",
    },
    {
        "id": "fb_09",
        "speaker": "narrator",
        "text": "2022-23! Jorge Jesus ile derbilerde sıfır çektik, savunma açık verince kupa yine kaçtı.",
        "style": "Turkish male narrator, frustrated and intense",
        "mood": "fireRage",
        "gap": 0.08,
        "sfx": "vineBoom",
    },
    {
        "id": "fb_10",
        "speaker": "narrator",
        "text": "2023-24! Tam doksan dokuz puan topladık ama Galatasaray yüz iki puanla rekor kırınca yine ikinci kaldık!",
        "style": "Turkish male narrator, amazed disbelief turning into loud comedic frustration",
        "mood": "screaming",
        "gap": 0.08,
        "sfx": "bassDrop",
    },
    {
        "id": "fb_11",
        "speaker": "narrator",
        "text": "2024-25! Mourinho geldi, seksen dört puan topladık ama kritik kayıplarla fark açıldı.",
        "style": "Turkish male narrator, dramatic storytelling with weight",
        "mood": "exhausted",
        "gap": 0.08,
        "sfx": "v11AuraLoss",
    },
    {
        "id": "fb_12",
        "speaker": "narrator",
        "text": "Ve 2025-26! Yine yetmiş dört puanla ikinci sırada kaldık, on bir beraberlik bizi bitirdi!",
        "style": "Turkish male narrator, fed up and dramatic",
        "mood": "crying",
        "gap": 0.1,
        "sfx": "v11GtaWasted",
    },
    {
        "id": "fb_13",
        "speaker": "narrator",
        "text": "Kısacası sürekli hoca değişimi ve kritik kayıplar... Sizce Fenerbahçe ne zaman şampiyon olur?",
        "style": "Turkish male narrator, reflective dramatic conclusion asking viewers a question",
        "mood": "curious",
        "gap": 0.25,
        "sfx": "v11AnimeFlash",
    },
]


async def main():
    manifest = await build_v23_audio_manifest(
        out_dir=OUT_DIR,
        public_rel_dir="audio/fb_14yil_v23",
        voices=VOICES,
        lines=LINES,
        fps=60,
        lead_in_frames=10,
        tail_frames=30,
    )
    DATA_OUT.write_text(
        """// Auto-generated by scripts/gen_fenerbahce_14yil_v23_audio.py (Gemini 3.8 Flash TTS Puck)
import manifestJson from '../../public/audio/fb_14yil_v23/manifest.json';
import type {WordTimingV23} from '../vfx/ViralCaptionsV23';

export interface Fb14YilLineV23 {
  id: string;
  speaker: 'narrator';
  text: string;
  mood: string;
  sfx: string | null;
  startFrame: number;
  endFrame: number;
  words: WordTimingV23[];
  rms: number[];
}

export interface Fb14YilManifestV23 {
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  voFile: string;
  lines: Fb14YilLineV23[];
}

export const FB_14YIL_V23_MANIFEST = manifestJson as Fb14YilManifestV23;
""",
        encoding="utf-8",
    )
    print(f"FB_14YIL_PUCK_OK | {manifest['totalFrames']}f ({manifest['totalSeconds']}s @ 60fps)")
    for it in manifest["lines"]:
        print(f"  {it['id']} {it['startFrame']}..{it['endFrame']}f: {it['text']}")


if __name__ == "__main__":
    asyncio.run(main())
