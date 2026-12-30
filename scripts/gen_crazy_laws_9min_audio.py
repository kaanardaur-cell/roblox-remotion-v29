import asyncio
import json
import math
import os
import struct
import subprocess
import wave
from pathlib import Path
import edge_tts

FPS = 30
ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio" / "crazy_laws_9min"
TMP_DIR = OUT_DIR / "_tmp"
DATA_OUT = ROOT / "src" / "data" / "crazyLaws9MinData.ts"

OUT_DIR.mkdir(parents=True, exist_ok=True)
TMP_DIR.mkdir(parents=True, exist_ok=True)
DATA_OUT.parent.mkdir(parents=True, exist_ok=True)

VOICES = {
    "narrator": ("en-US-BrianNeural", "+10%", "+2Hz"),
    "leo": ("en-US-AndrewNeural", "+10%", "+3Hz"),
    "maya": ("en-US-EmmaNeural", "+10%", "+4Hz"),
    "mayor": ("en-US-ChristopherNeural", "+8%", "-4Hz"),
    "chad": ("en-US-GuyNeural", "+11%", "+1Hz"),
}

# 8 Chapters x ~67.5s = 540s (EXACT 9 MINUTES!)
# Each line: (speaker, text, mood, pose, gap_after_sec, sfx_trigger_or_None)
CHAPTERS = [
    {
        "id": "ch1",
        "num": 1,
        "hourLabel": "HOUR 1: SMILING IS ILLEGAL",
        "title": "Hour 1 — Smiling Gets You Arrested",
        "shortId": "short1",
        "shortStartLine": 0,
        "shortEndLine": 8,
        "lines": [
            ("narrator", "In this town, a giant wheel spins every single hour and invents a brand new law you have to obey, or get launched straight to jail.", "happy", "idle", 0.5, None),
            ("leo", "Good morning everyone! Today is going to be the most peaceful, normal, zero-chaos day of my entire life.", "proud", "wave", 0.4, None),
            ("maya", "Leo, you literally say that every morning, and five seconds later the Mayor ruins our whole week.", "sideEye", "idle", 0.5, "klaxon"),
            ("mayor", "ATTENTION CITIZENS! The eight-hour Mega Law Marathon starts RIGHT NOW! Hour One Law: SMILING IS STRICTLY ILLEGAL!", "scheming", "dramaticPoint", 0.5, "vineBoom"),
            ("leo", "Wait... smiling is illegal? How is anyone supposed to keep a straight face for a full hour?!", "shocked", "dramaticGasp", 0.4, None),
            ("maya", "Lock in, Leo! Think about homework, stepping on a Lego, and losing Wi-Fi at one percent battery!", "deadpan", "idle", 0.4, None),
            ("chad", "Hahaha, watch a pro! I never smile! I am pure stone-cold sigma energy, watch me walk past this slippery banana peel—WHOA!", "sigmaMewing", "smugFold", 0.5, "bonk"),
            ("narrator", "Chad slipped so hard he spun like a helicopter and landed face-first in a flower planter!", "laugh", "idle", 0.4, None),
            ("maya", "Pffft—OH NO! Don't laugh! Don't even twitch your mouth, Leo, my cheeks are shaking!", "embarrassed", "dramaticGasp", 0.4, None),
            ("leo", "Maya, your mouth just curved up one millimeter! HIDE YOUR FACE, THE LAW PATROL SAW YOU!", "panicked", "shocked", 0.4, "klaxon"),
            ("chad", "HALT RIGHT THERE! My facial scanner detected a zero-point-three second smirk! YOU TWO ARE UNDER ARREST!", "fireRage", "run", 0.4, "vineBoom"),
            ("leo", "RUN MAYA! Sprint straight into the Roastery Cafe before he catches us!", "terrified", "run", 0.5, None),
            ("narrator", "Leo and Maya sprinted down the boulevard with completely frozen deadpan faces, dodging the enraged patrol officer!", "shocked", "run", 0.4, None),
            ("maya", "There's the cafe door! Dive inside right now—only five seconds left until Hour Two!", "panicked", "run", 0.5, "whoosh"),
            ("leo", "We made it! Whatever Hour Two's law is, there is no way it can possibly be worse than smiling being illegal.", "exhausted", "idle", 0.6, None),
        ],
    },
    {
        "id": "ch2",
        "num": 2,
        "hourLabel": "HOUR 2: EVERY WORD COSTS $1,000",
        "title": "Hour 2 — Every Word Costs $1,000",
        "shortId": "short2",
        "shortStartLine": 0,
        "shortEndLine": 8,
        "lines": [
            ("narrator", "Safe inside the warm sunlit Roastery Cafe, Leo and Maya thought they could finally relax—until the clock struck ten.", "curious", "idle", 0.5, "klaxon"),
            ("mayor", "DING DING! Hour One is over! Welcome to HOUR TWO: EVERY SINGLE WORD YOU SPEAK NOW COSTS ONE THOUSAND DOLLARS!", "scheming", "villainLaugh", 0.5, "chaChing"),
            ("leo", "WHAT?! Wait—that's one, two, three—STOP TALKING RIGHT NOW!", "panicked", "dramaticGasp", 0.4, "chaChing"),
            ("narrator", "Leo's bank account immediately exploded down by eight thousand dollars in two seconds flat!", "shocked", "idle", 0.4, None),
            ("chad", "Welcome to Roastery Cafe! Would you like to try our brand new double caramel oat milk macchiato with extra whipped cream today?", "happy", "talk", 0.5, "vineBoom"),
            ("narrator", "That polite greeting was twenty-two words long. The barista just went twenty-two thousand dollars in debt on the spot!", "laugh", "idle", 0.4, None),
            ("chad", "WAIT NO! MY RENT! MY CAR! MY ENTIRE LIFE SAVINGS JUST VANISHED BECAUSE I OFFERED WHIPPED CREAM!", "crying", "dramaticKneel", 0.5, "boowomp"),
            ("maya", "Quiet!", "sus", "idle", 0.4, "chaChing"),
            ("leo", "Coffee.", "deadpan", "idle", 0.5, "chaChing"),
            ("narrator", "Genius! Leo and Maya started communicating in one-word whispers to survive—until cocky Chad kicked the cafe door wide open!", "mischievous", "idle", 0.4, None),
            ("chad", "Haha look at these broke clowns! I am so insanely rich that I can literally talk all day long without even caring about a single—", "smug", "dramaticPoint", 0.4, "chaChing"),
            ("narrator", "Twenty-five words later, Chad's golden credit card snapped in half and burst into sparks!", "hype", "idle", 0.4, "bonk"),
            ("chad", "BRO! WHY DID NOBODY TELL ME MY BALANCE WAS ONLY FOUR THOUSAND DOLLARS?!", "terrified", "dramaticKneel", 0.5, "vineBoom"),
            ("maya", "Outside. Now.", "smug", "idle", 0.4, "chaChing"),
            ("leo", "Agreed! Wait—I just spent another thousand! Let's run before Hour Three starts!", "embarrassed", "run", 0.6, None),
        ],
    },
    {
        "id": "ch3",
        "num": 3,
        "hourLabel": "HOUR 3: EVERY LIE COMES TRUE",
        "title": "Hour 3 — Every Lie Instantly Comes True",
        "shortId": "short3",
        "shortStartLine": 0,
        "shortEndLine": 8,
        "lines": [
            ("narrator", "Stepping out into the blooming cherry-blossom street, Leo and Maya heard the giant town bell ring for Hour Three!", "happy", "idle", 0.5, "klaxon"),
            ("mayor", "HOUR THREE LAW IS LIVE! From this second on, EVERY SINGLE LIE YOU TELL INSTANTLY BECOMES ONE HUNDRED PERCENT REAL!", "hype", "dramaticPoint", 0.5, "vineBoom"),
            ("leo", "Hold on... every lie becomes real? No way! Watch me test it: I am totally a ten-foot giant towering over this street!", "curious", "talk", 0.5, "bassDrop"),
            ("narrator", "BOOM! A blinding blue shockwave hit Leo and stretched him straight up into a massive giant!", "shocked", "idle", 0.4, None),
            ("leo", "WHOA! I CAN SEE OVER THE ROOFTOPS! MAYA, MY SHOES ARE BIGGER THAN A PARKED CAR!", "hype", "cheerBounce", 0.5, None),
            ("maya", "My turn! Actually, I am the richest queen in the entire town with a solid gold crown on my head!", "mischievous", "chefKiss", 0.5, "auraGain"),
            ("narrator", "Instantly, a gleaming golden crown materialized on Maya's head while cherry petals swirled around her!", "heartEyes", "idle", 0.4, None),
            ("chad", "Hey, no fair! If lies come true, then Leo is actually a tiny two-foot goblin with a giant orange traffic cone glued to his head!", "fireRage", "dramaticPoint", 0.5, "bonk"),
            ("leo", "HEY! WHY AM I SO TINY?! MY VOICE SOUNDS LIKE A SQUEAKY TOY AND I CAN'T GET THIS TRAFFIC CONE OFF!", "panicked", "stompRage", 0.5, None),
            ("maya", "Oh no you didn't, Chad! Actually, Chad has a grumpy orange tabby cat permanently loafing on top of his hair!", "scheming", "dramaticPoint", 0.5, "vineBoom"),
            ("chad", "GET IT OFF! GET THIS CHUBBY CAT OFF MY HEAD! Wait—it's purring... actually kinda cozy—NO, I'M SUPPOSED TO BE MAD!", "embarrassed", "dramaticGasp", 0.5, None),
            ("leo", "And I'm totally back to my normal height and ten times faster than Chad! BOOM—fixed it!", "proud", "siuuuLand", 0.5, "auraGain"),
            ("narrator", "Before Chad could invent another ridiculous lie, the town clock started flashing red for Hour Four!", "curious", "idle", 0.4, None),
            ("maya", "Leo, if the Mayor keeps inventing laws like this, the whole town is going to fall apart by tonight!", "worried", "talk", 0.5, None),
            ("leo", "You're right. We have to sneak into City Hall and shut down his Crazy Law Machine once and for all!", "fireRage", "idle", 0.6, None),
        ],
    },
    {
        "id": "ch4",
        "num": 4,
        "hourLabel": "HOUR 4: WALKING IS BANNED — DANCE ONLY",
        "title": "Hour 4 — You Can Only Move By Dancing",
        "shortId": None,
        "shortStartLine": 0,
        "shortEndLine": 10,
        "lines": [
            ("narrator", "Leo and Maya marched toward Grand Central City Hall—but right as they stepped onto the zebra crosswalk, Hour Four hit!", "curious", "idle", 0.5, "klaxon"),
            ("mayor", "HOUR FOUR LAW! Normal walking is now BANNED! If you take one regular step, you FREEZE SOLID! You may ONLY travel by DANCING!", "hype", "villainLaugh", 0.5, "bassDrop"),
            ("leo", "Did he just say we can only move by dancing?! Watch what happens if I take one normal step—", "sus", "talk", 0.4, "bonk"),
            ("narrator", "The instant Leo's sneaker touched the asphalt normally, icy blue sparks locked his legs like a statue!", "shocked", "idle", 0.4, None),
            ("maya", "Hit the Griddy, Leo! Move your arms or you'll stay frozen in the middle of the crosswalk forever!", "panicked", "griddyDance", 0.5, None),
            ("leo", "OH! IT WORKED! Look at me hitting the cleanest Griddy across this boulevard just to get to the sidewalk!", "hype", "griddyDance", 0.5, None),
            ("narrator", "Within seconds, the entire neighborhood turned into a chaotic flash-mob just trying to buy groceries and walk their dogs!", "laugh", "idle", 0.4, None),
            ("chad", "STOP RIGHT THERE, LAWBREAKERS! I AM ARRESTING YOU FOR... wait, why am I aggressively doing the Floss while chasing you?!", "fireRage", "flossDance", 0.5, "vineBoom"),
            ("maya", "Haha! You cannot look intimidating while doing Orange Justice down Main Street, Chad!", "laugh", "orangeJustice", 0.5, None),
            ("chad", "SILENCE! My hips are legally obligated to groove at one hundred twenty beats per minute! STOP DANCING FASTER THAN ME!", "angry", "orangeJustice", 0.5, None),
            ("leo", "Quick, Maya! Hit the Woah around the corner toward the sunset pier—we saw a secret power cable leading right from City Hall to the ocean!", "mischievous", "hitTheWoah", 0.5, None),
            ("narrator", "Dancing in perfect synchronization, Leo and Maya out-grooved the entire town patrol and slipped past the main avenue!", "proud", "idle", 0.4, None),
            ("mayor", "Hmm... those two kids are getting way too close to my hidden power relay at the pier. Time to spin Hour Five early!", "scheming", "smugFold", 0.5, "vineBoom"),
            ("maya", "Look ahead! The Golden Sunset Pier! That glowing power box at the end of the dock must control the Law Wheel!", "hype", "micCheckGroove", 0.5, None),
            ("leo", "Let's dance straight to the end of that pier before the next siren drops!", "proud", "griddyDance", 0.6, None),
        ],
    },
    {
        "id": "ch5",
        "num": 5,
        "hourLabel": "HOUR 5: SAYING 'NO' FLIPS GRAVITY",
        "title": "Hour 5 — Saying 'No' Flips Gravity",
        "shortId": "short4",
        "shortStartLine": 0,
        "shortEndLine": 8,
        "lines": [
            ("narrator", "Waves crashed gently under the wooden boards of Golden Sunset Pier as Leo and Maya finally reached the Mayor's secret relay.", "curious", "idle", 0.5, None),
            ("mayor", "SURPRISE! Welcome to HOUR FIVE! Every single time ANYONE says the word NO, GRAVITY INSTANTLY FLIPS!", "scheming", "villainLaugh", 0.5, "klaxon"),
            ("maya", "Wait, Leo, whatever you do, do NOT say the N-word—I mean the two-letter word that starts with N!", "worried", "dramaticGasp", 0.4, None),
            ("leo", "Relax Maya! Do I look like the kind of clumsy guy who would accidentally say NO? ...WAIT—", "smug", "talk", 0.4, "bassDrop"),
            ("narrator", "BOOM! The entire sunset pier erupted in golden shockwaves and launched everyone straight into zero-gravity midair!", "shocked", "idle", 0.4, None),
            ("maya", "LEO!! WE ARE FLOATING TWENTY FEET ABOVE THE OCEAN!! STOP SAYING IT!", "terrified", "dramaticGasp", 0.5, None),
            ("leo", "I'M SORRY! My brain panicked! Wait—if someone says it again, gravity flips BACK down! Say it right now!", "panicked", "shocked", 0.5, None),
            ("chad", "Wait why are you guys floating?! Oh NO! NO, NO, NO, STOP FLOATING!", "terrified", "dramaticGasp", 0.5, "vineBoom"),
            ("narrator", "Chad just shouted NO four times in a row, turning the entire sunset pier into a human trampoline!", "laugh", "idle", 0.4, "bonk"),
            ("leo", "WHOA—UP! DOWN! UP! DOWN! CHAD, SHUT YOUR MOUTH BEFORE WE LAUNCH INTO ORBIT!", "screaming", "shocked", 0.5, None),
            ("maya", "Leo, look at the glowing map etched on that power box! The real Master Law Antenna isn't here—it's in Cyber Neon Downtown!", "curious", "dramaticPoint", 0.5, "auraGain"),
            ("leo", "One last careful flip to land on the dock... negative! Wait—does 'negative' count? Whew, safe! Okay—NO!", "mischievous", "siuuuLand", 0.5, "whoosh"),
            ("narrator", "With a clean superhero landing on the wooden pier, Leo and Maya dashed back toward the boulevard!", "proud", "idle", 0.4, None),
            ("chad", "Hey wait for me! Wait—NO! Aw man, I'm floating over the seagulls again!", "crying", "dramaticGasp", 0.5, "boowomp"),
            ("maya", "Sun's going down fast, Leo! Three hours left before the Mayor's Final Law becomes permanent!", "worried", "run", 0.6, None),
        ],
    },
    {
        "id": "ch6",
        "num": 6,
        "hourLabel": "HOUR 6: COMPLIMENTS ONLY — ZERO INSULTS",
        "title": "Hour 6 — Aggressive Compliments Only",
        "shortId": None,
        "shortStartLine": 0,
        "shortEndLine": 10,
        "lines": [
            ("narrator", "Golden sunset light poured through the avenue as Leo and Maya raced toward Cyber Neon Downtown—when Chad blocked the road!", "curious", "idle", 0.5, "klaxon"),
            ("mayor", "HOUR SIX LAW! Insults are now ILLEGAL! Every time you try to roast someone, you get ZAPPED—you MUST give genuine compliments instead!", "happy", "dramaticPoint", 0.5, "vineBoom"),
            ("chad", "Listen up, you absolute los—BZZZT! OW! WHAT WAS THAT?!", "fireRage", "heavyPunchWindup", 0.5, "bonk"),
            ("narrator", "A crackling cyan lightning zap blasted Chad's sneakers the split second he tried to call them losers!", "laugh", "idle", 0.4, None),
            ("leo", "Hahaha! Try again, Chad! Oh wait—let me follow the law: Chad, your sneakers look DISGUSTINGLY FRESH AND WELL-TIED TODAY!", "mischievous", "dramaticPoint", 0.5, "auraGain"),
            ("chad", "HEY! DON'T YOU DARE—ugh, fine! WELL YOUR BLUE HOODIE HAS AN ANNOYINGLY COZY WOVEN TEXTURE AND GREAT COLOR COORDINATION!", "angry", "stompRage", 0.5, None),
            ("maya", "Oh we're doing aggressive compliments?! Chad, your hair has a RIDICULOUSLY HEALTHY GLOSSY SHINE AND YOUR POSTURE IS INSPIRING!", "hype", "chefKiss", 0.5, None),
            ("chad", "W-wait... you really think my hair looks healthy?! Nobody ever notices my conditioner routine...", "embarrassed", "idle", 0.5, "winkDing"),
            ("narrator", "Chad's fierce rage melted completely into a blushing embarrassed grin right in the middle of Main Street!", "heartEyes", "idle", 0.4, None),
            ("leo", "And honestly Chad, you're a way better friend than a villain! Come help us shut down the Mayor's crazy machine!", "proud", "talk", 0.5, None),
            ("chad", "You know what? The Mayor made me lose twenty-five thousand dollars AND dropped a cat on my head today! COUNT ME IN!", "hype", "cheerBounce", 0.5, "bassDrop"),
            ("maya", "Team Leo, Maya, and Chad is officially unstoppable! Look ahead—the neon glow of Cyber Downtown is right around the corner!", "proud", "dramaticPoint", 0.5, None),
            ("narrator", "As twilight fell over the town and rain clouds rolled in, the trio marched into the glowing neon district!", "curious", "idle", 0.4, None),
            ("leo", "Stay sharp guys. Hour Seven is about to trigger, and the Mayor knows we're coming straight for his tower.", "sus", "idle", 0.5, None),
            ("chad", "Whatever Hour Seven is, I'm ready! Let's go!", "proud", "run", 0.6, None),
        ],
    },
    {
        "id": "ch7",
        "num": 7,
        "hourLabel": "HOUR 7: WHISPER ONLY IN NEON RAIN",
        "title": "Hour 7 — Silent Stealth in Neon Rain City",
        "shortId": None,
        "shortStartLine": 0,
        "shortEndLine": 10,
        "lines": [
            ("narrator", "Rain poured across the mirror-bright asphalt of Cyber Neon Plaza as the glowing Law Tower hummed above them.", "curious", "idle", 0.5, "klaxon"),
            ("mayor", "WELCOME TO HOUR SEVEN! TOTAL SILENCE LAW! Anyone louder than a whisper gets instantly teleported back to square one!", "scheming", "villainLaugh", 0.5, "vineBoom"),
            ("leo", "Psst! Guys, whisper super quietly! If we step softly through the rain puddles, we can reach the control switch unseen.", "sus", "idle", 0.5, None),
            ("maya", "Wait a second... look up at the big hologram balcony. Mayor Chaotic is using a giant loud megaphone himself!", "curious", "dramaticPoint", 0.5, None),
            ("chad", "WAIT REALLY?! OH MY BAD—I MEAN, psst, really?! Doesn't his own silence law apply to him too?!", "panicked", "dramaticGasp", 0.5, "bonk"),
            ("narrator", "A tiny warning spark zapped Chad's cap, making him freeze with both hands clamped tightly over his mouth!", "laugh", "idle", 0.4, None),
            ("mayor", "BWAHAHAHA! YOU FOOLS WILL NEVER DEFEAT MY GENIUS—wait why is my own noise alarm beeping?!", "fireRage", "shocked", 0.5, "klaxon"),
            ("narrator", "Mayor Chaotic's own robotic siren flashed bright red right over his head because his evil laugh broke ninety decibels!", "hype", "idle", 0.4, "vineBoom"),
            ("mayor", "No, no, I'm the Mayor! Override! OVERRIDE! Stupid machine—fine, I'll whisper my evil monologue instead...", "embarrassed", "stompRage", 0.5, None),
            ("leo", "Maya, Chad—I just had the craziest idea of my entire life! Listen closely...", "mischievous", "talk", 0.5, None),
            ("maya", "Wait... the town charter says whoever holds the Golden Megaphone during Hour Eight becomes the acting Mayor for ten seconds!", "hype", "dramaticGasp", 0.5, "auraGain"),
            ("leo", "Exactly! We don't even have to smash the machine—we just grab that megaphone the second Hour Eight begins!", "proud", "smugFold", 0.5, None),
            ("chad", "I'll distract him with my legendary Griddy while you launch straight for the stage!", "mischievous", "griddyDance", 0.5, None),
            ("narrator", "The giant countdown over the rainy neon boulevard hit ten seconds to Hour Eight—the final showdown was about to erupt!", "hype", "idle", 0.4, "riser"),
            ("leo", "Get ready everyone... three... two... ONE!", "fireRage", "animePowerUp", 0.6, None),
        ],
    },
    {
        "id": "ch8",
        "num": 8,
        "hourLabel": "HOUR 8 FINALE: THE ULTIMATE LAW REVERSAL",
        "title": "Hour 8 Finale — Turning the Mayor's Law Against Him",
        "shortId": "short5",
        "shortStartLine": 0,
        "shortEndLine": 9,
        "lines": [
            ("narrator", "Raindrops sparkled under the warm Edison street lights as the final bell echoed across the entire town!", "hype", "idle", 0.5, "klaxon"),
            ("mayor", "AT LAST! HOUR EIGHT FINAL LAW: WHATEVER THE MAYOR COMMANDS RIGHT NOW BECOMES PERMANENT FOREVER!", "scheming", "villainLaugh", 0.5, "vineBoom"),
            ("mayor", "I hereby command that everyone must pay ME ten million dollars and build a giant statue of my face—", "fireRage", "dramaticPoint", 0.4, None),
            ("chad", "HEY MAYOR! CHECK OUT THIS LEGENDARY COMPLIMENT-POWERED GRIDDY!", "hype", "griddyDance", 0.4, "whoosh"),
            ("mayor", "Wha—GET OUT OF MY WAY YOU—HEY! MY GOLDEN MEGAPHONE! WHO JUST SNATCHED IT?!", "shocked", "dramaticGasp", 0.4, "animeFlash"),
            ("leo", "BOOM! Caught it! And according to Rule One of the Town Charter, whoever holds the Golden Megaphone IS the acting Mayor for ten seconds!", "proud", "siuuuLand", 0.5, "bassDrop"),
            ("maya", "DO IT LEO! MAKE THE ULTIMATE FINAL LAW BEFORE THE TIMER RUNS OUT!", "hype", "cheerBounce", 0.4, None),
            ("mayor", "NO! STOP! GIVE THAT BACK RIGHT THIS SECOND!", "panicked", "stompRage", 0.4, None),
            ("leo", "BY MY POWER AS ACTING MAYOR: ALL CRAZY LAWS ARE PERMANENTLY CANCELLED... AND MAYOR CHAOTIC MUST DO THE FLOSS NON-STOP FOR TWENTY-FOUR HOURS!", "hype", "dramaticPoint", 0.5, "bassDrop"),
            ("narrator", "A colossal golden shockwave blasted the storm clouds away, transforming the rainy night into a blooming cherry-blossom sunrise!", "heartEyes", "idle", 0.5, "auraGain"),
            ("mayor", "NOOO! MY ARMS WON'T STOP FLOSSING! SOMEBODY HELP ME, MY ELBOWS ARE TIRED!", "crying", "flossDance", 0.5, "boowomp"),
            ("maya", "WE DID IT! Smiling is legal, talking is free, gravity works, and the Mayor is stuck dancing until tomorrow!", "laugh", "cheerBounce", 0.5, None),
            ("chad", "Best team in the whole town! Wait—does this mean I get my twenty-five thousand dollars back?!", "curious", "orangeJustice", 0.4, None),
            ("leo", "Haha, we saved the whole town! Hit subscribe right now before the Mayor invents Hour Nine—see you in the next crazy town!", "proud", "wave", 0.7, "winkDing"),
        ],
    },
]

