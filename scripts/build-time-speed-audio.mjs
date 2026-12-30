#!/usr/bin/env node
/**
 * Generates all audio assets & zero-drift 60 FPS timeline for `InThisTownTimeSpeed` (39.0s / 2340 frames):
 * - 11 constant-speed edge-tts lines (rate="+8%", pitch="+1Hz", atempo=1.0, broadcast EQ)
 * - 4 escalating instrumental BGM tracks (1.00x, 1.15x, 1.38x, 1.65x) from bgm_pizzicato.wav
 * - 3 balanced HUSS! variants (normal, megaphone reverb, parrot squawk) trimmed to 0.80s, -11 dB peak
 * - Clean warm comedy SFX (-8 dB peak, zero harsh square/dial-up noise)
 * - Exact 60 FPS RMS envelopes & karaoke word timings -> src/data/time-speed-timeline.json
 */

import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const FPS = 60;
const TOTAL_FRAMES = 2340; // 39.0s
const OUT_DIR = path.resolve('public/audio/time_speed');
const TMP_DIR = path.join(OUT_DIR, '_tmp');
const TIMELINE_OUT = path.resolve('src/data/time-speed-timeline.json');
const EDGE_TTS = fs.existsSync(
  'C:\\Users\\kaana\\.gemini\\antigravity\\scratch\\InThisTown_HUSS\\.venv\\Scripts\\edge-tts.exe',
)
  ? 'C:\\Users\\kaana\\.gemini\\antigravity\\scratch\\InThisTown_HUSS\\.venv\\Scripts\\edge-tts.exe'
  : 'edge-tts';

const BASE_BGM = path.resolve('public/audio/height_bank/bgm_pizzicato.wav');
const BASE_HUSS = path.resolve('public/audio/height_bank/huss_085.wav');

const SCRIPT_LINES = [
  {id: 1, key: 'intro', text: 'In this town, time speeds up every time someone says HUSS.'},
  {id: 2, key: 'chad_toe', text: 'So nobody talks. Except Chad, who stubbed his toe.', hussAfter: 1},
  {id: 3, key: 'speed_2x', text: 'Great. Now a whole day lasts three minutes.'},
  {id: 4, key: 'toby_sneeze', text: 'Then Toby sneezed and accidentally yelled it at a pigeon.', hussAfter: 2},
  {id: 5, key: 'toby_old', text: 'Toby turned ninety years old before his coffee got cold.'},
  {id: 6, key: 'hero_tape', text: 'Me? I taped my mouth shut and locked in.'},
  {id: 7, key: 'mayor_mega', text: 'Then Mayor Barnaby got on the town megaphone.', hussAfter: 3},
  {id: 8, key: 'future_1000x', text: 'Buildings evolved into flying spaceships in two seconds.'},
  {id: 9, key: 'parrot', text: 'Everyone forgot how to speak, except a parrot.', hussAfter: 4},
  {id: 10, key: 'sun_reboot', text: 'The sun exploded. The universe rebooted. Twice.'},
  {id: 11, key: 'lego_step', text: 'Finally, normal speed. Wait... I stepped on a Lego.'},
];

function probeDuration(filePath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
    {encoding: 'utf8'},
  ).trim();
  return parseFloat(out) || 0;
}

function extractRmsPerFrame(filePath, fps = 60) {
  const sr = 16000;
  const raw = execFileSync('ffmpeg', [
    '-v', 'error', '-i', filePath, '-ac', '1', '-ar', String(sr), '-f', 's16le', 'pipe:1',
  ]);
  const samples = new Int16Array(raw.buffer, raw.byteOffset, Math.floor(raw.byteLength / 2));
  const spf = Math.max(1, Math.floor(sr / fps));
  const nFrames = Math.ceil(samples.length / spf);
  const rms = [];
  let maxV = 1e-6;
  for (let f = 0; f < nFrames; f++) {
    const s0 = f * spf;
    const s1 = Math.min(samples.length, s0 + spf);
    let sq = 0;
    for (let i = s0; i < s1; i++) {
      const v = samples[i] / 32768;
      sq += v * v;
    }
    const val = Math.sqrt(sq / Math.max(1, s1 - s0));
    rms.push(val);
    if (val > maxV) maxV = val;
  }
  return rms.map((v) => Number(Math.min(1, v / maxV).toFixed(3)));
}

function buildWordTimings(text, startFrame, endFrame) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const totalChars = words.reduce((a, w) => a + Math.max(2, w.length), 0);
  const span = Math.max(1, endFrame - startFrame);
  let cursor = startFrame;
  return words.map((word, idx) => {
    const dur =
      idx === words.length - 1
        ? endFrame - cursor
        : Math.max(2, Math.round((span * Math.max(2, word.length)) / totalChars));
    const res = {text: word, startFrame: cursor, endFrame: Math.min(endFrame, cursor + dur)};
    cursor += dur;
    return res;
  });
}

