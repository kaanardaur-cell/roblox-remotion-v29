import React from 'react';
import {Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SFX_FILES, type SFXId} from './SFXRegistry';

export interface SfxCueV23 {
  id: SFXId;
  frame: number;
  volume?: number;
  durationInFrames?: number;
}

export interface MuteWindowV23 {
  startFrame: number;
  endFrame: number;
}

export interface AudioDirectorV23Props {
  totalFrames: number;
  voSrc?: string;
  bgmSrc?: string;
  bgmBaseVolume?: number;
  bgmDuckVolume?: number;
  /** Frames where characters are speaking (triggers automatic clean BGM ducking!) */
  speechWindows?: MuteWindowV23[];
  /** Comedic/dramatic punchline mute-drop windows where BGM cuts dead to 0.0! */
  bgmMuteDrops?: MuteWindowV23[];
  /** Camera cut frames -> automatically adds crisp subtle whoosh/pop micro-SFX on every cut! */
  cutFrames?: number[];
  /** Optional rhythmic footstep foley frame triggers */
  footstepFrames?: number[];
  /** Explicit timed viral SFX cues */
  sfxCues?: SfxCueV23[];
}

/**
 * Engine V23 Zero-Dead-Air Layered Audio Director:
 * - Master VO + Dynamic BGM with auto-ducking & comedic BGM mute-drops
 * - Automatic subtle micro-whoosh on every camera cut (instant viral retention feel!)
 * - Optional rhythmic footstep foley + custom viral SFX hits + seamless end loop fade!
 */
export const AudioDirectorV23: React.FC<AudioDirectorV23Props> = ({
  totalFrames,
  voSrc,
  bgmSrc,
  bgmBaseVolume = 0.24,
  bgmDuckVolume = 0.11,
  speechWindows = [],
  bgmMuteDrops = [],
  cutFrames = [],
  footstepFrames = [],
  sfxCues = [],
}) => {
  const frame = useCurrentFrame();

  const isMuted = bgmMuteDrops.some((w) => frame >= w.startFrame && frame <= w.endFrame);
  const isSpeaking = speechWindows.some((w) => frame >= w.startFrame && frame <= w.endFrame);
  const loopEdgeFade =
    frame > totalFrames - 10
      ? interpolate(frame, [totalFrames - 10, totalFrames], [1, 0.25], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const bgmVol = isMuted ? 0 : (isSpeaking ? bgmDuckVolume : bgmBaseVolume) * loopEdgeFade;

  return (
    <>
      {bgmSrc && <Audio src={staticFile(bgmSrc)} volume={bgmVol} loop />}
      {voSrc && <Audio src={staticFile(voSrc)} volume={1.0} />}

      {/* Subtle Micro-Whoosh SFX on Every Camera Cut */}
      {cutFrames
        .filter((f) => f > 0 && f < totalFrames - 6)
        .map((cf, i) => (
          <Sequence key={`cut_${i}_${cf}`} from={Math.max(0, cf - 2)} durationInFrames={20}>
            <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.28} />
          </Sequence>
        ))}

      {/* Rhythmic Footstep / Action Foley Layer */}
      {footstepFrames
        .filter((f) => f >= 0 && f < totalFrames - 4)
        .map((ff, i) => (
          <Sequence key={`step_${i}_${ff}`} from={ff} durationInFrames={14}>
            <Audio src={staticFile(SFX_FILES.tap.src)} volume={0.24} />
          </Sequence>
        ))}

      {/* Explicit Timed Viral SFX Hits */}
      {sfxCues.map((cue, i) => {
        const entry = SFX_FILES[cue.id];
        if (!entry) return null;
        return (
          <Sequence
            key={`sfx_${i}_${cue.id}_${cue.frame}`}
            from={Math.max(0, cue.frame)}
            durationInFrames={cue.durationInFrames ?? 36}
          >
            <Audio src={staticFile(entry.src)} volume={cue.volume ?? entry.defaultVolume} />
          </Sequence>
        );
      })}
    </>
  );
};
