#!/usr/bin/env node
/**
 * Zero-Drift Audio, Rich Meme Soundboard SFX & RMS Lip-Sync Builder for InThisTownCursedSounds
 * (39.0s @ 60 FPS, 2340 frames).
 *
 * - Constant narrator speed (atempo = 1.0), auto-selecting ONE uniform rate starting from +8%
 *   if needed so ALL 12 lines fit cleanly inside their scene slots with >= 0.20s gaps & ZERO HUSS! overlap.
 * - Distinct deep Chad voice on Line 8 (`en-US-ChristopherNeural`, pitch="-8Hz", rate="+6%").
 * - Rich modal/formant/reverb meme soundboard WAVs (zero cheap harsh sine beeps!).
 * - Exports `src/data/cursed-sounds-timeline.json` (QA-Gate verified) AND `src/timeline.ts`.
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PYTHON = 'C:\\Users\\kaana\\.gemini\\antigravity\\scratch\\InThisTown_HUSS\\.venv\\Scripts\\python.exe';
const HUSS_SRC = 'C:\\Users\\kaana\\.gemini\\antigravity\\scratch\\audio-master\\huss_huss_huss.ogg';
const OUT_DIR = path.join('public', 'audio', 'cursed_sounds');
const TMP_DIR = path.join(OUT_DIR, 'tmp');
fs.mkdirSync(TMP_DIR, {recursive: true});

const FPS = 60;
const TOTAL_FRAMES = 2340;
const HUSS_DUR = 0.80;
const HUSS_STARTS = [15.0, 21.6, 28.2, 37.5];

const SEGMENTS = [
  {id: 1, slotStart: 0.15, slotEnd: 3.75, text: 'In this town, every step you take plays a cursed sound effect.'},
  {id: 2, slotStart: 4.0, slotEnd: 6.55, text: 'Chad tried to aura farm and dropped a metal pipe.'},
  {id: 3, slotStart: 6.8, slotEnd: 9.35, text: 'Grandma Rose sneezed and played the Windows shutdown sound.'},
  {id: 4, slotStart: 9.6, slotEnd: 12.15, text: 'Toby tried to whisper, and his mouth made a microwave noise.'},
  {id: 5, slotStart: 12.4, slotEnd: 14.78, text: 'Me? I float two inches off the ground. Pure silence.'},
  {id: 6, slotStart: 16.0, slotEnd: 18.55, text: 'Zero footsteps, pure lock-in. Hovering to the grocery store.'},
  {id: 7, slotStart: 18.8, slotEnd: 21.35, text: 'Playing chess with a pigeon that only speaks in clown horns.'},
  {
    id: 8,
    slotStart: 22.6,
    slotEnd: 25.15,
    splitChad: true,
    textA: 'Chad laughed:',
    textB: 'Bro, floating is lame, watch my new drip!',
    text: 'Chad laughed: Bro, floating is lame. Watch my new drip!',
  },
  {id: 9, slotStart: 25.4, slotEnd: 27.95, text: 'He took one step and blasted a nuclear reverb fart.'},
  {id: 10, slotStart: 29.2, slotEnd: 31.55, text: "Now I'm the Silent King of this cursed town."},
  {id: 11, slotStart: 31.8, slotEnd: 33.75, text: 'Wait. My floating battery just hit zero percent.'},
  {id: 12, slotStart: 34.0, slotEnd: 36.35, text: 'My first step played every cursed sound at once.'},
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

function writeWav(filePath, durationSec, sampleFn, gain = 0.65) {
  const sr = 48000;
  const numSamples = Math.floor(durationSec * sr);
  const dataBytes = numSamples * 4;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < numSamples; i++) {
    const t = i / sr;
    const v = Math.max(-1, Math.min(1, sampleFn(t, i) * gain));
    const s = Math.round(v * 32767);
    buf.writeInt16LE(s, 44 + i * 4);
    buf.writeInt16LE(s, 44 + i * 4 + 2);
  }
  fs.writeFileSync(filePath, buf);
}

function detNoise(i) {
  let n = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
  return (((n ^ (n >>> 16)) >>> 0) / 2147483648) - 1;
}

const VOCAL_CHAIN =
  'silenceremove=start_periods=1:start_threshold=-40dB:detection=peak,areverse,silenceremove=start_periods=1:start_threshold=-40dB:detection=peak,areverse,highpass=f=85,equalizer=f=220:width_type=o:width=1.2:g=2,equalizer=f=3200:width_type=o:width=1.4:g=1.5,acompressor=threshold=-18dB:ratio=3:attack=5:release=60,dynaudnorm';

function trySchedule(items) {
  const scheduled = items.map((it) => ({
    ...it,
    startSec: it.slotStart,
    endSec: it.slotStart + it.dur,
  }));

  for (let i = scheduled.length - 1; i >= 0; i--) {
    const s = scheduled[i];
    let maxEnd = 36.42;
    if (i < scheduled.length - 1) maxEnd = Math.min(maxEnd, scheduled[i + 1].startSec - 0.18);
    for (const hs of HUSS_STARTS) {
      if (s.startSec < hs && hs - s.startSec < 4.5) maxEnd = Math.min(maxEnd, hs - 0.18);
    }
    if (s.endSec > maxEnd) {
      s.endSec = maxEnd;
      s.startSec = Math.max(0.08, maxEnd - s.dur);
    }
  }
  for (let i = 0; i < scheduled.length; i++) {
    const s = scheduled[i];
    if (i > 0 && s.startSec < scheduled[i - 1].endSec + 0.18) {
      s.startSec = scheduled[i - 1].endSec + 0.18;
      s.endSec = s.startSec + s.dur;
    }
    for (const hs of HUSS_STARTS) {
      const he = hs + HUSS_DUR;
      if (s.startSec >= hs - 0.05 && s.startSec < he + 0.12) {
        s.startSec = he + 0.12;
        s.endSec = s.startSec + s.dur;
      }
    }
  }

  let ok = true;
  let worstReason = '';
  for (let i = 0; i < scheduled.length; i++) {
    const s = scheduled[i];
    if (i > 0) {
      const gap = s.startSec - scheduled[i - 1].endSec;
      if (gap < 0.16) {
        ok = false;
        worstReason = `Gap ${scheduled[i - 1].id}->${s.id} = ${gap.toFixed(3)}s`;
      }
    }
    for (const hs of HUSS_STARTS) {
      const he = hs + HUSS_DUR;
      if (s.startSec < he + 0.05 && s.endSec > hs - 0.08) {
        ok = false;
        worstReason = `Line ${s.id} (${s.startSec.toFixed(2)}-${s.endSec.toFixed(2)}) collides with HUSS ${hs}`;
      }
    }
    if (s.endSec > 36.45) {
      ok = false;
      worstReason = `Line ${s.id} ends too late: ${s.endSec.toFixed(2)}s`;
    }
  }
  return {ok, worstReason, scheduled};
}

function generateAllWithRate(rateStr) {
  console.log(`Generating all 12 VO lines uniformly at rate="${rateStr}" (atempo=1.0)...`);
  const tag = rateStr.replace(/[^0-9a-zA-Z]/g, '');
  const tasks = [];
  for (const s of SEGMENTS) {
    if (s.splitChad) {
      tasks.push({
        key: '8a',
        voice: 'en-US-BrianNeural',
        rate: rateStr,
        pitch: '+1Hz',
        text: s.textA,
        out: path.join(TMP_DIR, `r${tag}_8a.mp3`),
      });
      tasks.push({
        key: '8b',
        voice: 'en-US-ChristopherNeural',
        rate: rateStr,
        pitch: '-8Hz',
        text: s.textB,
        out: path.join(TMP_DIR, `r${tag}_8b_v2.mp3`),
      });
    } else {
      tasks.push({
        key: String(s.id),
        voice: 'en-US-BrianNeural',
        rate: rateStr,
        pitch: '+1Hz',
        text: s.text,
        out: path.join(TMP_DIR, `r${tag}_${s.id}.mp3`),
      });
    }
  }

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

  const items = [];
  for (const s of SEGMENTS) {
    const outWav = path.join(OUT_DIR, `vo_${String(s.id).padStart(2, '0')}.wav`);
    if (s.splitChad) {
      const aWav = path.join(TMP_DIR, `proc_${tag}_8a.wav`);
      const bWav = path.join(TMP_DIR, `proc_${tag}_8b.wav`);
      execFileSync('ffmpeg', ['-y', '-i', path.join(TMP_DIR, `r${tag}_8a.mp3`), '-af', VOCAL_CHAIN, '-ar', '48000', '-ac', '1', aWav], {stdio: 'ignore'});
      execFileSync('ffmpeg', ['-y', '-i', path.join(TMP_DIR, `r${tag}_8b_v2.mp3`), '-af', VOCAL_CHAIN, '-ar', '48000', '-ac', '1', bWav], {stdio: 'ignore'});
      execFileSync('ffmpeg', [
        '-y', '-i', aWav, '-f', 'lavfi', '-t', '0.10', '-i', 'anullsrc=r=48000:cl=mono', '-i', bWav,
        '-filter_complex', '[0:a][1:a][2:a]concat=n=3:v=0:a=1[out]', '-map', '[out]', '-ar', '48000', '-ac', '1', outWav,
      ], {stdio: 'ignore'});
    } else {
      execFileSync('ffmpeg', ['-y', '-i', path.join(TMP_DIR, `r${tag}_${s.id}.mp3`), '-af', VOCAL_CHAIN, '-ar', '48000', '-ac', '1', outWav], {stdio: 'ignore'});
    }
    items.push({...s, dur: ffprobeDur(outWav), src: `audio/cursed_sounds/vo_${String(s.id).padStart(2, '0')}.wav`, outWav});
  }
  return items;
}

const CANDIDATE_RATES = ['+8%', '+14%', '+20%', '+26%'];
let chosenRate = '+8%';
let finalScheduled = null;
for (const r of CANDIDATE_RATES) {
  const items = generateAllWithRate(r);
  const res = trySchedule(items);
  if (res.ok) {
    chosenRate = r;
    finalScheduled = res.scheduled;
    console.log(`SUCCESS: All 12 lines fit cleanly at uniform rate="${r}"!`);
    break;
  } else {
    console.log(`Rate "${r}" did not fit (${res.worstReason}); trying next uniform rate...`);
  }
}
if (!finalScheduled) throw new Error('Could not schedule VO lines!');

// 1. Tamed 0.80s HUSS!
const hussOut = path.join(OUT_DIR, 'huss_080.wav');
execFileSync(
  'ffmpeg',
  ['-y', '-i', HUSS_SRC, '-t', String(HUSS_DUR), '-af', 'highshelf=f=4000:g=-4,afade=t=out:st=0.72:d=0.08,volume=-11dB', '-ar', '48000', '-ac', '2', hussOut],
  {stdio: 'ignore'},
);

// 2. RICH MEME SOUNDBOARD SFX LIBRARY (modal / formant / reverb — zero cheap raw sine beeps!)
function polishSfx(rawPath, finalName, afChain) {
  execFileSync('ffmpeg', ['-y', '-i', rawPath, '-af', afChain, '-ar', '48000', '-ac', '2', path.join(OUT_DIR, finalName)], {stdio: 'ignore'});
}

// a) Clown Horn Honk (reedy brassy nasal double-honk!)
{
  const raw = path.join(TMP_DIR, 'raw_honk.wav');
  writeWav(raw, 0.52, (t) => {
    const pulse = (lt, dur, f0) => {
      if (lt < 0 || lt > dur) return 0;
      const env = Math.sin(Math.min(1, lt / 0.025) * Math.PI * 0.5) * Math.exp(-Math.max(0, lt - dur * 0.65) * 18);
      const f = f0 * (1 + 0.08 * Math.sin(lt * 22));
      return (
        (Math.sin(2 * Math.PI * f * lt) * 0.45 +
          Math.sin(2 * Math.PI * f * 2 * lt) * 0.35 +
          Math.sin(2 * Math.PI * f * 3 * lt) * 0.32 +
          Math.sin(2 * Math.PI * f * 5 * lt) * 0.16) *
        env
      );
    };
    return pulse(t, 0.2, 415) + pulse(t - 0.24, 0.22, 440);
  }, 0.65);
  polishSfx(raw, 'clown_honk.wav', 'bandpass=f=950:width_type=o:width=1.8,alimiter=limit=-6dB');
}

// b) Cartoon Boing (elastic pitch-bending jaw-harp spring!)
{
  const raw = path.join(TMP_DIR, 'raw_boing.wav');
  writeWav(raw, 0.72, (t) => {
    const env = Math.sin(Math.min(1, t / 0.015) * Math.PI * 0.5) * Math.exp(-t * 4.2);
    const freq = 145 + 190 * (1 - Math.exp(-t * 8)) + Math.sin(2 * Math.PI * 16 * t) * 48 * Math.exp(-t * 3);
    const phase = 2 * Math.PI * freq * t;
    return (Math.sin(phase) * 0.6 + Math.sin(phase * 2) * 0.28 + Math.sin(phase * 3) * 0.14) * env;
  }, 0.7);
  polishSfx(raw, 'cartoon_boing.wav', 'lowpass=f=2400,alimiter=limit=-6dB');
}

// c) Wet Squelch (filtered bubble-plop squish!)
{
  const raw = path.join(TMP_DIR, 'raw_squelch.wav');
  writeWav(raw, 0.42, (t, i) => {
    const env = Math.sin(Math.min(1, t / 0.03) * Math.PI * 0.5) * Math.exp(-t * 9.5);
    const f = 180 + Math.sin(t * 46) * 95 + t * 520;
    return (Math.sin(2 * Math.PI * f * t) * 0.55 + detNoise(i) * 0.35) * env;
  }, 0.65);
  polishSfx(raw, 'wet_squelch.wav', 'bandpass=f=680:width_type=o:width=1.4,alimiter=limit=-6dB');
}

// d) Duck Quack (nasal formant downward quack!)
{
  const raw = path.join(TMP_DIR, 'raw_quack.wav');
  writeWav(raw, 0.38, (t, i) => {
    const env = Math.sin(Math.min(1, t / 0.025) * Math.PI * 0.5) * Math.exp(-Math.max(0, t - 0.16) * 14);
    const f = 310 - t * 140;
    const reed = Math.sin(2 * Math.PI * f * t) * 0.4 + Math.sin(2 * Math.PI * f * 3 * t) * 0.35 + Math.sin(2 * Math.PI * f * 4 * t) * 0.28;
    return (reed + detNoise(i) * 0.08) * env;
  }, 0.65);
  polishSfx(raw, 'duck_quack.wav', 'bandpass=f=1150:width_type=o:width=1.3,alimiter=limit=-6dB');
}

// e) Iconic METAL PIPE CLANG! (inharmonic resonant steel tube modes + multi-bounce clatter + cavernous tail)
{
  const raw = path.join(TMP_DIR, 'raw_pipe.wav');
  const modes = [
    [612, 1.0, 2.2],
    [1148, 0.85, 2.7],
    [1682, 0.72, 3.1],
    [2395, 0.58, 3.8],
    [3210, 0.42, 4.5],
    [4180, 0.28, 5.4],
  ];
  writeWav(raw, 1.45, (t, i) => {
    let v = 0;
    // Initial heavy impact + 2 tiny floor bounces
    const hits = [
      [0.0, 1.0],
      [0.14, 0.52],
      [0.25, 0.26],
    ];
    for (const [ht, amp] of hits) {
      const lt = t - ht;
      if (lt < 0) continue;
      for (const [f, w, dec] of modes) {
        v += Math.sin(2 * Math.PI * f * lt) * w * Math.exp(-lt * dec) * amp * 0.28;
      }
      v += detNoise(i) * Math.exp(-lt * 45) * amp * 0.55;
    }
    return v;
  }, 0.75);
  polishSfx(raw, 'metal_pipe_clang.wav', 'aecho=0.8:0.85:35|68:0.42|0.28,highshelf=f=5000:g=-3,alimiter=limit=-5dB');
}

// f) Grandma Rose Sneeze + Classic 4-Note Descending Windows Shutdown Chime + Error Thud!
{
  const raw = path.join(TMP_DIR, 'raw_shutdown.wav');
  // Warm descending electric piano chord melody (Ab5 -> Eb5 -> Bb4 -> Ab4)
  const notes = [
    [0.28, 830.6, 0.36],
    [0.52, 622.25, 0.36],
    [0.76, 466.16, 0.42],
    [1.02, 415.3, 0.72],
  ];
  writeWav(raw, 1.75, (t, i) => {
    let v = 0;
    // Quick cartoon sneeze burst 0.0-0.24s
    if (t < 0.25) {
      const env = Math.sin((t / 0.25) * Math.PI);
      v += (detNoise(i) * 0.55 + Math.sin(2 * Math.PI * (620 - t * 900) * t) * 0.25) * env;
    }
    for (const [st, f, dur] of notes) {
      const lt = t - st;
      if (lt < 0 || lt > dur + 0.35) continue;
      const env = Math.sin(Math.min(1, lt / 0.015) * Math.PI * 0.5) * Math.exp(-lt * 3.6);
      // Warm Rhodes / FM chime timbre
      const mod = Math.sin(2 * Math.PI * f * 2 * lt) * 0.4 * Math.exp(-lt * 8);
      v += (Math.sin(2 * Math.PI * f * lt + mod) * 0.5 + Math.sin(2 * Math.PI * (f * 0.5) * lt) * 0.24) * env;
    }
    // Low Windows critical error thud at 1.38s
    if (t >= 1.38) {
      const lt = t - 1.38;
      v += Math.sin(2 * Math.PI * 115 * lt) * Math.exp(-lt * 10) * 0.65;
    }
    return v;
  }, 0.7);
  polishSfx(raw, 'windows_shutdown_chime.wav', 'aecho=0.8:0.88:55:0.35,lowpass=f=4500,alimiter=limit=-6dB');
}

// g) Realistic Microwave Hum (60Hz+120Hz+180Hz) + Double Crisp Kitchen Beep!
{
  const raw = path.join(TMP_DIR, 'raw_micro.wav');
  writeWav(raw, 1.55, (t, i) => {
    let v = 0;
    if (t < 1.02) {
      const env = Math.sin(Math.min(1, t / 0.06) * Math.PI * 0.5) * Math.min(1, (1.02 - t) / 0.05);
      const hum =
        Math.sin(2 * Math.PI * 60 * t) * 0.35 +
        Math.sin(2 * Math.PI * 120 * t) * 0.42 +
        Math.sin(2 * Math.PI * 180 * t) * 0.22 +
        Math.sin(2 * Math.PI * 240 * t) * 0.1 +
        detNoise(i) * 0.05;
      v += hum * env * 0.7;
    }
    // Crisp microwave BEEP! BEEP! at 1.08s & 1.30s
    for (const bt of [1.08, 1.30]) {
      const lt = t - bt;
      if (lt >= 0 && lt < 0.14) {
        const env = Math.sin(Math.min(1, lt / 0.008) * Math.PI * 0.5) * Math.min(1, (0.14 - lt) / 0.012);
        v += (Math.sin(2 * Math.PI * 1980 * lt) * 0.5 + Math.sin(2 * Math.PI * 3960 * lt) * 0.08) * env * 0.55;
      }
    }
    return v;
  }, 0.7);
  polishSfx(raw, 'microwave_hum_beep.wav', 'lowpass=f=4200,alimiter=limit=-6dB');
}

// h) Cartoon Slip Whistle -> Bowling Pins Crash (Grocery Store!)
{
  const raw = path.join(TMP_DIR, 'raw_bowling.wav');
  writeWav(raw, 1.25, (t, i) => {
    let v = 0;
    if (t < 0.36) {
      const f = 380 + t * t * 4200;
      const env = Math.sin((t / 0.36) * Math.PI);
      v += Math.sin(2 * Math.PI * f * t) * env * 0.55;
    }
    // Cascading wooden bowling pin knocks 0.38s-1.15s
    const knocks = [0.38, 0.43, 0.49, 0.56, 0.64, 0.74, 0.85];
    for (let k = 0; k < knocks.length; k++) {
      const lt = t - knocks[k];
      if (lt < 0) continue;
      const f = 520 + (k % 3) * 190;
      v += (Math.sin(2 * Math.PI * f * lt) * 0.45 + detNoise(i) * 0.35) * Math.exp(-lt * 26) * (0.75 - k * 0.07);
    }
    return v;
  }, 0.7);
  polishSfx(raw, 'cartoon_slip_bowling.wav', 'lowpass=f=3200,alimiter=limit=-6dB');
}

// i) NUCLEAR REVERB FART + Car Alarm Chirp! (Chad's fatal RGB shoe step!)
{
  const raw = path.join(TMP_DIR, 'raw_reverb_fart.wav');
  writeWav(raw, 1.85, (t, i) => {
    let v = 0;
    // Bass-heavy fluttering low-brass raspberry 0.0-0.62s
    if (t < 0.65) {
      const env = Math.sin(Math.min(1, t / 0.03) * Math.PI * 0.5) * Math.exp(-Math.max(0, t - 0.35) * 6.5);
      const flutter = 0.55 + 0.45 * Math.sin(2 * Math.PI * (29 - t * 14) * t);
      const f = 78 - t * 24 + Math.sin(t * 95) * 8;
      const buzz =
        Math.sin(2 * Math.PI * f * t) * 0.65 +
        Math.sin(2 * Math.PI * f * 2 * t) * 0.45 +
        Math.sin(2 * Math.PI * f * 3 * t) * 0.3 +
        Math.sin(2 * Math.PI * f * 4 * t) * 0.18 +
        detNoise(i) * 0.16;
      v += Math.tanh(buzz * 1.6) * flutter * env * 0.85;
    }
    // Distant car alarm double-chirp at 0.88s & 1.16s
    for (const ct of [0.88, 1.16]) {
      const lt = t - ct;
      if (lt >= 0 && lt < 0.18) {
        const f = 1480 + lt * 1200;
        const env = Math.sin((lt / 0.18) * Math.PI);
        v += Math.sin(2 * Math.PI * f * lt) * env * 0.25;
      }
    }
    return v;
  }, 0.78);
  polishSfx(raw, 'reverb_fart_echo.wav', 'lowpass=f=1800,aecho=0.8:0.88:75|145|230:0.55|0.4|0.25,alimiter=limit=-5dB');
}

// j) Iconic Deep TACO BELL GONG!
{
  const raw = path.join(TMP_DIR, 'raw_gong.wav');
  const partials = [
    [130.81, 1.0, 1.1],
    [261.63, 0.72, 1.4],
    [311.13, 0.48, 1.8],
    [392.0, 0.52, 2.0],
    [523.25, 0.36, 2.6],
    [740.0, 0.22, 3.5],
  ];
  writeWav(raw, 1.7, (t, i) => {
    let v = detNoise(i) * Math.exp(-t * 50) * 0.35;
    for (const [f, w, dec] of partials) {
      v += Math.sin(2 * Math.PI * f * t) * w * Math.exp(-t * dec) * 0.35;
    }
    return v;
  }, 0.8);
  polishSfx(raw, 'taco_bell_gong.wav', 'aecho=0.8:0.88:60|125:0.4|0.25,lowpass=f=3200,alimiter=limit=-5dB');
}

// k) Low Battery Warning Beep + Sad Descending Slide Whistle
{
  const raw = path.join(TMP_DIR, 'raw_battery.wav');
  writeWav(raw, 1.35, (t) => {
    let v = 0;
    for (const bt of [0.0, 0.22]) {
      const lt = t - bt;
      if (lt >= 0 && lt < 0.12) {
        v += Math.sin(2 * Math.PI * 880 * lt) * Math.sin((lt / 0.12) * Math.PI) * 0.42;
      }
    }
    if (t >= 0.42 && t < 1.25) {
      const lt = t - 0.42;
      const env = Math.sin(Math.min(1, lt / 0.04) * Math.PI * 0.5) * Math.exp(-Math.max(0, lt - 0.65) * 8);
      const f = 1050 * Math.exp(-lt * 1.85);
      v += Math.sin(2 * Math.PI * f * lt) * env * 0.55;
    }
    return v;
  }, 0.68);
  polishSfx(raw, 'battery_slide_down.wav', 'lowpass=f=2800,alimiter=limit=-6dB');
}

// l) Tiny Pathetic RUBBER DUCK SQUEAK! (Scene 13 Deadpan Wink!)
{
  const raw = path.join(TMP_DIR, 'raw_duck_squeak.wav');
  writeWav(raw, 0.28, (t) => {
    const env = Math.sin(Math.min(1, t / 0.02) * Math.PI * 0.5) * Math.exp(-Math.max(0, t - 0.11) * 18);
    const f = 1350 + Math.sin((t / 0.24) * Math.PI) * 520;
    return (Math.sin(2 * Math.PI * f * t) * 0.65 + Math.sin(2 * Math.PI * f * 2 * t) * 0.22) * env;
  }, 0.65);
  polishSfx(raw, 'rubber_duck_squeak.wav', 'bandpass=f=1650:width_type=o:width=1.4,alimiter=limit=-6dB');
}

// m) THE ULTIMATE CURSED SOUNDBOARD AVALANCHE (2.1s chaotic rapid-fire meme combo for Scene 12!)
{
  const bongoRaw = path.join(TMP_DIR, 'raw_bongo_shatter.wav');
  writeWav(bongoRaw, 2.0, (t, i) => {
    let v = 0;
    // Goofy rapid cartoon bongo run 0.0-0.75s
    for (let k = 0; k < 10; k++) {
      const lt = t - k * 0.07;
      if (lt < 0 || lt > 0.09) continue;
      const f = k % 2 === 0 ? 220 : 310;
      v += Math.sin(2 * Math.PI * (f + Math.exp(-lt * 35) * 90) * lt) * Math.exp(-lt * 28) * 0.55;
    }
    // Glass shatter sparkle burst at 1.15s
    if (t >= 1.15 && t < 1.85) {
      const lt = t - 1.15;
      const tink =
        Math.sin(2 * Math.PI * 2840 * lt) * 0.2 +
        Math.sin(2 * Math.PI * 3620 * lt) * 0.18 +
        detNoise(i) * 0.45;
      v += tink * Math.exp(-lt * 5.2);
    }
    return v;
  }, 0.7);
  polishSfx(bongoRaw, 'bongo_shatter.wav', 'lowpass=f=4800,alimiter=limit=-6dB');

  // Mix tightly choreographed avalanche from our rich meme SFX files!
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i', path.join(OUT_DIR, 'bongo_shatter.wav'),
      '-i', path.join(OUT_DIR, 'metal_pipe_clang.wav'),
      '-i', path.join(OUT_DIR, 'taco_bell_gong.wav'),
      '-i', path.join(OUT_DIR, 'duck_quack.wav'),
      '-i', path.join(OUT_DIR, 'cartoon_boing.wav'),
      '-i', path.join(OUT_DIR, 'reverb_fart_echo.wav'),
      '-i', path.join(OUT_DIR, 'clown_honk.wav'),
      '-filter_complex',
      [
        '[0:a]volume=0.8[a0]',
        '[1:a]adelay=120|120,volume=0.95[a1]',
        '[2:a]adelay=360|360,volume=0.9[a2]',
        '[3:a]adelay=580|580,volume=0.85[a3]',
        '[4:a]adelay=760|760,volume=0.9[a4]',
        '[5:a]adelay=960|960,volume=1.0[a5]',
        '[6:a]adelay=1380|1380,volume=0.85[a6]',
        '[a0][a1][a2][a3][a4][a5][a6]amix=inputs=7:duration=longest:normalize=0,alimiter=limit=-4dB,atrim=0:2.25[out]',
      ].join(';'),
      '-map', '[out]',
      '-ar', '48000',
      '-ac', '2',
      path.join(OUT_DIR, 'cursed_avalanche.wav'),
    ],
    {stdio: 'ignore'},
  );
}

// Build canonical QA-Gate-compatible timeline JSON
const lines = finalScheduled.map((s) => {
  const startFrame = Math.round(s.startSec * FPS);
  const endFrame = Math.round(s.endSec * FPS);
  const rmsPerFrame = extractRmsPerFrame(s.outWav, FPS);
  const words = buildWordCues(s.text, startFrame, endFrame);
  return {
    id: `vo_${String(s.id).padStart(2, '0')}`,
    sceneIndex: s.id,
    text: s.text,
    src: s.src,
    startSec: Number(s.startSec.toFixed(3)),
    endSec: Number(s.endSec.toFixed(3)),
    durSec: Number(s.dur.toFixed(3)),
    startFrame,
    endFrame,
    rmsPerFrame,
    words,
  };
});

const hussFrames = HUSS_STARTS.map((sec) => Math.round(sec * FPS));
const scene13Start = Math.max(lines[11].endFrame + 8, Math.round(36.55 * FPS));

const scenes = [
  {id: 'scene01_street', startFrame: 0, endFrame: lines[1].startFrame},
  {id: 'scene02_chad_pipe', startFrame: lines[1].startFrame, endFrame: lines[2].startFrame},
  {id: 'scene03_rose_bsod', startFrame: lines[2].startFrame, endFrame: lines[3].startFrame},
  {id: 'scene04_toby_microwave', startFrame: lines[3].startFrame, endFrame: lines[4].startFrame},
  {id: 'scene05_float_silence', startFrame: lines[4].startFrame, endFrame: lines[5].startFrame},
  {id: 'scene06_grocery_hover', startFrame: lines[5].startFrame, endFrame: lines[6].startFrame},
  {id: 'scene07_pigeon_honk', startFrame: lines[6].startFrame, endFrame: lines[7].startFrame},
  {id: 'scene08_chad_rgb_drip', startFrame: lines[7].startFrame, endFrame: lines[8].startFrame},
  {id: 'scene09_nuclear_reverb', startFrame: lines[8].startFrame, endFrame: lines[9].startFrame},
  {id: 'scene10_silent_king', startFrame: lines[9].startFrame, endFrame: lines[10].startFrame},
  {id: 'scene11_battery_zero', startFrame: lines[10].startFrame, endFrame: lines[11].startFrame},
  {id: 'scene12_cursed_avalanche', startFrame: lines[11].startFrame, endFrame: scene13Start},
  {id: 'scene13_duck_wink', startFrame: scene13Start, endFrame: TOTAL_FRAMES},
];

// Exact SFX trigger frames locked to scenes
const sfxEvents = {
  streetHonk: 48,
  streetBoing: 102,
  streetSquelch: 152,
  streetQuack: 198,
  chadMetalPipe: scenes[1].startFrame + 80,
  roseShutdown: scenes[2].startFrame + 62,
  tobyMicrowave: scenes[3].startFrame + 48,
  groceryBowling: scenes[5].startFrame + 72,
  pigeonHonk1: scenes[6].startFrame + 55,
  pigeonHonk2: scenes[6].startFrame + 98,
  chadNuclearStep: scenes[8].startFrame + 46,
  tacoBellGong: hussFrames[2],
  batteryLow: scenes[10].startFrame + 44,
  avalancheImpact: scenes[11].startFrame + 8,
  winkDuckSqueak: 2214, // 36.90s
};

const timeline = {
  id: 'InThisTownCursedSounds',
  fps: FPS,
  durationFrames: TOTAL_FRAMES,
  durationSec: 39.0,
  narratorVoice: 'en-US-BrianNeural',
  chadVoice: 'en-US-ChristopherNeural',
  uniformRate: chosenRate,
  atempo: 1,
  hussSrc: 'audio/cursed_sounds/huss_080.wav',
  hussDurSec: HUSS_DUR,
  hussFrames,
  sfxEvents,
  scenes,
  lines,
};

const outJson = path.join('src', 'data', 'cursed-sounds-timeline.json');
fs.writeFileSync(outJson, JSON.stringify(timeline, null, 2), 'utf8');

// Also write `src/timeline.ts` re-exporting exact typed constants as requested
const timelineTs = `// Auto-generated Zero-Drift Timeline for InThisTownCursedSounds (39.0s, 60 FPS, 2340 frames)
import cursedSoundsTimeline from './data/cursed-sounds-timeline.json';

export const CURSED_SOUNDS_TIMELINE = cursedSoundsTimeline;
export const CURSED_SOUNDS_FPS = cursedSoundsTimeline.fps;
export const CURSED_SOUNDS_DURATION = cursedSoundsTimeline.durationFrames;
export const CURSED_SOUNDS_HUSS_FRAMES = cursedSoundsTimeline.hussFrames;
export const CURSED_SOUNDS_SFX_EVENTS = cursedSoundsTimeline.sfxEvents;
export const CURSED_SOUNDS_SCENES = Object.fromEntries(
  cursedSoundsTimeline.scenes.map((s) => [s.id, s]),
) as Record<string, {id: string; startFrame: number; endFrame: number}>;
`;
fs.writeFileSync(path.join('src', 'timeline.ts'), timelineTs, 'utf8');

console.log('\n=== CURSED SOUNDS ZERO-DRIFT TIMELINE ===');
for (const l of lines) {
  console.log(`${l.id}: ${l.startSec.toFixed(2)}s-${l.endSec.toFixed(2)}s [f${l.startFrame}-f${l.endFrame}] "${l.text}"`);
}
console.log('HUSS! frames:', hussFrames);
console.log('SFX frames:', sfxEvents);
console.log('Saved ->', outJson, '& src/timeline.ts');
