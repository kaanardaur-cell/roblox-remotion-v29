import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

export interface BgmTrackCue {
  src: string;
  startFrame: number;
  durationInFrames: number;
  baseVolume?: number;
  duckedVolume?: number;
}

export interface VoClipCue {
  src: string;
  startFrame: number;
  durationInFrames: number;
  volume?: number;
  rmsPerFrame?: number[];
}

export interface SfxClipCue {
  src: string;
  startFrame: number;
  durationInFrames?: number;
  volume?: number;
}

export interface AudioDirectorManifest {
  bgmTracks?: BgmTrackCue[];
  voClips?: VoClipCue[];
  sfxClips?: SfxClipCue[];
  hussFrames?: number[];
  hussSrc?: string;
  hussVolume?: number;
}

/**
 * Evaluates smooth RMS-envelope sidechain ducking multiplier (0..1) at globalFrame.
 */
export function isAnyVoActive(globalFrame: number, voClips: VoClipCue[], padFrames = 4): boolean {
  for (const v of voClips) {
    if (globalFrame >= v.startFrame - padFrames && globalFrame <= v.startFrame + v.durationInFrames + padFrames) {
      if (v.rmsPerFrame && v.rmsPerFrame.length > 0) {
        const localIdx = Math.max(0, Math.min(v.rmsPerFrame.length - 1, globalFrame - v.startFrame));
        if (v.rmsPerFrame[localIdx] > 0.08) return true;
      } else {
        return true;
      }
    }
  }
  return false;
}

/**
 * Unified AudioDirector managing BGM tracks with RMS-aware ducking,
 * scheduled VO clips, comedy SFX, and HUSS! pockets from a single manifest.
 */
export const AudioDirector: React.FC<{manifest: AudioDirectorManifest}> = ({manifest}) => {
  const {
    bgmTracks = [],
    voClips = [],
    sfxClips = [],
    hussFrames = [],
    hussSrc = 'audio/height_bank/huss_085.wav',
    hussVolume = 0.72,
  } = manifest;

  return (
    <>
      {bgmTracks.map((b, i) => (
        <Sequence key={`bgm-${i}`} from={b.startFrame} durationInFrames={b.durationInFrames}>
          <Audio
            src={staticFile(b.src)}
            loop
            volume={(localF) => {
              const gf = b.startFrame + localF;
              // Smooth 8-frame rolling VO ducking (eliminates abrupt volume pumping)
              let activeSamples = 0;
              for (let d = -4; d <= 3; d++) {
                if (isAnyVoActive(gf + d, voClips, 3)) activeSamples++;
              }
              const duckFrac = activeSamples / 8;
              const base = b.baseVolume ?? 0.24;
              const ducked = b.duckedVolume ?? 0.1;
              const target = base + (ducked - base) * duckFrac;
              // Smooth 8-frame fade-in & fade-out at track edges (zero clicks/pops)
              const fadeIn = Math.min(1, localF / 8);
              const fadeOut = Math.min(1, Math.max(0, (b.durationInFrames - localF) / 8));
              return Math.max(0, Math.min(1, target * fadeIn * fadeOut));
            }}
          />
        </Sequence>
      ))}

      {voClips.map((v, i) => (
        <Sequence key={`vo-${i}`} from={v.startFrame} durationInFrames={v.durationInFrames}>
          <Audio src={staticFile(v.src)} volume={Math.min(1, v.volume ?? 1.0)} />
        </Sequence>
      ))}

      {sfxClips.map((s, i) => (
        <Sequence key={`sfx-${i}`} from={s.startFrame} durationInFrames={s.durationInFrames ?? 180}>
          <Audio src={staticFile(s.src)} volume={Math.min(0.95, s.volume ?? 0.75)} />
        </Sequence>
      ))}

      {hussFrames.map((hf, i) => (
        <Sequence key={`huss-${i}`} from={hf} durationInFrames={52}>
          <Audio src={staticFile(hussSrc)} volume={hussVolume} />
        </Sequence>
      ))}
    </>
  );
};
