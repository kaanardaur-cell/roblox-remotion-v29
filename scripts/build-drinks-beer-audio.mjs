#!/usr/bin/env node
/**
 * V2 Fast Viral Brainrot Audio & RMS Lip-Sync Builder for InThisTownDrinksBeer (60 FPS).
 * - Punchy, absurdly snappy narrator pace: `en-US-BrianNeural`, uniform `rate="+34%"`, `pitch="+3Hz"`, `atempo = 1.0`.
 * - Distinct deep cocky Chad quote on Line 8 (`en-US-ChristopherNeural`, `rate="+18%"`, `pitch="-8Hz"`).
 * - Snappy 0.18s-0.22s gaps (zero dead air!) + 4 balanced HUSS! pockets (0.80s, -4 dB high-shelf > 4kHz, -11 dB peak).
 * - Prepares seamless looped Dreamcore BGM (`public/audio/drinks_beer/bgm_dreamcore.wav`) from Professor Why88 track.
 * - Exports canonical `src/data/drinks-beer-timeline.json` (validated by `scripts/qa-gate.mjs`).
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PYTHON = 'C:\\Users\\kaana\\.gemini\\antigravity\\scratch\\InThisTown_HUSS\\.venv\\Scripts\\python.exe';
const HUSS_SRC = 'C:\\Users\\kaana\\.gemini\\antigravity\\scratch\\audio-master\\huss_huss_huss.ogg';
const DREAMCORE_SRC = path.join('public', 'audio', 'time_speed', 'bgm_dc_1x.wav');
const OUT_DIR = path.join('public', 'audio', 'drinks_beer');
const TMP_DIR = path.join(OUT_DIR, 'tmp_v2');
fs.mkdirSync(TMP_DIR, {recursive: true});

const FPS = 60;
const HUSS_DUR = 0.80;
const GAP_SEC = 0.20; // Snappy viral pacing (>= 0.15s QA gate requirement!)
const HUSS_PAD_BEFORE = 0.14;
const HUSS_PAD_AFTER = 0.14;

const SEGMENTS = [
  {id: 1, text: 'In this town, everyone drinks beer except me. They chug gallons while I drink water and lock in.'},
  {id: 2, text: "Chad replaced his car's gas tank with an infinite beer keg."},
  {id: 3, text: 'My neighbor Dave built a swimming pool full of golden foam.'},
  {id: 4, text: 'Mayor Barnaby even uses a giant beer mug as the town podium.'},
  {id: 5, text: 'And Grandma Rose chugs so fast she hiccups herself into orbit.', hussAfter: true},
  {id: 6, text: 'Zero hangover, pure clarity. Speed-solving quantum math.'},
  {id: 7, text: 'Teaching a bowtie pigeon how to trade stocks.', hussAfter: true},
  {
    id: 8,
    splitChad: true,
    textA: 'Chad laughed:',
    textB: 'Bro, water is for goldfish!',
    text: 'Chad laughed: Bro, water is for goldfish!',
  },
  {id: 9, text: 'Then Chad hiccuped so hard he launched into a billboard.', hussAfter: true},
  {id: 10, text: 'Now I run the town, and the fountains pump pure ice water.'},
  {id: 11, text: "Nobody's drinking? Guess I can try one tiny sip."},
  {id: 12, text: 'Two seconds later, one tiny hiccup launched me to the moon.'},
];

function ffprobeDur(file) {
  return Number(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file],
      {encoding: 'utf8'},
    ).trim(),
  );
}

function extractRmsPerFrame(audioFile, fps = 60) {
  const sr = 24000;
  const raw = execFileSync(
    'ffmpeg',
    ['-y', '-i', audioFile, '-ac', '1', '-ar', String(sr), '-f', 's16le', 'pipe:1'],
    {stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 32 * 1024 * 1024},
  );
  const samples = new Int16Array(raw.buffer, raw.byteOffset, raw.byteLength / 2);
  const samplesPerFrame = Math.floor(sr / fps);
  const totalFrames = Math.max(1, Math.ceil(samples.length / samplesPerFrame));
  const rawRms = [];
  for (let f = 0; f < totalFrames; f++) {
    const start = f * samplesPerFrame;
    const end = Math.min(samples.length, start + samplesPerFrame);
    let sumSq = 0;
    const count = Math.max(1, end - start);
    for (let i = start; i < end; i++) {
      const v = samples[i] / 32768;
      sumSq += v * v;
    }
    rawRms.push(Math.sqrt(sumSq / count));
  }
  const peak = Math.max(0.02, ...rawRms);
  return rawRms.map((v, i) => {
    const prev = i > 0 ? rawRms[i - 1] : v;
    const next = i + 1 < rawRms.length ? rawRms[i + 1] : v;
    const smooth = (prev * 0.25 + v * 0.5 + next * 0.25) / peak;
    return smooth < 0.06 ? 0 : Number(Math.min(1, smooth * 1.15).toFixed(3));
  });
}

function buildWordCues(text, startFrame, endFrame) {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  const weights = tokens.map((w) => Math.max(2, w.replace(/[^a-zA-Z0-9]/g, '').length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const span = Math.max(tokens.length, endFrame - startFrame);
  const cues = [];
  let acc = 0;
  for (let i = 0; i < tokens.length; i++) {
    const wStart = startFrame + Math.round((acc / totalWeight) * span);
    acc += weights[i];
    const wEnd = i === tokens.length - 1 ? endFrame : Math.max(wStart, startFrame + Math.round((acc / totalWeight) * span) - 1);
    cues.push({text: tokens[i], startFrame: wStart, endFrame: Math.max(wStart, wEnd)});
  }
  return cues;
}

const NARRATOR_RATE = '+34%';
const NARRATOR_PITCH = '+3Hz';
const CHAD_RATE = '+18%';
const CHAD_PITCH = '-8Hz';

const tasks = [];
for (const s of SEGMENTS) {
  if (s.splitChad) {
    tasks.push({
      key: '8a',
      voice: 'en-US-BrianNeural',
      rate: NARRATOR_RATE,
      pitch: NARRATOR_PITCH,
      text: s.textA,
      out: path.join(TMP_DIR, 'v2_8a.mp3'),
    });
    tasks.push({
      key: '8b',
      voice: 'en-US-ChristopherNeural',
      rate: CHAD_RATE,
      pitch: CHAD_PITCH,
      text: s.textB,
      out: path.join(TMP_DIR, 'v2_8b.mp3'),
    });
  } else {
    tasks.push({
      key: String(s.id),
      voice: 'en-US-BrianNeural',
      rate: NARRATOR_RATE,
      pitch: NARRATOR_PITCH,
      text: s.text,
      out: path.join(TMP_DIR, `v2_${s.id}.mp3`),
    });
  }
}

console.log(`Generating fast viral VO (${NARRATOR_RATE}, ${NARRATOR_PITCH}, atempo=1.0)...`);
const pyCode = `
import asyncio, os, edge_tts
tasks = ${JSON.stringify(tasks)}
async def one(tk):
  if os.path.exists(tk['out']) and os.path.getsize(tk['out']) > 500:
    print('Cached', tk['key'], flush=True)
    return
  for attempt in range(4):
    try:
      c = edge_tts.Communicate(tk['text'], tk['voice'], rate=tk['rate'], pitch=tk['pitch'])
      await asyncio.wait_for(c.save(tk['out']), timeout=12)
      print('Saved', tk['key'], flush=True)
      return
    except Exception as e:
      print('Retry', tk['key'], e, flush=True)
      await asyncio.sleep(0.5)
  raise RuntimeError('Failed TTS ' + tk['key'])
async def run():
  await asyncio.gather(*(one(tk) for tk in tasks))
asyncio.run(run())
`;
execFileSync(PYTHON, ['-c', pyCode], {stdio: 'inherit'});

const VOCAL_CHAIN =
  'silenceremove=start_periods=1:start_threshold=-40dB:detection=peak,areverse,silenceremove=start_periods=1:start_threshold=-40dB:detection=peak,areverse,highpass=f=85,equalizer=f=220:width_type=o:width=1.2:g=2,equalizer=f=3200:width_type=o:width=1.5:g=2.2,acompressor=threshold=-18dB:ratio=3.5:attack=4:release=50,dynaudnorm';

// Process all 12 VO files & pack tightly with zero dead air + crisp 0.20s gaps + 4 HUSS! pockets
let cursorSec = 0.12;
const hussStartsSec = [];
const lines = [];

for (const s of SEGMENTS) {
  const outWav = path.join(OUT_DIR, `vo_${String(s.id).padStart(2, '0')}.wav`);
  if (s.splitChad) {
    const aWav = path.join(TMP_DIR, 'proc_v2_8a.wav');
    const bWav = path.join(TMP_DIR, 'proc_v2_8b.wav');
    execFileSync('ffmpeg', ['-y', '-i', path.join(TMP_DIR, 'v2_8a.mp3'), '-af', VOCAL_CHAIN, '-ar', '48000', '-ac', '1', aWav], {stdio: 'ignore'});
    execFileSync('ffmpeg', ['-y', '-i', path.join(TMP_DIR, 'v2_8b.mp3'), '-af', VOCAL_CHAIN, '-ar', '48000', '-ac', '1', bWav], {stdio: 'ignore'});
    execFileSync('ffmpeg', [
      '-y',
      '-i',
      aWav,
      '-f',
      'lavfi',
      '-t',
      '0.08',
      '-i',
      'anullsrc=r=48000:cl=mono',
      '-i',
      bWav,
      '-filter_complex',
      '[0:a][1:a][2:a]concat=n=3:v=0:a=1[out]',
      '-map',
      '[out]',
      '-ar',
      '48000',
      '-ac',
      '1',
      outWav,
    ], {stdio: 'ignore'});
  } else {
    execFileSync('ffmpeg', ['-y', '-i', path.join(TMP_DIR, `v2_${s.id}.mp3`), '-af', VOCAL_CHAIN, '-ar', '48000', '-ac', '1', outWav], {stdio: 'ignore'});
  }

  const dur = ffprobeDur(outWav);
  const startSec = cursorSec;
  const endSec = startSec + dur;
  const startFrame = Math.round(startSec * FPS);
  const endFrame = Math.round(endSec * FPS);
  const rmsPerFrame = extractRmsPerFrame(outWav, FPS);
  const words = buildWordCues(s.text, startFrame, endFrame);

  lines.push({
    id: `vo_${String(s.id).padStart(2, '0')}`,
    sceneIndex: s.id,
    text: s.text,
    src: `audio/drinks_beer/vo_${String(s.id).padStart(2, '0')}.wav`,
    startSec: Number(startSec.toFixed(3)),
    endSec: Number(endSec.toFixed(3)),
    durSec: Number(dur.toFixed(3)),
    startFrame,
    endFrame,
    rmsPerFrame,
    words,
  });

  if (s.hussAfter) {
    const hStart = endSec + HUSS_PAD_BEFORE;
    hussStartsSec.push(Number(hStart.toFixed(3)));
    cursorSec = hStart + HUSS_DUR + HUSS_PAD_AFTER;
  } else {
    cursorSec = endSec + GAP_SEC;
  }
}

// Scene 13 (silent deadpan Moon wink beat = 1.05s) -> Final HUSS! #4 -> 0.70s smooth fade to black
const scene13StartSec = lines[11].endSec + 0.16;
const winkSec = scene13StartSec + 0.35;
const huss4Sec = scene13StartSec + 0.95;
hussStartsSec.push(Number(huss4Sec.toFixed(3)));
const fadeStartSec = huss4Sec + 0.75;
const totalSec = Number((fadeStartSec + 0.70).toFixed(2));
const totalFrames = Math.round(totalSec * FPS);

// Prepare Dreamcore BGM from Professor Why88 track (`https://youtu.be/ZFwBUTOrJwc`)
const bgmDreamcoreOut = path.join(OUT_DIR, 'bgm_dreamcore.wav');
if (!fs.existsSync(DREAMCORE_SRC)) {
  throw new Error(`Missing Dreamcore source: ${DREAMCORE_SRC}`);
}
execFileSync(
  'ffmpeg',
  [
    '-y',
    '-stream_loop',
    '-1',
    '-i',
    DREAMCORE_SRC,
    '-t',
    String(totalSec + 2),
    '-af',
    'highpass=f=40,lowpass=f=14000,afade=t=in:st=0:d=0.35',
    '-ar',
    '48000',
    '-ac',
    '2',
    bgmDreamcoreOut,
  ],
  {stdio: 'ignore'},
);

// Re-confirm tamed 0.80s HUSS! clip exists
const hussOut = path.join(OUT_DIR, 'huss_080.wav');
if (!fs.existsSync(hussOut)) {
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      HUSS_SRC,
      '-t',
      String(HUSS_DUR),
      '-af',
      'highshelf=f=4000:g=-4,afade=t=out:st=0.72:d=0.08,volume=-11dB',
      '-ar',
      '48000',
      '-ac',
      '2',
      hussOut,
    ],
    {stdio: 'ignore'},
  );
}

const hussFrames = hussStartsSec.map((sec) => Math.round(sec * FPS));
const scene13StartFrame = Math.round(scene13StartSec * FPS);
const winkFrame = Math.round(winkSec * FPS);
const fadeStartFrame = Math.round(fadeStartSec * FPS);

const scenes = [
  {id: 'scene01_street', startFrame: 0, endFrame: lines[1].startFrame},
  {id: 'scene02_chad_keg_car', startFrame: lines[1].startFrame, endFrame: lines[2].startFrame},
  {id: 'scene03_dave_pool', startFrame: lines[2].startFrame, endFrame: lines[3].startFrame},
  {id: 'scene04_mayor_mug', startFrame: lines[3].startFrame, endFrame: lines[4].startFrame},
  {id: 'scene05_rose_orbit', startFrame: lines[4].startFrame, endFrame: lines[5].startFrame},
  {id: 'scene06_quantum_math', startFrame: lines[5].startFrame, endFrame: lines[6].startFrame},
  {id: 'scene07_pigeon_stocks', startFrame: lines[6].startFrame, endFrame: lines[7].startFrame},
  {id: 'scene08_chad_taunt', startFrame: lines[7].startFrame, endFrame: lines[8].startFrame},
  {id: 'scene09_billboard_crash', startFrame: lines[8].startFrame, endFrame: lines[9].startFrame},
  {id: 'scene10_water_fountain', startFrame: lines[9].startFrame, endFrame: lines[10].startFrame},
  {id: 'scene11_tiny_sip', startFrame: lines[10].startFrame, endFrame: lines[11].startFrame},
  {id: 'scene12_moon_launch', startFrame: lines[11].startFrame, endFrame: scene13StartFrame},
  {id: 'scene13_moon_wink', startFrame: scene13StartFrame, endFrame: totalFrames},
];

const timeline = {
  id: 'InThisTownDrinksBeer',
  fps: FPS,
  durationFrames: totalFrames,
  durationSec: totalSec,
  narratorVoice: 'en-US-BrianNeural',
  chadVoice: 'en-US-ChristopherNeural',
  uniformRate: NARRATOR_RATE,
  narratorPitch: NARRATOR_PITCH,
  atempo: 1,
  bgmDreamcoreSrc: 'audio/drinks_beer/bgm_dreamcore.wav',
  hussSrc: 'audio/drinks_beer/huss_080.wav',
  hussDurSec: HUSS_DUR,
  hussFrames,
  winkFrame,
  fadeStartFrame,
  scenes,
  lines,
};

const outJson = path.join('src', 'data', 'drinks-beer-timeline.json');
fs.writeFileSync(outJson, JSON.stringify(timeline, null, 2), 'utf8');

console.log(`\n=== V2 FAST VIRAL DRINKS BEER TIMELINE (${totalSec}s / ${totalFrames}f) ===`);
for (const l of lines) {
  console.log(`${l.id}: ${l.startSec.toFixed(2)}s-${l.endSec.toFixed(2)}s [f${l.startFrame}-f${l.endFrame}] "${l.text}"`);
}
console.log('HUSS! frames:', hussFrames, '| Wink frame:', winkFrame, '| Fade frame:', fadeStartFrame);
console.log('Dreamcore BGM ready ->', bgmDreamcoreOut);
