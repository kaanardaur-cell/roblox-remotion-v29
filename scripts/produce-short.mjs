#!/usr/bin/env node
/**
 * Engine V6 Single-Command Production CLI
 * Runs:
 *   1. TypeScript verification (`tsc --noEmit`)
 *   2. Full 1080x1920 60 FPS Remotion MP4 render (`--gl=angle`)
 *   3. FFmpeg `-14 LUFS` YouTube Shorts / TikTok loudness normalization
 *   4. High-contrast thumbnail PNG extraction at `--thumbFrame`
 *
 * Usage:
 *   node scripts/produce-short.mjs --comp=InThisTownWordCost --out=out/InThisTown_WordCost_FINAL.mp4 --thumbFrame=1400
 */

import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const args = {};
  for (const a of argv.slice(2)) {
    const m = a.match(/^--([^=]+)(?:=(.*))?$/);
    if (m) args[m[1]] = m[2] ?? true;
  }
  return args;
}

function run(cmd, args) {
  console.log(`\n> ${cmd} ${args.join(' ')}`);
  execFileSync(cmd, args, {stdio: 'inherit', shell: process.platform === 'win32'});
}

function main() {
  const args = parseArgs(process.argv);
  const comp = args.comp;
  const finalOut = args.out || `out/${comp}_FINAL.mp4`;
  const thumbFrame = String(args.thumbFrame ?? 120);
  const thumbOut = args.thumbOut || finalOut.replace(/\.mp4$/i, '_THUMB.png');

  if (!comp) {
    console.error('Usage: node scripts/produce-short.mjs --comp=<CompositionId> --out=out/Video_FINAL.mp4 [--thumbFrame=120]');
    process.exit(1);
  }

  fs.mkdirSync(path.dirname(path.resolve(finalOut)), {recursive: true});
  const rawOut = finalOut.replace(/\.mp4$/i, '_raw.mp4');

  // 1. Automated Pre-Render QA Gate (tsc + React Hook Order + Math.random + Audio Assets + Timelines)
  run('node', ['scripts/qa-gate.mjs']);

  // 2. Render full MP4 with ANGLE WebGL
  run('npx', [
    'remotion',
    'render',
    'src/index.ts',
    comp,
    rawOut,
    '--gl=angle',
    '--codec=h264',
    '--pixel-format=yuv420p',
    '--crf=18',
  ]);

  // 3. Normalize audio loudness to -14 LUFS (Shorts/TikTok broadcast standard)
  run('ffmpeg', [
    '-y',
    '-i',
    rawOut,
    '-c:v',
    'copy',
    '-af',
    'loudnorm=I=-14:TP=-1.5:LRA=11',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-movflags',
    '+faststart',
    finalOut,
  ]);

  // 4. Extract crisp thumbnail PNG directly from Remotion
  run('npx', [
    'remotion',
    'still',
    'src/index.ts',
    comp,
    thumbOut,
    `--frame=${thumbFrame}`,
    '--gl=angle',
  ]);

  // Clean up raw intermediate MP4
  if (fs.existsSync(rawOut)) {
    fs.unlinkSync(rawOut);
  }

  // 5. Post-Render MP4 integrity verification via ffprobe
  run('node', ['scripts/qa-gate.mjs', '--skipTsc', `--checkMp4=${finalOut}`]);

  console.log(`\nDONE! Final MP4 (-14 LUFS): ${finalOut}\nThumbnail PNG: ${thumbOut}`);
}

main();
