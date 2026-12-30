#!/usr/bin/env node
/**
 * Engine V6.5 Automated Bug-Prevention & QA Gate (`scripts/qa-gate.mjs`)
 *
 * Catches common Remotion / Three.js / Audio / React bugs BEFORE rendering:
 *   1. TypeScript compile check (`tsc --noEmit`)
 *   2. React Rules-of-Hooks Guard (detects early `return` before hooks -> prevents Error #300!)
 *   3. Determinism Guard (flags `Math.random()` in render modules -> prevents flicker!)
 *   4. SFX & BGM Asset Existence Guard (verifies every file in SFXRegistry.ts exists on disk)
 *   5. Audio Timeline, Gap (>= 0.15s), HUSS-overlap & Subtitle Integrity Validator
 *   6. Optional Multi-Frame Visual Smoke Check (`--comp=X --smokeFrames=120,740,1340`)
 *   7. Optional Post-Render MP4 Probe (`--checkMp4=out/Video_FINAL.mp4`)
 *
 * Usage:
 *   node scripts/qa-gate.mjs
 *   node scripts/qa-gate.mjs --timeline=src/data/word-cost-timeline.json
 *   node scripts/qa-gate.mjs --checkMp4=out/InThisTown_WordCost_FINAL.mp4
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

function walkFiles(dir, ext) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) out.push(...walkFiles(full, ext));
    else if (full.endsWith(ext)) out.push(full);
  }
  return out;
}

function checkReactHooksOrder(errors) {
  const files = walkFiles('src', '.tsx');
  const hookRegex = /\b(useMemo|useEffect|useLayoutEffect|useState|useRef|useCurrentFrame|useVideoConfig|useThree)\s*\(/;

  for (const file of files) {
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    let inComponent = false;
    let compName = '';
    let braceDepth = 0;
    let seenEarlyReturn = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('*')) continue;

      const compMatch = line.match(/^export const ([A-Z]\w+)\s*[:=].*=>\s*\{/);
      if (compMatch) {
        inComponent = true;
        compName = compMatch[1];
        braceDepth = 1;
        seenEarlyReturn = false;
        continue;
      }

      if (!inComponent) continue;

      // Check top-level component body (braceDepth === 1) BEFORE updating depth
      if (braceDepth === 1) {
        if (/^\s*if\s*\([^)]*\)\s*return\b/.test(line) || /^\s*return\s+null;/.test(line)) {
          seenEarlyReturn = true;
        } else if (seenEarlyReturn && hookRegex.test(line)) {
          errors.push(`[HOOK_ORDER] ${file}:${i + 1} (${compName}) calls a React hook after an early return!`);
          seenEarlyReturn = false;
        }
      }

      const opens = (line.match(/\{/g) || []).length;
      const closes = (line.match(/\}/g) || []).length;
      braceDepth += opens - closes;
      if (braceDepth <= 0) {
        inComponent = false;
        seenEarlyReturn = false;
      }
    }
  }
}

function checkNoMathRandom(errors) {
  const dirs = ['src/vfx', 'src/locations', 'src/camera', 'src/animation', 'src/scenes', 'src/materials', 'src/lighting', 'src/physics'];
  for (const d of dirs) {
    for (const file of [...walkFiles(d, '.tsx'), ...walkFiles(d, '.ts')]) {
      const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.trim().startsWith('//') || line.trim().startsWith('*')) continue;
        if (/\bMath\.random\s*\(/.test(line)) {
          errors.push(`[FLICKER_RISK] ${file}:${i + 1} uses Math.random() — use a deterministic seeded hash instead!`);
        }
      }
    }
  }
}

function checkAudioRegistryAssets(errors) {
  const regPath = path.resolve('src/audio/SFXRegistry.ts');
  if (!fs.existsSync(regPath)) return;
  const content = fs.readFileSync(regPath, 'utf8');
  const matches = [...content.matchAll(/['"](audio\/[^'"]+)['"]/g)];
  for (const m of matches) {
    const rel = m[1];
    const full = path.resolve('public', rel);
    if (!fs.existsSync(full)) {
      errors.push(`[MISSING_AUDIO] SFXRegistry references missing file: public/${rel}`);
    } else if (fs.statSync(full).size < 512) {
      errors.push(`[CORRUPT_AUDIO] Audio file is suspiciously tiny (<512B): public/${rel}`);
    }
  }
}

function checkTimelineFile(tlPath, errors) {
  if (!fs.existsSync(tlPath)) {
    errors.push(`[MISSING_TIMELINE] File not found: ${tlPath}`);
    return;
  }
  const data = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
  const fps = data.fps || 60;

  if (data.atempo !== undefined && data.atempo !== 1) {
    errors.push(`[AUDIO_SPEED] ${tlPath}: atempo must be 1.0 (got ${data.atempo})`);
  }

  const lines = data.lines || [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.src) {
      const full = path.resolve('public', l.src);
      if (!fs.existsSync(full) || fs.statSync(full).size < 2048) {
        errors.push(`[VO_FILE] ${tlPath} line ${l.id}: missing or empty VO file public/${l.src}`);
      }
    }
    if (!Array.isArray(l.rmsPerFrame) || l.rmsPerFrame.length === 0) {
      errors.push(`[LIPSYNC] ${tlPath} line ${l.id}: missing rmsPerFrame array`);
    }
    if (i > 0) {
      const prev = lines[i - 1];
      const gapSec = (l.startFrame - prev.endFrame) / fps;
      if (gapSec < 0.14) {
        errors.push(`[VO_GAP] ${tlPath}: gap between ${prev.id} and ${l.id} is ${gapSec.toFixed(3)}s (< 0.15s)`);
      }
    }
    for (const hf of data.hussFrames || []) {
      const hussEnd = hf + Math.round(0.82 * fps);
      const overlaps = l.startFrame < hussEnd && l.endFrame > hf;
      if (overlaps) {
        errors.push(`[HUSS_OVERLAP] ${tlPath}: line ${l.id} (${l.startFrame}-${l.endFrame}) overlaps HUSS at ${hf}-${hussEnd}`);
      }
    }
    if (Array.isArray(l.words)) {
      for (const w of l.words) {
        if (!w.text || !w.text.trim() || w.endFrame < w.startFrame) {
          errors.push(`[SUBTITLE] ${tlPath} line ${l.id}: invalid karaoke word cue ${JSON.stringify(w)}`);
        }
      }
    }
  }
}

function checkMp4Integrity(mp4Path, errors) {
  if (!fs.existsSync(mp4Path)) {
    errors.push(`[MISSING_MP4] Rendered MP4 not found: ${mp4Path}`);
    return;
  }
  const jsonStr = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', mp4Path],
    {encoding: 'utf8'},
  );
  const info = JSON.parse(jsonStr);
  const vStream = (info.streams || []).find((s) => s.codec_type === 'video');
  const aStream = (info.streams || []).find((s) => s.codec_type === 'audio');
  if (!vStream) errors.push(`[MP4_VIDEO] No video stream in ${mp4Path}`);
  else {
    if (vStream.width !== 1080 || vStream.height !== 1920) {
      errors.push(`[MP4_RES] Expected 1080x1920, got ${vStream.width}x${vStream.height}`);
    }
  }
  if (!aStream) errors.push(`[MP4_AUDIO] No audio stream in ${mp4Path}`);
  const dur = parseFloat(info.format?.duration || '0');
  if (dur <= 1) errors.push(`[MP4_DUR] Invalid duration: ${dur}s`);
  else console.log(`  MP4 Verified: ${vStream?.width}x${vStream?.height}, ${dur.toFixed(2)}s, video+audio OK`);
}

function main() {
  const args = parseArgs(process.argv);
  const errors = [];

  console.log('=== ROBLOX REMOTION QA GATE ===');

  if (!args.skipTsc) {
    console.log('1. Checking TypeScript (`tsc --noEmit`)...');
    try {
      execFileSync('npx', ['tsc', '--noEmit'], {stdio: 'pipe', shell: process.platform === 'win32'});
      console.log('   OK: Zero TypeScript errors.');
    } catch (e) {
      errors.push(`[TSC] TypeScript compilation failed:\n${e.stdout?.toString() || ''}${e.stderr?.toString() || ''}`);
    }
  }

  console.log('2. Scanning all TSX components for React Rules-of-Hooks bugs...');
  checkReactHooksOrder(errors);

  console.log('3. Scanning render code for non-deterministic Math.random() flicker...');
  checkNoMathRandom(errors);

  console.log('4. Verifying SFXRegistry audio files exist...');
  checkAudioRegistryAssets(errors);

  console.log('5. Validating audio timelines (gaps, lip-sync RMS, HUSS pockets, subtitles)...');
  if (args.timeline) {
    checkTimelineFile(path.resolve(args.timeline), errors);
  } else {
    const tlFiles = walkFiles('src/data', '-timeline.json');
    for (const f of tlFiles) checkTimelineFile(f, errors);
  }

  console.log('6. Checking Engine V7–V14 spatial safety, look-dev, locomotion, collision, detached houses & artistic cinema modules...');
  const v7v8v9v10v11Modules = [
    'src/components/SocketAttachments.ts',
    'src/physics/contactSolver.ts',
    'src/physics/CollisionEngineV14.ts',
    'src/lighting/StudioVisualPolish.tsx',
    'src/components/ProceduralLiveFace.ts',
    'src/materials/PBRSurfacePack.tsx',
    'src/lighting/CinemaAtmosphere.tsx',
    'src/locations/LivingAmbientLayer.tsx',
    'src/vfx/LensPolishOverlay.tsx',
    'src/vfx/GroundAndImpactVFX3D.tsx',
    'src/animation/smoothMotion.ts',
    'src/animation/LocomotionEngineV14.ts',
    'src/animation/GlbClipPlayer.tsx',
    'src/components/ModernRobloxCharacter.tsx',
    'src/components/ModernVectorFace.ts',
    'src/components/ChannelMascot.ts',
    'src/locations/ModernSuburbanTown.tsx',
    'src/locations/BustlingMetroTown.tsx',
    'src/locations/DenseCrowdLayer.tsx',
    'src/locations/DetachedHouseV14.tsx',
    'src/locations/SuburbanTownV14.tsx',
    'src/components/WeirdCharacterFactory.tsx',
    'src/vfx/MemeEngineV11.tsx',
    'src/vfx/ViralCaptionEngine.tsx',
    'src/components/BonePropPortal.tsx',
    'src/animation/realisticMotionV12.ts',
    'src/lighting/ArtisticCinemaLightingV13.tsx',
    'src/lighting/ProceduralArtMaterialsV13.ts',
    'src/locations/ArtisticSkyDomeV13.tsx',
    'src/locations/ArtisticWorldAssetsV13.tsx',
  ];
  for (const mod of v7v8v9v10v11Modules) {
    if (!fs.existsSync(path.resolve(mod))) {
      errors.push(`[ENGINE_MODULE] Missing required engine module: ${mod}`);
    }
  }

  if (args.comp && args.smokeFrames) {
    console.log(`6. Running multi-frame render smoke test on ${args.comp}...`);
    const frames = String(args.smokeFrames).split(',').map((s) => s.trim()).filter(Boolean);
    for (const f of frames) {
      const outPng = path.resolve(`out/_qa_smoke_${args.comp}_${f}.png`);
      execFileSync(
        'npx',
        ['remotion', 'still', 'src/index.ts', args.comp, outPng, `--frame=${f}`, '--gl=angle'],
        {stdio: 'pipe', shell: process.platform === 'win32'},
      );
      const size = fs.existsSync(outPng) ? fs.statSync(outPng).size : 0;
      if (size < 15000) {
        errors.push(`[SMOKE_BLANK] Frame ${f} rendered suspiciously small PNG (${size}B) — possible blank/crashed frame!`);
      } else {
        fs.unlinkSync(outPng);
      }
    }
  }

  if (args.checkMp4) {
    console.log(`7. Probing final MP4: ${args.checkMp4}...`);
    checkMp4Integrity(path.resolve(args.checkMp4), errors);
  }

  if (errors.length > 0) {
    console.error(`\nQA GATE FAILED (${errors.length} issue${errors.length === 1 ? '' : 's'}):`);
    for (const err of errors) console.error(' - ' + err);
    process.exit(1);
  }

  console.log('\nQA GATE PASSED: 0 bugs detected.');
}

main();
