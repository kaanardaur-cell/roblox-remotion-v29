import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ModernRobloxCharacter, type ModernOutfitPreset} from './ModernRobloxCharacter';
import type {ModernFaceMood} from './ModernVectorFace';
import type {PoseName} from '../animation/poses';
import type {CharacterBoneProps, HandGripType} from './BonePropPortal';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {RealisticLightingV19} from '../lighting/RealisticLightingV19';
import {PhotorealSkyDomeV19} from '../locations/PhotorealSkyDomeV19';

const texCache = new Map<string, THREE.CanvasTexture>();
function cachedTex(
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture {
  const ex = texCache.get(key);
  if (ex) return ex;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  texCache.set(key, t);
  return t;
}

/** Exact vid2.mp4 yellow-navy banner: "FENERBAHÇELİ OLACAK AKTÜRKOĞLU" (generous margins so ZERO edge crop!) */
export function getFbBannerTex(): THREE.CanvasTexture {
  return cachedTex('kerem_fb_banner_v23', 1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#172554';
    ctx.fillRect(0, 0, w, 16);
    ctx.fillRect(0, h - 16, w, 16);
    // Club crest circle on right
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(w - 92, h / 2, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#172554';
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(w - 92, h / 2, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(w - 92, h / 2 + 6, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.font = '900 46px "Arial Black", sans-serif';
    ctx.fillText('FENERBAHÇELİ OLACAK', w * 0.44, 100);
    ctx.fillStyle = '#172554';
    ctx.font = '900 72px "Arial Black", sans-serif';
    ctx.fillText('AKTÜRKOĞLU', w * 0.44, 194);
  });
}

/** TV Mic Cube Logo Textures ("BEYAZ" red & "SkySpor" blue from vid2.mp4!) */
function getMicLogoTex(label: string, bg: string): THREE.CanvasTexture {
  return cachedTex(`mic_${label}_${bg}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 52px "Arial Black", sans-serif';
    ctx.fillText(label, w / 2, h * 0.62);
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.28, 32, 0, Math.PI * 1.6);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 12;
    ctx.stroke();
  });
}

/** Crisp Yellow-Navy FB Cap Front Emblem Texture */
function getFbCapBadgeTex(): THREE.CanvasTexture {
  return cachedTex('fb_cap_badge_v23', 128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#172554';
    ctx.font = '900 74px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FB', w / 2, h / 2 + 4);
  });
}

/** Harry Potter Magic Wand — mounted cleanly via `rightHandGrip="toolSwing"` (ZERO hand clipping!) */
export const MagicWand3D: React.FC<{frame: number; glowing?: boolean}> = ({frame, glowing = true}) => {
  const pulse = 0.88 + Math.sin(frame * 0.35) * 0.22;
  return (
    <group position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
      {/* Grip handle cleanly inside fist */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.062, 0.068, 0.28, 10]} />
        <meshStandardMaterial color="#291205" roughness={0.75} />
      </mesh>
      {/* Tapered mahogany wand shaft extending cleanly out of fist */}
      <mesh position={[0, 0.68, 0]} castShadow>
        <cylinderGeometry args={[0.024, 0.052, 1.05, 10]} />
        <meshStandardMaterial color="#451a03" roughness={0.62} />
      </mesh>
      {glowing && (
        <group position={[0, 1.24, 0]} scale={pulse}>
          <mesh>
            <octahedronGeometry args={[0.16, 0]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
          <mesh scale={1.8}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.44} depthWrite={false} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/** Bone-Locked Yellow-Navy Fenerbahçe Scarf (Mounted directly inside `chestFrontMount` on `torso` — ZERO drift!) */
const BoneLockedFbScarf3D: React.FC = () => (
  /* chestFrontMount sits at torso (0, 0.02, 0.50); so collar at (0, 0.88, -0.50) wraps neck cleanly! */
  <group position={[0, 0.88, -0.5]}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
      <torusGeometry args={[0.56, 0.15, 10, 20]} />
      <meshStandardMaterial color="#facc15" roughness={0.85} />
    </mesh>
    {[-0.56, 0.56].map((sx, side) => (
      <group key={side} position={[sx, -0.58, 0.52]}>
        {[0, 1, 2, 3, 4].map((bi) => (
          <mesh key={bi} position={[0, 0.36 - bi * 0.2, 0]} castShadow>
            <boxGeometry args={[0.2, 0.2, 0.08]} />
            <meshStandardMaterial color={bi % 2 === 0 ? '#facc15' : '#172554'} roughness={0.85} />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

/** Bone-Locked Yellow-Navy Fenerbahçe Baseball Cap (Mounted directly inside `headTopMount` — ZERO drift!) */
const BoneLockedFbCap3D: React.FC = () => {
  const badgeTex = useMemo(() => getFbCapBadgeTex(), []);
  return (
    <group position={[0, -0.14, 0.02]}>
      <mesh castShadow>
        <sphereGeometry args={[0.64, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <meshStandardMaterial color="#facc15" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.02, 0.55]} rotation={[0.12, 0, 0]} castShadow>
        <boxGeometry args={[1.04, 0.1, 0.6]} />
        <meshStandardMaterial color="#172554" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.34, 0.58]}>
        <planeGeometry args={[0.38, 0.28]} />
        <meshBasicMaterial map={badgeTex} />
      </mesh>
    </group>
  );
};

/** Orbiting 3D Yellow Dizzy Comedy Stars above Fallen Kerem's Head! */
export const DizzyStars3D: React.FC<{position: [number, number, number]; frame: number}> = ({
  position,
  frame,
}) => (
  <group position={position}>
    {[0, 1, 2, 3].map((i) => {
      const a = frame * 0.14 + (i * Math.PI) / 2;
      return (
        <mesh
          key={i}
          position={[Math.cos(a) * 0.72, Math.sin(a * 2) * 0.12, Math.sin(a) * 0.72]}
          rotation={[0, frame * 0.1, frame * 0.08]}
        >
          <octahedronGeometry args={[0.16, 0]} />
          <meshBasicMaterial color="#facc15" />
        </mesh>
      );
    })}
  </group>
);

export type KeremKitVariant = 'gsTraining' | 'gsMatch' | 'fbArrival' | 'fbMatch';
export type KeremHeldProp = 'wand' | 'trashBall' | 'sugarCube' | null;

/**
 * HIGH-LIKENESS 3D KEREM AKTÜRKOĞLU (Engine V22 Native Bone-Welded Kits — ZERO JERSEY/CAP/SCARF BUGS!):
 * - Fair-warm Mediterranean skin (#f1c4a3) + Signature hazel-green iris (#6a8c57) on 2048px retina face
 * - Tapered chestnut hair (#4e3524) — or bone-welded yellow-navy FB cap + scarf on `fbArrival`!
 * - Native bone-welded jerseys (`gsTrainingKit`, `gsMatchKit`, `fbMatchKit`) move 100% locked to `torso`!
 */
export const KeremActor3D: React.FC<{
  variant?: KeremKitVariant;
  position: [number, number, number];
  rotation?: [number, number, number];
  pose?: PoseName;
  mood?: ModernFaceMood;
  mouthOpen?: number;
  scale?: number;
  heldProp?: KeremHeldProp;
  frame?: number;
  phaseOffset?: number;
  eyeLook?: [number, number];
}> = ({
  variant = 'gsMatch',
  position,
  rotation = [0, 0, 0],
  pose = 'idle',
  mood = 'happy',
  mouthOpen = 0,
  scale = 1,
  heldProp = null,
  frame = 0,
  phaseOffset = 0,
  eyeLook,
}) => {
  const isArrival = variant === 'fbArrival';
  const isTraining = variant === 'gsTraining';
  const isFbMatch = variant === 'fbMatch';

  const outfitPreset: ModernOutfitPreset = isArrival
    ? 'casualTee'
    : isTraining
      ? 'gsTrainingKit'
      : isFbMatch
        ? 'fbMatchKit'
        : 'gsMatchKit';

  const primaryColor = isArrival
    ? '#111827'
    : isTraining
      ? '#7f1d28'
      : isFbMatch
        ? '#facc15'
        : '#c8102e';
  const secondaryColor = isArrival ? '#111827' : isFbMatch ? '#172554' : '#111827';
  const accentColor = '#facc15';

  const rightHandNode =
    heldProp === 'wand' ? (
      <MagicWand3D frame={frame} glowing />
    ) : heldProp === 'trashBall' ? (
      <mesh castShadow>
        <dodecahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
    ) : heldProp === 'sugarCube' ? (
      <mesh castShadow>
        <boxGeometry args={[0.24, 0.24, 0.24]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>
    ) : undefined;

  const rightHandGrip: HandGripType =
    heldProp === 'wand' ? 'toolSwing' : heldProp ? 'uprightCup' : 'none';

  const boneProps: CharacterBoneProps = {};
  if (rightHandNode) boneProps.rightHand = rightHandNode;
  if (isArrival) {
    boneProps.headTop = <BoneLockedFbCap3D />;
    boneProps.chestFront = <BoneLockedFbScarf3D />;
  }

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <GroundedShadow position={[0, 0, 0]} radius={1.0} opacity={0.38} />
      <ModernRobloxCharacter
        outfitPreset={outfitPreset}
        headwear={isArrival ? 'none' : 'shortQuiff'}
        hairColor="#4e3524"
        primaryColor={primaryColor}
        secondaryColor={secondaryColor}
        accentColor={accentColor}
        skinColor="#f1c4a3"
        irisColor="#6a8c57"
        pose={pose}
        mood={mood}
        mouthOpen={mouthOpen}
        phaseOffset={phaseOffset}
        eyeLook={eyeLook}
        rightHandGrip={rightHandGrip}
        boneProps={Object.keys(boneProps).length > 0 ? boneProps : undefined}
      />
    </group>
  );
};

/** Kid Fan in Native Bone-Welded Yellow-Orange #9 ICARDI Jersey from vid1.mp4! */
export const IcardiKidFan3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  pose?: PoseName;
  mood?: ModernFaceMood;
  mouthOpen?: number;
}> = ({position, rotation = [0, 0, 0], pose = 'talk', mood = 'deadpan', mouthOpen = 0}) => (
  <group position={position} rotation={rotation} scale={0.82}>
    <GroundedShadow position={[0, 0, 0]} radius={0.95} opacity={0.36} />
    <ModernRobloxCharacter
      outfitPreset="icardiBackKit"
      headwear="shortQuiff"
      hairColor="#5c3d22"
      primaryColor="#f59e0b"
      secondaryColor="#7f1d1d"
      accentColor="#7f1d1d"
      skinColor="#f4cba3"
      pose={pose}
      mood={mood}
      mouthOpen={mouthOpen}
    />
  </group>
);

/** Fenerbahçe Fan (US & Kadıköy Mob!) in Native Bone-Welded Sarı-Lacivert Çubuklu #10 Jersey! */
export const FenerbahceFan3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  pose?: PoseName;
  mood?: ModernFaceMood;
  mouthOpen?: number;
  scale?: number;
  withScarf?: boolean;
  headwear?: 'messyModern' | 'shortQuiff' | 'cap' | 'backwardsCap';
  phaseOffset?: number;
}> = ({
  position,
  rotation = [0, 0, 0],
  pose = 'idle',
  mood = 'angry',
  mouthOpen = 0,
  scale = 1,
  withScarf = false,
  headwear = 'messyModern',
  phaseOffset = 0,
}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <GroundedShadow position={[0, 0, 0]} radius={1.0} opacity={0.38} />
    <ModernRobloxCharacter
      outfitPreset="fbMatchKit"
      headwear={headwear}
      hairColor="#1f1610"
      primaryColor="#facc15"
      secondaryColor="#172554"
      accentColor="#172554"
      skinColor="#f2c6a0"
      pose={pose}
      mood={mood}
      mouthOpen={mouthOpen}
      phaseOffset={phaseOffset}
      boneProps={withScarf ? {chestFront: <BoneLockedFbScarf3D />} : undefined}
    />
  </group>
);

/** Detailed 3D Street Municipal Trash Can (Çöp Kutusu!) */
export const StreetTrashCan3D: React.FC<{position: [number, number, number]; scale?: number}> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    <GroundedShadow position={[0, 0, 0]} radius={0.85} opacity={0.42} />
    <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.62, 0.66, 0.16, 20]} />
      <meshStandardMaterial color="#334155" roughness={0.85} />
    </mesh>
    <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.56, 0.48, 1.56, 20]} />
      <meshStandardMaterial color="#15803d" roughness={0.42} metalness={0.38} />
    </mesh>
    <mesh position={[0, 1.71, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.51, 20]} />
      <meshBasicMaterial color="#090d16" />
    </mesh>
    <mesh position={[0, 1.71, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.55, 0.06, 10, 24]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.22} />
    </mesh>
    <mesh position={[0, 1.12, 0]}>
      <cylinderGeometry args={[0.55, 0.535, 0.24, 20, 1, true]} />
      <meshStandardMaterial color="#facc15" roughness={0.5} side={THREE.DoubleSide} />
    </mesh>
  </group>
);

/** Classic Black-and-White Soccer Ball */
export const Football3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position, rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh castShadow>
      <icosahedronGeometry args={[0.36, 1]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.35} />
    </mesh>
    {[
      [0, 0.32, 0],
      [0.3, 0.1, 0.1],
      [-0.3, 0.1, 0.1],
      [0, 0.08, 0.32],
      [0, -0.32, 0],
    ].map(([px, py, pz], i) => (
      <mesh key={i} position={[px, py, pz]}>
        <dodecahedronGeometry args={[0.13, 0]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
    ))}
  </group>
);

/** Exact vid2.mp4 Press Scrum TV Microphones ("BEYAZ" red + two "SkySpor" blue mics!) */
export const PressScrumMics3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 2.35, 1.15],
}) => {
  const beyazTex = useMemo(() => getMicLogoTex('BEYAZ', '#dc2626'), []);
  const skyTex = useMemo(() => getMicLogoTex('SkySpor', '#2563eb'), []);
  return (
    <group position={position}>
      <group position={[-0.34, 0, 0.05]} rotation={[-0.38, 0.15, 0.14]}>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.055, 0.05, 0.78, 10]} />
          <meshStandardMaterial color="#111827" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.12, 0]} castShadow>
          <boxGeometry args={[0.34, 0.38, 0.34]} />
          <meshStandardMaterial map={beyazTex} roughness={0.42} />
        </mesh>
      </group>
      <group position={[0.36, -0.06, 0.12]} rotation={[-0.42, -0.18, -0.18]}>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.055, 0.05, 0.78, 10]} />
          <meshStandardMaterial color="#111827" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.12, 0]} castShadow>
          <boxGeometry args={[0.34, 0.38, 0.34]} />
          <meshStandardMaterial map={skyTex} roughness={0.42} />
        </mesh>
      </group>
      <group position={[0.78, -0.14, 0.2]} rotation={[-0.4, -0.25, -0.28]}>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.05, 0.045, 0.75, 10]} />
          <meshStandardMaterial color="#111827" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.12, 0]} castShadow>
          <boxGeometry args={[0.3, 0.34, 0.3]} />
          <meshStandardMaterial map={skyTex} roughness={0.42} />
        </mesh>
      </group>
    </group>
  );
};

/** Exact vid1.mp4 Florya Training Pitch 3D Set */
export const TrainingPitchBackdropV22: React.FC<{frame: number}> = ({frame}) => {
  const flagWave = Math.sin(frame * 0.12) * 0.16;
  return (
    <group>
      <RealisticLightingV19 preset="goldenHour" />
      <PhotorealSkyDomeV19 mood="goldenHour" />

      {Array.from({length: 12}, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-22 + i * 4, 0, -4]} receiveShadow>
          <planeGeometry args={[4.02, 56]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#2e9e44' : '#258a39'} roughness={0.86} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -4]}>
        <planeGeometry args={[0.24, 52]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[6, 0.02, -10]}>
        <planeGeometry args={[28, 0.24]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      <group position={[-8.5, 0, -8]}>
        <mesh position={[0, 4.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[9, 9, 24]} />
          <meshStandardMaterial color="#e7e0d3" roughness={0.8} />
        </mesh>
        <mesh position={[5.8, 4.2, 2]} rotation={[0, 0, -0.22]} castShadow>
          <boxGeometry args={[3.4, 0.18, 14]} />
          <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.5} />
        </mesh>
        <mesh position={[5.6, 1.8, 7.6]} rotation={[0.35, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 5.2, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.22} />
        </mesh>
      </group>

      <group position={[6.5, 0, -18]}>
        <mesh position={[-3.2, 1.4, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 2.8, 10]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[3.2, 1.4, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 2.8, 10]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 2.8, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.09, 0.09, 6.5, 10]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>

      <group position={[1.2, 0, -14]}>
        <mesh position={[0, 5.5, 0]}>
          <cylinderGeometry args={[0.08, 0.1, 11, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[1.1, 9.8, 0]} rotation={[0, flagWave, 0]}>
          <boxGeometry args={[2.2, 1.35, 0.06]} />
          <meshStandardMaterial color="#dc2626" roughness={0.75} />
        </mesh>
      </group>

      {[
        [10, -16],
        [14, -13],
        [-2, -20],
        [16, -20],
      ].map(([tx, tz], i) => (
        <group key={i} position={[tx, 0, tz]}>
          <mesh position={[0, 2.2, 0]}>
            <cylinderGeometry args={[0.3, 0.45, 4.4, 8]} />
            <meshStandardMaterial color="#5c361a" />
          </mesh>
          <mesh position={[0, 5.6, 0]}>
            <coneGeometry args={[2.1, 6.2, 12]} />
            <meshStandardMaterial color="#14532d" roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Turkish Tulip Tea Glass on Wooden Cafe Table (for Shot 4 Sugar Cube Rim Bounce!) */
export const TurkishTeaTableV22: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 1.48, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[1.25, 1.25, 0.12, 24]} />
      <meshStandardMaterial color="#78472a" roughness={0.55} />
    </mesh>
    <mesh position={[0, 0.74, 0]} castShadow>
      <cylinderGeometry args={[0.14, 0.22, 1.48, 12]} />
      <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.35} />
    </mesh>
    {/* White Saucer + Red-Amber Turkish Tea Glass */}
    <mesh position={[0.1, 1.56, 0.1]}>
      <cylinderGeometry args={[0.35, 0.26, 0.04, 18]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.2} />
    </mesh>
    <mesh position={[0.1, 1.82, 0.1]}>
      <cylinderGeometry args={[0.17, 0.12, 0.46, 16]} />
      <meshPhysicalMaterial color="#b91c1c" roughness={0.1} transmission={0.35} clearcoat={1} />
    </mesh>
    {/* Little White Sugar Bowl */}
    <mesh position={[-0.5, 1.66, 0.18]}>
      <cylinderGeometry args={[0.2, 0.15, 0.24, 14]} />
      <meshStandardMaterial color="#ffffff" roughness={0.25} />
    </mesh>
  </group>
);