def get_duration_wav(path: Path) -> float:
    with wave.open(str(path), "rb") as wf:
        return wf.getnframes() / float(wf.getframerate())

def extract_rms_30fps(wav_path: Path, fps: int = FPS) -> list[float]:
    with wave.open(str(wav_path), "rb") as wf:
        sr = wf.getframerate()
        nch = wf.getnchannels()
        nframes = wf.getnframes()
        raw = wf.readframes(nframes)
    samples = struct.unpack(f"<{nframes * nch}h", raw)
    if nch == 2:
        mono = [(samples[i] + samples[i + 1]) * 0.5 / 32768.0 for i in range(0, len(samples), 2)]
    else:
        mono = [s / 32768.0 for s in samples]
    spf = sr / float(fps)
    total_f = max(1, int(math.ceil(len(mono) / spf)))
    out = []
    for f in range(total_f):
        s0 = int(f * spf)
        s1 = min(len(mono), int((f + 1) * spf))
        if s1 <= s0:
            out.append(0.0)
            continue
        sq = sum(mono[k] * mono[k] for k in range(s0, s1)) / (s1 - s0)
        rms = math.sqrt(sq)
        val = min(1.0, max(0.0, (rms - 0.015) * 4.5))
        out.append(round(val, 2))
    return out

async def synth_one(sem: asyncio.Semaphore, ch_id: str, idx: int, speaker: str, text: str) -> Path:
    mp3_path = TMP_DIR / f"{ch_id}_{idx:02d}.mp3"
    wav_path = TMP_DIR / f"{ch_id}_{idx:02d}.wav"
    if wav_path.exists() and wav_path.stat().st_size > 2000:
        return wav_path
    voice, rate, pitch = VOICES[speaker]
    fallback_voices = [voice, "en-US-GuyNeural", "en-US-JennyNeural"]
    last_err = None
    async with sem:
        for attempt in range(5):
            v = fallback_voices[min(attempt, len(fallback_voices) - 1)] if attempt >= 3 else voice
            try:
                await asyncio.sleep(0.18)
                comm = edge_tts.Communicate(text=text, voice=v, rate=rate, pitch=pitch)
                await comm.save(str(mp3_path))
                if mp3_path.exists() and mp3_path.stat().st_size > 1000:
                    last_err = None
                    break
            except Exception as e:
                last_err = e
                await asyncio.sleep(0.8 * (attempt + 1))
        if last_err is not None:
            raise last_err
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(mp3_path),
            "-af", "silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse,loudnorm=I=-15:TP=-1.5:LRA=8",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(wav_path),
        ],
        check=True,
    )
    return wav_path