function synthTtsLine(text, rawMp3, voice, rate, pitch) {
  if (fs.existsSync(rawMp3) && fs.statSync(rawMp3).size > 1024) return;
  let ok = false;
  for (let attempt = 1; attempt <= 5 && !ok; attempt++) {
    try {
      execFileSync(
        EDGE_TTS,
        [`--voice=${voice}`, `--rate=${rate}`, `--pitch=${pitch}`, '--text', text, '--write-media', rawMp3],
        {stdio: 'pipe', timeout: 22000},
      );
      if (fs.existsSync(rawMp3) && fs.statSync(rawMp3).size > 1024) ok = true;
    } catch {
      console.warn(`Retry ${attempt}/5 for: ${text.slice(0, 32)}...`);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1000 * attempt);
    }
  }
  if (!ok) throw new Error(`edge-tts failed for: ${text}`);
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 350);
}

function runFfmpeg(args) {
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...args], {stdio: 'pipe'});
}

function generateSfxAndBgm() {
  // 1. Escalating BGM tracks (1.00x, 1.15x, 1.38x, 1.65x) from smooth instrumental pizzicato
  const speeds = [
    ['bgm_1x.wav', '1.0'],
    ['bgm_2x.wav', '1.15'],
    ['bgm_10x.wav', '1.38'],
    ['bgm_1000x.wav', '1.65'],
  ];
  for (const [name, tempo] of speeds) {
    const dst = path.join(OUT_DIR, name);
    runFfmpeg([
      '-i', BASE_BGM,
      '-af', `atempo=${tempo},lowpass=f=6500,volume=-2dB`,
      '-ar', '44100', '-ac', '2', dst,
    ]);
  }

  // 2. Three HUSS! variants trimmed cleanly to 0.80s, -4 dB high-shelf > 4kHz, normalized to -11 dB peak
  runFfmpeg([
    '-i', BASE_HUSS,
    '-t', '0.80',
    '-af', 'treble=g=-4:f=4000,afade=t=out:st=0.72:d=0.08,volume=-2dB',
    '-ar', '44100', '-ac', '2', path.join(OUT_DIR, 'huss_080.wav'),
  ]);
  // Megaphone reverb HUSS (#3)
  runFfmpeg([
    '-i', BASE_HUSS,
    '-t', '0.80',
    '-af', 'highpass=f=320,lowpass=f=3200,aecho=0.8:0.7:55|110:0.45|0.25,afade=t=out:st=0.72:d=0.08,volume=-1dB',
    '-ar', '44100', '-ac', '2', path.join(OUT_DIR, 'huss_megaphone.wav'),
  ]);
  // High-pitched parrot HUSS (#4)
  runFfmpeg([
    '-i', BASE_HUSS,
    '-t', '0.80',
    '-af', 'asetrate=44100*1.28,aresample=44100,atempo=0.781,treble=g=-5:f=3800,afade=t=out:st=0.72:d=0.08,volume=-3dB',
    '-ar', '44100', '-ac', '2', path.join(OUT_DIR, 'huss_parrot.wav'),
  ]);

  // 3. Clean, warm, non-harsh comedy SFX (-8 dB peak)
  // Metallic hydrant stub thud
  runFfmpeg([
    '-f', 'lavfi', '-i', 'aevalsrc=0.45*sin(2*PI*115*t)*exp(-14*t)+0.22*sin(2*PI*420*t)*exp(-22*t):d=0.45:s=44100',
    '-af', 'lowpass=f=1800,volume=-5dB', path.join(OUT_DIR, 'sfx_hydrant_thud.wav'),
  ]);
  // Cartoon sneeze (filtered noise burst)
  runFfmpeg([
    '-f', 'lavfi', '-i', 'anoisesrc=color=pink:duration=0.45:sample_rate=44100',
    '-af', 'bandpass=f=1400:width_type=o:width=1.4,afade=t=in:st=0:d=0.04,afade=t=out:st=0.14:d=0.28,volume=-4dB',
    path.join(OUT_DIR, 'sfx_sneeze.wav'),
  ]);
  // Rapid clock ticking (2x / 10x)
  runFfmpeg([
    '-f', 'lavfi', '-i', 'aevalsrc=0.35*sin(2*PI*1600*t)*exp(-45*mod(t\\,0.14)):d=3.6:s=44100',
    '-af', 'bandpass=f=1500:width_type=o:width=1.2,afade=t=out:st=3.2:d=0.4,volume=-10dB',
    path.join(OUT_DIR, 'sfx_clock_fast.wav'),
  ]);
  // Duct-tape rip
  runFfmpeg([
    '-f', 'lavfi', '-i', 'anoisesrc=color=white:duration=0.45:sample_rate=44100',
    '-af', 'bandpass=f=2400:width_type=o:width=1.0,afade=t=in:st=0:d=0.03,afade=t=out:st=0.28:d=0.16,volume=-8dB',
    path.join(OUT_DIR, 'sfx_tape_rip.wav'),
  ]);
  // Megaphone feedback chirp (gentle warm)
  runFfmpeg([
    '-f', 'lavfi', '-i', 'aevalsrc=0.25*sin(2*PI*(1100+400*t)*t)*exp(-4*t):d=0.38:s=44100',
    '-af', 'bandpass=f=1400:width_type=o:width=1.5,volume=-10dB',
    path.join(OUT_DIR, 'sfx_megaphone_chirp.wav'),
  ]);
  // Sci-fi spaceship whoosh
  runFfmpeg([
    '-f', 'lavfi', '-i', 'anoisesrc=color=pink:duration=1.1:sample_rate=44100',
    '-af', 'bandpass=f=520:width_type=o:width=1.2,afade=t=in:st=0:d=0.35,afade=t=out:st=0.55:d=0.55,volume=-5dB',
    path.join(OUT_DIR, 'sfx_spaceship_whoosh.wav'),
  ]);
  // Cosmic sun explosion balloon pop + deep rumble
  runFfmpeg([
    '-f', 'lavfi', '-i', 'aevalsrc=0.55*sin(2*PI*(95*exp(-3*t))*t)*exp(-2.8*t):d=1.2:s=44100',
    '-af', 'lowpass=f=800,volume=-4dB', path.join(OUT_DIR, 'sfx_cosmic_pop.wav'),
  ]);
  // Dinosaur roar (warm low modulated growl)
  runFfmpeg([
    '-f', 'lavfi', '-i', 'aevalsrc=0.4*sin(2*PI*(120-35*t+18*sin(2*PI*24*t))*t)*exp(-1.5*t):d=0.95:s=44100',
    '-af', 'lowpass=f=900,afade=t=in:st=0:d=0.08,afade=t=out:st=0.65:d=0.3,volume=-5dB',
    path.join(OUT_DIR, 'sfx_dino_roar.wav'),
  ]);
  // Sci-fi reboot chime (warm harmonic chord)
  runFfmpeg([
    '-f', 'lavfi', '-i', 'aevalsrc=(0.24*sin(2*PI*523*t)+0.18*sin(2*PI*659*t)+0.16*sin(2*PI*784*t))*exp(-3.2*t):d=0.8:s=44100',
    '-af', 'lowpass=f=3200,volume=-6dB', path.join(OUT_DIR, 'sfx_reboot_chime.wav'),
  ]);
  // Soft bird chirp
  runFfmpeg([
    '-f', 'lavfi', '-i', 'aevalsrc=0.22*sin(2*PI*(1900+550*sin(2*PI*10*t))*t)*exp(-5*t):d=0.45:s=44100',
    '-af', 'lowpass=f=3200,volume=-10dB', path.join(OUT_DIR, 'sfx_bird_chirp.wav'),
  ]);
  // Crisp plastic Lego brick step crunch
  runFfmpeg([
    '-f', 'lavfi', '-i', 'anoisesrc=color=white:duration=0.22:sample_rate=44100',
    '-af', 'bandpass=f=1800:width_type=o:width=1.4,afade=t=out:st=0.05:d=0.16,volume=-5dB',
    path.join(OUT_DIR, 'sfx_lego_crunch.wav'),
  ]);
  // Sharp comedic inhale gasp
  runFfmpeg([
    '-f', 'lavfi', '-i', 'anoisesrc=color=pink:duration=0.72:sample_rate=44100',
    '-af', 'bandpass=f=1200:width_type=o:width=1.0,afade=t=in:st=0:d=0.45,afade=t=out:st=0.58:d=0.14,volume=-6dB',
    path.join(OUT_DIR, 'sfx_inhale_gasp.wav'),
  ]);
  // Warp whoosh finale
  runFfmpeg([
    '-f', 'lavfi', '-i', 'anoisesrc=color=pink:duration=1.4:sample_rate=44100',
    '-af', 'lowpass=f=1400,afade=t=in:st=0:d=0.15,afade=t=out:st=0.75:d=0.65,volume=-4dB',
    path.join(OUT_DIR, 'sfx_warp_whoosh.wav'),
  ]);
}

