#!/usr/bin/env node
/**
 * Scaffolds a new 1080x1920 60 FPS Roblox Short template pre-wired to Engine V2 modules.
 * Usage:
 *   node scripts/new-short.mjs MyViralShort [--duration=900] [--fps=60]
 */
import fs from 'node:fs';
import path from 'node:path';

const rawArgs = process.argv.slice(2);
const compName = rawArgs.find((a) => !a.startsWith('--'));
if (!compName || !/^[A-Z][A-Za-z0-9_]*$/.test(compName)) {
  console.error('Usage: node scripts/new-short.mjs <PascalCaseCompName> [--duration=900] [--fps=60]');
  process.exit(1);
}

let duration = 900;
let fps = 60;
for (const a of rawArgs) {
  if (a.startsWith('--duration=')) duration = Number(a.slice(11)) || 900;
  if (a.startsWith('--fps=')) fps = Number(a.slice(6)) || 60;
}

const constName = `${compName.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase()}_DURATION`;
const outFile = path.join('src', 'scenes', `${compName}.tsx`);
if (fs.existsSync(outFile)) {
  console.error(`Refusing to overwrite existing file: ${outFile}`);
  process.exit(1);
}

const template = `import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {RobloxTown} from '../scene/RobloxTown';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {CrowdRow} from '../components/CrowdRow';
import {DirectorCamera, type ShotCue} from '../camera/DirectorCamera';
import {ImpactFlashOverlay, ParticleBurst, ShockwaveRing, SpeedLinesOverlay} from '../vfx';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {ComicCalloutLayer, type CalloutCue} from '../components/ComicCallout';

export const ${constName} = ${duration}; // ${(duration / fps).toFixed(1)}s @ ${fps} FPS

const SHOTS: ShotCue[] = [
  {
    id: 'intro',
    startFrame: 0,
    endFrame: ${Math.floor(duration * 0.45)},
    fromPos: [0, 3.6, 11.5],
    toPos: [2.2, 3.8, 9.2],
    fromLookAt: [0, 3.2, 0],
    toLookAt: [0, 3.4, 0],
    fovFrom: 48,
    fovTo: 42,
    ease: 'easeInOut',
  },
  {
    id: 'impact',
    startFrame: ${Math.floor(duration * 0.45)},
    endFrame: ${duration},
    fromPos: [-4.5, 2.8, 13.5],
    toPos: [0, 3.4, 10.5],
    fromLookAt: [0, 4.5, 0],
    toLookAt: [0, 4.2, 0],
    fovFrom: 52,
    fovTo: 44,
    rollFrom: -0.05,
    rollTo: 0,
    ease: 'whip',
  },
];

const IMPACT_FRAMES = [${Math.floor(duration * 0.45)}];

const CAPTIONS: CaptionCue[] = [
  {
    text: 'IN THIS TOWN EVERYTHING GOES HARD',
    startFrame: 12,
    endFrame: ${Math.floor(duration * 0.44)},
    words: [
      {text: 'IN', startFrame: 12, endFrame: 24},
      {text: 'THIS', startFrame: 25, endFrame: 38},
      {text: 'TOWN', startFrame: 39, endFrame: 56},
      {text: 'EVERYTHING', startFrame: 57, endFrame: 80},
      {text: 'GOES', startFrame: 81, endFrame: 96},
      {text: 'HARD!', startFrame: 97, endFrame: ${Math.floor(duration * 0.44)}},
    ],
  },
];

const CALLOUTS: CalloutCue[] = [
  {
    text: 'BOOM!',
    startFrame: ${Math.floor(duration * 0.45)},
    durationFrames: 32,
    xPercent: 52,
    yPercent: 24,
    rotateDeg: -8,
  },
];

export const ${compName}: React.FC = () => {
  const frame = useCurrentFrame();
  const hitFrame = IMPACT_FRAMES[0];

  return (
    <AbsoluteFill style={{backgroundColor: '#090d16'}}>
      <ThreeCanvas width={1080} height={1920} shadows dpr={1} camera={{fov: 48, near: 0.1, far: 300}}>
        <DirectorCamera shots={SHOTS} impactFrames={IMPACT_FRAMES} />
        <RobloxTown mood={frame >= hitFrame ? 'alert' : 'day'} showLawBillboard={false} />
        <CrowdRow count={8} position={[0, 0.1, -6.5]} bpm={128} />
        <RobloxSeedCharacter
          outfit="Street_Hoodie_Green"
          hair="Brown_Floof"
          face={frame >= hitFrame ? 'angry' : 'bigSmile'}
          pose={frame >= hitFrame ? 'cheerJump' : 'march'}
          heldProp={frame >= hitFrame ? 'trophy' : 'megaphone'}
          position={[0, 0.2, 0]}
        />
        <ShockwaveRing triggerFrame={hitFrame} position={[0, 3.2, 0]} />
        <ParticleBurst preset="confetti" triggerFrame={hitFrame} position={[0, 4.5, 0]} />
      </ThreeCanvas>

      <SpeedLinesOverlay active={frame >= hitFrame && frame < hitFrame + 36} intensity={0.65} />
      <ImpactFlashOverlay impactFrames={IMPACT_FRAMES} />
      <ComicCalloutLayer callouts={CALLOUTS} />
      <ShortsHUD captions={CAPTIONS} />
    </AbsoluteFill>
  );
};
`;

fs.mkdirSync(path.dirname(outFile), {recursive: true});
fs.writeFileSync(outFile, template, 'utf8');
console.log(`Created ${outFile}`);
console.log(`Register in src/Root.tsx:
import {${compName}, ${constName}} from './scenes/${compName}';
<Composition id="${compName}" component={${compName}} durationInFrames={${constName}} fps={${fps}} width={1080} height={1920} />`);
