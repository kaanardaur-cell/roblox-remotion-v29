#!/usr/bin/env node
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PYTHON = 'C:\\Users\\kaana\\.gemini\\antigravity\\scratch\\InThisTown_HUSS\\.venv\\Scripts\\python.exe';
const OUT_DIR = path.join('public', 'audio', 'height_bank');
const TMP_DIR = path.join(OUT_DIR, 'tmp_v2');
fs.mkdirSync(TMP_DIR, {recursive: true});

function writeWav(filePath, durationSec, sampleFn, gain = 0.6) {
  const sr = 48000;
  const n = Math.floor(durationSec * sr);
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 4, 4);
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
  buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    const s = Math.round(Math.max(-1, Math.min(1, sampleFn(i / sr, i) * gain)) * 32767);
    buf.writeInt16LE(s, 44 + i * 4);
    buf.writeInt16LE(s, 44 + i * 4 + 2);
  }
  fs.writeFileSync(filePath, buf);
}

const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const chords = [
  [48, 60, 64, 67], [45, 57, 60, 64], [50, 62, 65, 69], [43, 55, 59, 62],
  [52, 64, 67, 71], [45, 57, 60, 64], [53, 65, 69, 72], [43, 55, 59, 65],
  [48, 60, 64, 67], [53, 65, 69, 72], [50, 62, 65, 69], [43, 55, 59, 62],
  [45, 57, 60, 64], [50, 62, 66, 69], [43, 55, 59, 65], [48, 60, 64, 67],
];
const melodyOffsets = [0, 1, 2, 1, 3, 2, 1, 2, 0, 2, 3, 2, 1, 3, 2, 1];
function noise(i) {
  let n = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
  return (((n ^ (n >>> 16)) >>> 0) / 2147483648) - 1;
}

const rawBgm = path.join(TMP_DIR, 'bgm_26s_raw.wav');
writeWav(rawBgm, 26.2, (t, i) => {
  const beatDur = 0.4;
  const barIdx = Math.floor(t / (beatDur * 4)) % chords.length;
  const beatInBar = Math.floor((t % (beatDur * 4)) / beatDur);
  const subT = t % beatDur;
  const eighthT = t % (beatDur * 0.5);
  const ch = chords[barIdx];

  const bassNote = beatInBar === 2 ? ch[0] + 7 : ch[0];
  const bassFreq = midiToHz(bassNote);
  const bassEnv = beatInBar === 0 || beatInBar === 2 ? Math.exp(-6.5 * subT) : 0;
  const bass = (Math.sin(2 * Math.PI * bassFreq * t) + 0.35 * Math.sin(4 * Math.PI * bassFreq * t)) * bassEnv * 0.42;

  const stepIdx = Math.floor(t / (beatDur * 0.5)) % 8;
  const melNote = ch[1 + ((stepIdx + melodyOffsets[barIdx]) % 3)] + (barIdx % 4 === 3 && stepIdx >= 4 ? 12 : 0);
  const melFreq = midiToHz(melNote);
  const melEnv = Math.exp(-11 * eighthT);
  const marimba = (Math.sin(2 * Math.PI * melFreq * t) + 0.22 * Math.sin(6 * Math.PI * melFreq * t)) * melEnv * 0.28;

  const brush = stepIdx % 2 === 1 ? noise(i) * Math.exp(-38 * eighthT) * 0.12 : 0;
  return bass + marimba + brush;
}, 0.72);

execFileSync('ffmpeg', ['-y', '-i', rawBgm, '-af', 'lowpass=f=4600,highpass=f=55,afade=t=in:st=0:d=0.15,afade=t=out:st=25.0:d=0.25', '-t', '25.25', '-ar', '48000', '-ac', '2', path.join(OUT_DIR, 'bgm_pizzicato.wav')], {stdio: 'ignore'});
execFileSync('ffmpeg', ['-y', '-i', rawBgm, '-ss', '12.8', '-t', '2.35', '-af', 'lowpass=f=4600,afade=t=in:st=0:d=0.06', '-ar', '48000', '-ac', '2', path.join(OUT_DIR, 'bgm_treat.wav')], {stdio: 'ignore'});

const rawScr = path.join(TMP_DIR, 'scr_v3.wav');
writeWav(rawScr, 0.26, (t, i) => {
  const chirp = Math.sin(2 * Math.PI * (1200 - 3800 * t + 1400 * Math.sin(55 * t)) * t);
  return (chirp * 0.55 + noise(i) * 0.35) * Math.exp(-8.5 * t);
}, 0.72);
execFileSync('ffmpeg', ['-y', '-i', rawScr, '-af', 'bandpass=f=1800:w=2200', '-ar', '48000', '-ac', '2', path.join(OUT_DIR, 'sfx_scratch.wav')], {stdio: 'ignore'});

const laughMp3 = path.join(TMP_DIR, 'v3_cackle.mp3');
const pyLaugh = `import asyncio, edge_tts\nasyncio.run(edge_tts.Communicate('Haha, ha ha ha!', 'en-US-ChristopherNeural', rate='+16%', pitch='+16Hz').save(${JSON.stringify(laughMp3)}))`;
execFileSync(PYTHON, ['-c', pyLaugh], {stdio: 'ignore'});
execFileSync('ffmpeg', ['-y', '-i', laughMp3, '-af', 'silenceremove=start_periods=1:start_threshold=-40dB:detection=peak,areverse,silenceremove=start_periods=1:start_threshold=-40dB:detection=peak,areverse,lowpass=f=4500,highpass=f=100,dynaudnorm,volume=-3dB', '-ar', '48000', '-ac', '2', path.join(OUT_DIR, 'sfx_cackle.wav')], {stdio: 'ignore'});
console.log('V3 BGM, scratch, and warmer mini-Chad laugh built cleanly!');