function main() {
  fs.mkdirSync(TMP_DIR, {recursive: true});

  const voice = 'en-US-AndrewMultilingualNeural';
  const rate = '+14%';
  const pitch = '+1Hz';

  // Generate & process all 11 narration lines at ONE constant rate (+14%, atempo=1.0)
  const measured = [];
  for (const item of SCRIPT_LINES) {
    const idx = String(item.id).padStart(2, '0');
    const rawMp3 = path.join(TMP_DIR, `raw14_${idx}.mp3`);
    const wavPath = path.join(OUT_DIR, `vo_${idx}.wav`);
    synthTtsLine(item.text, rawMp3, voice, rate, pitch);

    runFfmpeg([
      '-i', rawMp3,
      '-af',
      'silenceremove=start_periods=1:start_silence=0.02:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_silence=0.02:start_threshold=-42dB,areverse,highpass=f=85,equalizer=f=220:width_type=o:width=1.2:g=2,equalizer=f=3200:width_type=o:width=1.4:g=1.5,acompressor=threshold=-18dB:ratio=3:attack=5:release=60,dynaudnorm',
      '-ar', '44100', '-ac', '1', wavPath,
    ]);

    const durSec = probeDuration(wavPath);
    const rmsPerFrame = extractRmsPerFrame(wavPath, FPS);
    measured.push({...item, wavPath, src: `audio/time_speed/vo_${idx}.wav`, durSec, rmsPerFrame});
  }

  // Generate BGM + HUSS variants + clean SFX (skip if already generated)
  if (!fs.existsSync(path.join(OUT_DIR, 'sfx_warp_whoosh.wav'))) {
    generateSfxAndBgm();
  }

  // Compute exact zero-overlap layout fitting cleanly inside 39.0s (2340 frames)!
  // Budget: 11 VO lines + 4 mid HUSS pockets (0.80s each) + 1.00s silent inhale + HUSS #5 (0.80s) + 0.75s fadeout
  const sumVo = measured.reduce((a, m) => a + m.durSec, 0);
  const fixedNonGap = sumVo + 4 * 0.8 + 1.0 + 0.8 + 0.75 + 0.12;
  const numGaps = 15; // 10 inter-line + 4 pre-HUSS + 1 pre-silent
  const availableForGaps = 38.95 - fixedNonGap;
  const gapSec = Math.max(0.18, Math.min(0.28, availableForGaps / numGaps));

  console.log(`VO sum=${sumVo.toFixed(2)}s, computed uniform gap=${gapSec.toFixed(3)}s`);

  let cursor = 0.12;
  const linesOut = [];
  const hussHits = [];

  for (const m of measured) {
    const startSec = cursor;
    const endSec = startSec + m.durSec;
    const startFrame = Math.round(startSec * FPS);
    const endFrame = Math.round(endSec * FPS);

    linesOut.push({
      id: m.id,
      key: m.key,
      text: m.text,
      src: m.src,
      startSec: Number(startSec.toFixed(3)),
      endSec: Number(endSec.toFixed(3)),
      startFrame,
      endFrame,
      words: buildWordTimings(m.text, startFrame, endFrame),
      rmsPerFrame: m.rmsPerFrame,
    });

    cursor = endSec + gapSec;

    if (m.hussAfter) {
      const hf = Math.round(cursor * FPS);
      hussHits.push({
        index: m.hussAfter,
        startSec: Number(cursor.toFixed(3)),
        startFrame: hf,
        durationFrames: 48, // 0.80s
        src:
          m.hussAfter === 3
            ? 'audio/time_speed/huss_megaphone.wav'
            : m.hussAfter === 4
              ? 'audio/time_speed/huss_parrot.wav'
              : 'audio/time_speed/huss_080.wav',
      });
      cursor += 0.8 + gapSec;
    }
  }

  // Silent pre-scream inhale beat (~0.95s-1.05s) right after line 11
  const silentInhaleStartFrame = Math.round(cursor * FPS);
  const huss5StartSec = Math.max(cursor + 0.9, Math.min(37.1, cursor + 1.0));
  const huss5StartFrame = Math.round(huss5StartSec * FPS);
  hussHits.push({
    index: 5,
    startSec: Number(huss5StartSec.toFixed(3)),
    startFrame: huss5StartFrame,
    durationFrames: 48,
    src: 'audio/time_speed/huss_080.wav',
  });

  const fadeOutStartFrame = Math.min(TOTAL_FRAMES - 40, huss5StartFrame + 56);

  const payload = {
    fps: FPS,
    durationInFrames: TOTAL_FRAMES,
    durationSec: 39.0,
    rate,
    atempo: 1.0,
    gapSec: Number(gapSec.toFixed(3)),
    silentInhaleStartFrame,
    fadeOutStartFrame,
    hussFrames: hussHits.map((h) => h.startFrame),
    hussHits,
    lines: linesOut,
  };

  fs.mkdirSync(path.dirname(TIMELINE_OUT), {recursive: true});
  fs.writeFileSync(TIMELINE_OUT, JSON.stringify(payload, null, 2));
  console.log(`Wrote ${TIMELINE_OUT} (${linesOut.length} lines, 5 HUSS hits, final HUSS @ ${huss5StartSec.toFixed(2)}s / frame ${huss5StartFrame})`);
}

main();
