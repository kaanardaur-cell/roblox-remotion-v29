import React, {useEffect, useLayoutEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import beatRmsJson from '../../public/audio/huss_phonk/beat_rms.json';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {ArtisticCinemaLightingV13} from '../lighting/ArtisticCinemaLightingV13';
import {getCobblestoneTexture} from '../lighting/ProceduralArtMaterialsV13';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {ArtisticSkyDomeV13} from '../locations/ArtisticSkyDomeV13';
import {
  ArtisticTree3D,
  CinemaLookOverlayV13,
} from '../locations/ArtisticWorldAssetsV13';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';

export const IN_THIS_TOWN_DUO_RUN_PHONK_DURATION = 920; // Exact 15.33s @ 60 FPS matching huss_phonk_track.wav!

const BEAT_RMS = beatRmsJson as number[];
const MAJOR_BEATS = [4, 18, 30, 64, 76, 88, 138, 190, 240, 290, 340, 390, 440, 490, 540, 590, 640, 690, 740, 790, 840, 880];

const badgeTexCache = new Map<string, THREE.CanvasTexture>();
function getCapBadgeTexture(letter: string, bg: string): THREE.CanvasTexture {
  const key = `${letter}_${bg}`;
  const existing = badgeTexCache.get(key);
  if (existing) return existing;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 64, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = bg;
  ctx.font = '900 78px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 64, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  badgeTexCache.set(key, tex);
  return tex;
}

const faceTexCache = new Map<string, THREE.Texture>();

function useTopLevelFaceTexture(publicRelPath: string): THREE.Texture | null {
  const url = staticFile(publicRelPath);
  const [tex, setTex] = useState<THREE.Texture | null>(() => faceTexCache.get(url) ?? null);

  useEffect(() => {
    const cached = faceTexCache.get(url);
    if (cached) {
      setTex(cached);
      return;
    }
    const handle = delayRender(`Load face image ${publicRelPath}`);
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const loaded = new THREE.Texture(img);
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.needsUpdate = true;
      faceTexCache.set(url, loaded);
      if (!cancelled) setTex(loaded);
      continueRender(handle);
    };
    img.onerror = () => {
      continueRender(handle);
    };
    img.src = url;
    return () => {
      cancelled = true;
    };
  }, [url, publicRelPath]);

  return tex;
}

