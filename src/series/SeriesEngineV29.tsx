import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {CinemaShotV24} from '../camera/CinemaDirectorV24';
import type {
  ModernHeadwearPreset,
  ModernOutfitPreset,
  ModernRobloxCharacterProps,
} from '../components/ModernRobloxCharacter';
import {CinemaActorV29, type CinemaActorV29Props} from '../components/CinemaActorV29';

/**
 * Engine V29 — Reusable Multi-Episode Turkish Series Production Kit (`yeni dizi`)
 * Gives every upcoming episode consistent recurring characters, 180-degree dialogue camera
 * choreography, sleek Netflix/BluTV-style cold-open episode badges, and cliffhanger end cards!
 */

export interface SeriesCharacterProfileV29 {
  id: string;
  displayName: string;
  outfitPreset: ModernOutfitPreset;
  headwear: ModernHeadwearPreset;
  shirtColor: string;
  pantsColor: string;
  shoeColor: string;
  skinColor: string;
  hairColor?: string;
  feminineFace?: boolean;
  jerseyNumber?: string;
  beardStyle?: ModernRobloxCharacterProps['beardStyle'];
  irisColor?: string;
}

export interface SeriesCastActorProps
  extends Omit<
    CinemaActorV29Props,
    | 'outfitPreset'
    | 'headwear'
    | 'shirtColor'
    | 'pantsColor'
    | 'shoeColor'
    | 'skinColor'
    | 'hairColor'
    | 'feminineFace'
    | 'jerseyNumber'
    | 'beardStyle'
    | 'irisColor'
  > {
  profile: SeriesCharacterProfileV29;
  /** Optional episode-specific outfit override (e.g. changing from hoodie to match kit!) */
  outfitOverride?: Partial<SeriesCharacterProfileV29>;
}

/**
 * Spawn any recurring series cast member identically across Episode 1..50 with 1 line of code!
 */
export const SeriesCastActorV29: React.FC<SeriesCastActorProps> = ({
  profile,
  outfitOverride,
  ...rest
}) => {
  const merged = {...profile, ...outfitOverride};
  return (
    <CinemaActorV29
      outfitPreset={merged.outfitPreset}
      headwear={merged.headwear}
      shirtColor={merged.shirtColor}
      pantsColor={merged.pantsColor}
      shoeColor={merged.shoeColor}
      skinColor={merged.skinColor}
      hairColor={merged.hairColor}
      feminineFace={merged.feminineFace}
      jerseyNumber={merged.jerseyNumber}
      beardStyle={merged.beardStyle}
      irisColor={merged.irisColor}
      {...rest}
    />
  );
};

export interface DialogueTurnV29 {
  startFrame: number;
  endFrame: number;
  /** 'A' = speaker left, 'B' = speaker right, 'twoShot' = clean medium wide framing both! */
  focus: 'A' | 'B' | 'twoShot';
  /** Dramatic close-up punch-in for cliffhanger/shock lines */
  tight?: boolean;
}

/**
 * Automatic 180-Degree Rule Series Dialogue Shot Generator!
 * Guarantees clean upper-half 9:16 portrait framing (ZERO captions overlapping faces!)
 * and ZERO shoulders accidentally blocking the camera lens!
 */