async def main():
    sem = asyncio.Semaphore(2)
    tasks = []
    for ch in CHAPTERS:
        for i, (speaker, text, mood, pose, gap, sfx) in enumerate(ch["lines"]):
            tasks.append((ch["id"], i, synth_one(sem, ch["id"], i, speaker, text)))
    results = await asyncio.gather(*(t[2] for t in tasks))
    wav_map = {}
    for (ch_id, i, _), path in zip(tasks, results):
        wav_map[(ch_id, i)] = path

    manifest = {"fps": FPS, "totalFrames": 0, "totalSeconds": 0.0, "chapters": []}
    total_frames_all = 0

    for ch in CHAPTERS:
        ch_id = ch["id"]
        cur_frame = 15  # 0.5s clean chapter opener breath
        ch_lines = []
        ffmpeg_inputs = []
        filter_parts = []

        for i, (speaker, text, mood, pose, gap, sfx) in enumerate(ch["lines"]):
            wpath_raw = wav_map[(ch_id, i)]
            wpath = TMP_DIR / f"{ch_id}_{i:02d}_fast.wav"
            if not wpath.exists() or wpath.stat().st_size < 1000:
                subprocess.run(
                    [
                        "ffmpeg", "-y", "-v", "error", "-i", str(wpath_raw),
                        "-af", "atempo=1.24",
                        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(wpath),
                    ],
                    check=True,
                )
            dur = get_duration_wav(wpath)
            rms = extract_rms_30fps(wpath, FPS)
            n_frames = len(rms)
            start_f = cur_frame
            end_f = start_f + n_frames
            delay_ms = int(round((start_f / float(FPS)) * 1000))

            ffmpeg_inputs.extend(["-i", str(wpath)])
            filter_parts.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[a{i}]")

            ch_lines.append({
                "id": f"{ch_id}_{i:02d}",
                "speaker": speaker,
                "text": text,
                "mood": mood,
                "pose": pose,
                "sfx": sfx,
                "startFrame": start_f,
                "endFrame": end_f,
                "rms": rms,
            })
            cur_frame = end_f + max(4, int(round(gap * 0.55 * FPS)))

        # Keep chapter tight & snappy so total movie lands right on 9:00 (~540s)!
        ch_dur_frames = cur_frame + 18
        ch_dur_sec = ch_dur_frames / float(FPS)

        # Mix single chapter master VO track (48kHz stereo WAV)
        mix_labels = "".join(f"[a{i}]" for i in range(len(ch_lines)))
        amix = f"{';'.join(filter_parts)};{mix_labels}amix=inputs={len(ch_lines)}:duration=longest:normalize=0,apad=whole_dur={ch_dur_sec:.3f},alimiter=limit=0.95[out]"
        ch_vo_out = OUT_DIR / f"{ch_id}_vo_master.wav"
        cmd = [
            "ffmpeg", "-y", "-v", "error",
            *ffmpeg_inputs,
            "-filter_complex", amix,
            "-map", "[out]",
            "-t", f"{ch_dur_sec:.3f}",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            str(ch_vo_out),
        ]
        subprocess.run(cmd, check=True)

        # Build dedicated Short VO master if this chapter spawns a vertical Short!
        short_info = None
        if ch["shortId"]:
            s_i0 = ch["shortStartLine"]
            s_i1 = min(len(ch_lines) - 1, ch["shortEndLine"])
            s_start_f = max(0, ch_lines[s_i0]["startFrame"] - 10)
            s_end_f = ch_lines[s_i1]["endFrame"] + 28
            s_dur_f = s_end_f - s_start_f
            s_start_sec = s_start_f / float(FPS)
            s_dur_sec = s_dur_f / float(FPS)
            short_vo_out = OUT_DIR / f"{ch['shortId']}_vo_master.wav"
            subprocess.run(
                [
                    "ffmpeg", "-y", "-v", "error",
                    "-ss", f"{s_start_sec:.3f}",
                    "-t", f"{s_dur_sec:.3f}",
                    "-i", str(ch_vo_out),
                    "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
                    str(short_vo_out),
                ],
                check=True,
            )
            short_info = {
                "shortId": ch["shortId"],
                "startFrameInChapter": s_start_f,
                "durationFrames": s_dur_f,
                "durationSeconds": round(s_dur_sec, 2),
                "voFile": f"audio/crazy_laws_9min/{ch['shortId']}_vo_master.wav",
            }

        manifest["chapters"].append({
            "id": ch_id,
            "num": ch["num"],
            "hourLabel": ch["hourLabel"],
            "title": ch["title"],
            "movieStartFrame": total_frames_all,
            "durationFrames": ch_dur_frames,
            "durationSeconds": round(ch_dur_sec, 2),
            "voFile": f"audio/crazy_laws_9min/{ch_id}_vo_master.wav",
            "short": short_info,
            "lines": ch_lines,
        })
        total_frames_all += ch_dur_frames
        print(f"  {ch_id}: {len(ch_lines)} lines, {ch_dur_frames}f ({ch_dur_sec:.1f}s)" + (f" | {ch['shortId']}: {short_info['durationSeconds']}s" if short_info else ""))

    manifest["totalFrames"] = total_frames_all
    manifest["totalSeconds"] = round(total_frames_all / float(FPS), 2)

    json_path = OUT_DIR / "manifest.json"
    json_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    # Emit compact TypeScript module importing manifest JSON cleanly
    ts_content = f"""// Auto-generated by scripts/gen_crazy_laws_9min_audio.py
import manifestJson from '../../public/audio/crazy_laws_9min/manifest.json';

export type CrazyLawSpeaker = 'narrator' | 'leo' | 'maya' | 'mayor' | 'chad';

export interface CrazyLawLine {{
  id: string;
  speaker: CrazyLawSpeaker;
  text: string;
  mood: string;
  pose: string;
  sfx: string | null;
  startFrame: number;
  endFrame: number;
  rms: number[];
}}

export interface CrazyLawShortSpec {{
  shortId: string;
  startFrameInChapter: number;
  durationFrames: number;
  durationSeconds: number;
  voFile: string;
}}

export interface CrazyLawChapterSpec {{
  id: string;
  num: number;
  hourLabel: string;
  title: string;
  movieStartFrame: number;
  durationFrames: number;
  durationSeconds: number;
  voFile: string;
  short: CrazyLawShortSpec | null;
  lines: CrazyLawLine[];
}}

export interface CrazyLaws9MinManifest {{
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  chapters: CrazyLawChapterSpec[];
}}

export const CRAZY_LAWS_MANIFEST = manifestJson as CrazyLaws9MinManifest;
export const CRAZY_LAWS_FPS = CRAZY_LAWS_MANIFEST.fps;
export const CRAZY_LAWS_TOTAL_FRAMES = CRAZY_LAWS_MANIFEST.totalFrames;
"""
    DATA_OUT.write_text(ts_content, encoding="utf-8")
    print(f"CRAZY_LAWS_9MIN_AUDIO_OK | TOTAL={manifest['totalSeconds']:.1f}s ({manifest['totalSeconds']/60:.2f} min) | {total_frames_all} frames @ {FPS}fps")

if __name__ == "__main__":
    asyncio.run(main())
