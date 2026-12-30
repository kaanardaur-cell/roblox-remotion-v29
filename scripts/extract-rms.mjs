#!/usr/bin/env node
/**
 * Extracts per-frame normalized RMS amplitude envelope (0..1) from any WAV/MP3 VO file
 * using Node.js + ffmpeg (zero extra native dependencies).
 * Usage:
 *   node scripts/extract-rms.mjs public/audio/height_bank/vo_01.wav [--fps=60] [--out=src/data/vo_01_rms.json]
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const audioFile = args.find((a) => !a.startsWith('--'));
let fps = 60;
let outPath = '';
for (const a of args) {
  if (a.startsWith('--fps=')) fps = Number(a.slice(6)) || 60;
  if (a.startsWith('--out=')) outPath = a.slice(6);
}

if (!audioFile) {
  console.error('Usage: node scripts/extract-rms.mjs <audioFile> [--fps=60] [--out=out.json]');
  process.exit(1);
}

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
// Slight smoothing + noise gate for clean mouth movement
const rmsPerFrame = rawRms.map((v, i) => {
  const prev = i > 0 ? rawRms[i - 1] : v;
  const next = i + 1 < rawRms.length ? rawRms[i + 1] : v;
  const smooth = (prev * 0.25 + v * 0.5 + next * 0.25) / peak;
  return smooth < 0.06 ? 0 : Number(Math.min(1, smooth * 1.15).toFixed(3));
});

const payload = {
  source: audioFile,
  fps,
  durationSec: Number((samples.length / sr).toFixed(3)),
  frameCount: rmsPerFrame.length,
  rmsPerFrame,
};

if (outPath) {
  fs.mkdirSync(path.dirname(outPath), {recursive: true});
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`Extracted ${rmsPerFrame.length} frames @ ${fps} FPS -> ${outPath}`);
} else {
  console.log(JSON.stringify(payload));
}