/** Bone-Locked Mario/Luigi-Style Hero Cap (`I` Red / `H` Green) + Video Face */
const DuoHeroCap3D: React.FC<{
  color: string;
  letter: string;
  faceTex: THREE.Texture | null;
  yOffset?: number;
}> = ({color, letter, faceTex, yOffset = -0.3}) => {
  const badgeTex = useMemo(() => getCapBadgeTexture(letter, color), [letter, color]);
  return (
    <group>
      <group position={[0, yOffset, 0]}>
        {/* Puffy Rounded Cap Crown */}
        <mesh position={[0, 0.08, 0]} castShadow>
          <sphereGeometry args={[0.76, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshPhysicalMaterial color={color} roughness={0.55} clearcoat={0.18} />
        </mesh>
        {/* Front Cap Visor */}
        <mesh position={[0, 0.04, 0.56]} rotation={[0.16, 0, 0]} castShadow>
          <cylinderGeometry args={[0.62, 0.66, 0.1, 18, 1, false, -Math.PI * 0.45, Math.PI * 0.9]} />
          <meshPhysicalMaterial color={color} roughness={0.5} clearcoat={0.22} />
        </mesh>
        {/* Crisp White Emblem Badge (`I` or `H`) */}
        <mesh position={[0, 0.3, 0.72]}>
          <circleGeometry args={[0.24, 20]} />
          <meshBasicMaterial map={badgeTex} />
        </mesh>
      </group>
      {/* Video Cutout Face on Head Front */}
      {faceTex && (
        <mesh position={[0, -0.76, 0.68]}>
          <planeGeometry args={[1.38, 1.38]} />
          <meshBasicMaterial map={faceTex} transparent alphaTest={0.02} />
        </mesh>
      )}
    </group>
  );
};

/** Dynamic Camera Rig replicating the Meme's Opening Zoom-In + Beat-Synced Running Bounce! */
const DuoRunCameraRig: React.FC<{beatRms: number}> = ({beatRms}) => {
  const frame = useCurrentFrame();
  const {camera} = useThree();

  // Opening 18-frame rapid punch-in just like the reference Short (framing both caps & full faces cleanly!)
  const introZoom = interpolate(frame, [0, 18], [13.2, 9.6], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Crisp beat-hit zoom punch on major drops
  let beatPunchZ = 0;
  let beatRoll = 0;
  for (let i = 0; i < MAJOR_BEATS.length; i++) {
    const bf = MAJOR_BEATS[i];
    if (frame >= bf && frame < bf + 7) {
      const decay = Math.pow(1 - (frame - bf) / 7, 2);
      beatPunchZ = -0.68 * decay;
      beatRoll = (i % 2 === 0 ? 1 : -1) * 0.026 * decay;
      break;
    }
  }

  const swayX = Math.sin(frame * 0.085) * 0.22;
  const bobY = 2.75 + beatRms * 0.16 + Math.sin(frame * 0.32) * 0.05;

  useLayoutEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = 42;
    persp.near = 0.03;
    persp.far = 2500;
    persp.position.set(swayX, bobY, introZoom + beatPunchZ);
    persp.lookAt(0, 2.55, 0);
    if (beatRoll !== 0) persp.rotation.z += beatRoll;
    persp.updateProjectionMatrix();
  }, [camera, swayX, bobY, introZoom, beatPunchZ, beatRoll]);

  return null;
};

/** Vibrant Scrolling Mushroom-Kingdom-Inspired V13 World + Heroic Side-by-Side Running Duo */
const DuoRunWorld3D: React.FC<{
  leftFaceTex: THREE.Texture | null;
  rightFaceTex: THREE.Texture | null;
}> = ({leftFaceTex, rightFaceTex}) => {
  const frame = useCurrentFrame();
  const beatRms = BEAT_RMS[Math.min(BEAT_RMS.length - 1, Math.max(0, frame))] ?? 0;

  const cobbleTex = useMemo(() => getCobblestoneTexture(6, 14, '#fde6c8'), []);
  // Scroll road & trees fast toward camera so they look like they're sprinting straight at us!
  const scrollZ = (frame * 0.24) % 18;
  const roadOffsetZ = (frame * 0.24) % 4;

  // Both characters bounce & bob rhythmically to beatRms!
  const mascotBounceY = beatRms * 0.22;
  const hussBounceY = beatRms * 0.26;

  return (
    <>
      <DuoRunCameraRig beatRms={beatRms} />
      <ArtisticCinemaLightingV13 preset="goldenDay" exposure={1.04 + beatRms * 0.08} />
      <ArtisticSkyDomeV13 mood="goldenDay" />

      {/* Lush Sunny Meadow + Scrolling Cobblestone Path */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#4ade80" roughness={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, roadOffsetZ - 12]} receiveShadow>
        <planeGeometry args={[9.5, 64]} />
        <meshStandardMaterial map={cobbleTex} roughness={0.72} />
      </mesh>

      {/* Scrolling Organic V13 Trees & Golden Coins rushing past on both sides */}
      {[-36, -18, 0, 18].map((tz, i) => (
        <React.Fragment key={i}>
          <ArtisticTree3D position={[-6.8, 0, tz + scrollZ]} scale={1.15} />
          <ArtisticTree3D position={[6.8, 0, tz + scrollZ]} scale={1.15} />
          {/* Floating Golden Coins passing by */}
          <mesh position={[-5.2, 2.2, tz + scrollZ - 8]} rotation={[0, frame * 0.12, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.1, 16]} />
            <meshStandardMaterial color="#facc15" metalness={0.88} roughness={0.18} />
          </mesh>
          <mesh position={[5.2, 2.2, tz + scrollZ - 8]} rotation={[0, -frame * 0.12, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.1, 16]} />
            <meshStandardMaterial color="#facc15" metalness={0.88} roughness={0.18} />
          </mesh>
        </React.Fragment>
      ))}

      {/* LEFT CHARACTER (Mario Red Overalls/Cap `I` + Left Video Face) */}
      <GroundedShadow position={[-1.35, 0, 0.25]} radius={1.15} heightAboveFloor={mascotBounceY} />
      <ModernRobloxCharacter
        outfitPreset="varsityJacket"
        headwear="none"
        primaryColor="#dc2626"
        secondaryColor="#1d4ed8"
        accentColor="#facc15"
        skinColor="#e2b492"
        position={[-1.35, mascotBounceY, 0.25]}
        rotation={[0, 0.14, 0]}
        pose="run"
        mood="neutral"
        mouthOpen={0}
        headLookAtPitch={Math.sin(frame * 0.28) * 0.08}
        smoothPhysics
        boneProps={{
          headTop: (
            <DuoHeroCap3D
              color="#dc2626"
              letter="I"
              faceTex={leftFaceTex}
              yOffset={-0.3}
            />
          ),
        }}
      />

      {/* RIGHT CHARACTER (Luigi Green Cap `H` + Blue Overalls + Right Video Face) */}
      <GroundedShadow position={[1.35, 0, -0.15]} radius={1.15} heightAboveFloor={hussBounceY} />
      <ModernRobloxCharacter
        outfitPreset="varsityJacket"
        headwear="none"
        primaryColor="#16a34a"
        secondaryColor="#1d4ed8"
        accentColor="#facc15"
        skinColor="#e5b898"
        position={[1.35, hussBounceY, -0.15]}
        rotation={[0, -0.14, 0]}
        pose="run"
        mood="neutral"
        mouthOpen={0}
        headLookAtPitch={Math.cos(frame * 0.3) * 0.1}
        phaseOffset={0.5}
        smoothPhysics
        boneProps={{
          headTop: (
            <DuoHeroCap3D
              color="#16a34a"
              letter="H"
              faceTex={rightFaceTex}
              yOffset={-0.3}
            />
          ),
        }}
      />
    </>
  );
};

export const InThisTownDuoRunPhonk: React.FC = () => {
  const frame = useCurrentFrame();
  const leftFaceTex = useTopLevelFaceTexture('images/duo_face_left.png');
  const rightFaceTex = useTopLevelFaceTexture('images/duo_face_right.png');

  // Brief 2-frame impact flash on the drop (f=88)
  const dropFlash =
    frame >= 88 && frame <= 93
      ? interpolate(frame, [88, 93], [0.62, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#2563eb'}}>
      {/* Exact HUSS Phonk Soundtrack */}
      <Audio src={staticFile('audio/huss_phonk/huss_phonk_track.wav')} volume={0.95} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 39, near: 0.03, far: 2500, position: [0, 2.45, 8.8]}}
      >
        <DuoRunWorld3D leftFaceTex={leftFaceTex} rightFaceTex={rightFaceTex} />
      </ThreeCanvas>

      <CinemaLookOverlayV13 mood="goldenDay" />

      {/* Vibrant Anime Speed Lines radiating around the running duo! */}
      <MangaSpeedLines mode="radial" color="#fef08a" opacity={frame >= 88 ? 0.36 : 0.22} />

      {dropFlash > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#ffffff',
            opacity: dropFlash,
            pointerEvents: 'none',
            zIndex: 70,
          }}
        />
      )}

      <ChromaticImpactOverlay impactFrames={[4, 18, 30, 88, 190, 340, 490, 640, 790]} durationFrames={6} />
    </AbsoluteFill>
  );
};