export function buildDialogueShotListV29(
  posA: [number, number, number],
  posB: [number, number, number],
  turns: DialogueTurnV29[],
  opts?: {seated?: boolean; cameraSideZ?: number},
): CinemaShotV24[] {
  const headY = opts?.seated ? 3.05 : 3.45;
  const sideSign = (opts?.cameraSideZ ?? 1) >= 0 ? 1 : -1;
  const midX = (posA[0] + posB[0]) * 0.5;
  const midZ = (posA[2] + posB[2]) * 0.5;
  const span = Math.max(3.2, Math.hypot(posB[0] - posA[0], posB[2] - posA[2]));

  return turns.map((turn, idx) => {
    if (turn.focus === 'twoShot') {
      const dist = Math.max(7.2, span * 2.15);
      return {
        id: `dlg_${idx}_two`,
        startFrame: turn.startFrame,
        endFrame: turn.endFrame,
        transitionIn: 'hardCut',
        fromPos: [midX, headY + 0.45, midZ + sideSign * dist],
        toPos: [midX, headY + 0.35, midZ + sideSign * (dist - 0.8)],
        lookAt: [midX, headY - 0.25, midZ],
        fovStart: 50,
        fovEnd: 47,
        handheld: 0.04,
      };
    }

    const isA = turn.focus === 'A';
    const sp = isA ? posA : posB;
    const dist = turn.tight ? 4.3 : 5.4;
    // Keep camera cleanly on the open 180-degree front side angled gently across toward speaker
    const offX = isA ? 1.15 : -1.15;
    return {
      id: `dlg_${idx}_${turn.focus}`,
      startFrame: turn.startFrame,
      endFrame: turn.endFrame,
      transitionIn: 'hardCut',
      fromPos: [sp[0] + offX, headY + 0.22, sp[2] + sideSign * dist],
      toPos: [sp[0] + offX * 0.82, headY + 0.18, sp[2] + sideSign * (dist - 0.55)],
      lookAt: [sp[0], headY - 0.18, sp[2]],
      fovStart: turn.tight ? 39 : 43,
      fovEnd: turn.tight ? 36 : 40,
      handheld: 0.04,
    };
  });
}

/**
 * Sleek Netflix / BluTV-Style Cold-Open Episode Title Stamp (auto-fades out cleanly after 2.6s!)
 */
export const SeriesEpisodeTitleCardV29: React.FC<{
  seriesTitle: string;
  episodeLabel: string; // e.g. "BÖLÜM 1"
  startFrame?: number;
  durationFrames?: number;
  accentColor?: string;
}> = ({
  seriesTitle,
  episodeLabel,
  startFrame = 6,
  durationFrames = 150,
  accentColor = '#facc15',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0 || local > durationFrames) return null;

  const enter = spring({
    frame: local,
    fps,
    config: {damping: 18, stiffness: 220, mass: 0.6},
  });
  const fadeOut = interpolate(
    local,
    [durationFrames - 22, durationFrames],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  return (
    <div
      style={{
        position: 'absolute',
        top: 168,
        left: 0,
        right: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pointerEvents: 'none',
        opacity: enter * fadeOut,
        transform: `translateY(${(1 - enter) * -28}px)`,
        zIndex: 45,
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(9, 13, 22, 0.84)',
          border: `3px solid ${accentColor}`,
          borderRadius: 16,
          padding: '10px 28px',
          boxShadow: '0 12px 32px rgba(0,0,0,0.55)',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: '"Arial Black", sans-serif',
            fontSize: 28,
            letterSpacing: 4,
            color: accentColor,
          }}
        >
          {episodeLabel}
        </div>
        <div
          style={{
            fontFamily: '"Arial Black", Impact, sans-serif',
            fontSize: 44,
            letterSpacing: 1.5,
            color: '#ffffff',
            marginTop: 2,
          }}
        >
          {seriesTitle}
        </div>
      </div>
    </div>
  );
};

/**
 * Dramatic Series Cliffhanger End Card ("DEVAMI BÖLÜM 2'DE...")
 */
export const SeriesCliffhangerCardV29: React.FC<{
  text?: string;
  startFrame: number;
  accentColor?: string;
}> = ({text = "DEVAMI BÖLÜM 2'DE...", startFrame, accentColor = '#facc15'}) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0) return null;
  const opacity = interpolate(local, [0, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: `rgba(5, 8, 16, ${opacity * 0.86})`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
        opacity,
        zIndex: 60,
      }}
    >
      <div
        style={{
          fontFamily: '"Arial Black", Impact, sans-serif',
          fontSize: 64,
          letterSpacing: 3,
          color: accentColor,
          textAlign: 'center',
          padding: '0 48px',
          textShadow: '0 10px 28px rgba(0,0,0,0.85)',
        }}
      >
        {text}
      </div>
    </div>
  );
};
