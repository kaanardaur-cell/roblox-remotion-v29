import React, {useMemo} from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import manifestData from '../../public/audio/kerem_town_v22/manifest.json';
import voRmsData from '../../public/audio/kerem_town_v22/vo_rms.json';
import {CinemaLensV19Overlay} from '../lighting/RealisticLightingV19';
import {LivingTownWorldV21} from '../locations/LivingTownWorldV21';
import {CozyCinemaCafeV21} from '../locations/CinemaInteriorsV21';
import {
  AnimeImpactFrameV20,
  EnergyAuraV20,
  ParticleBurstV20,
  ShockwaveDomeV20,
} from '../vfx/CinemaVFXV20';
import {ViralPopCaptionV22} from '../components/ViralPopCaptionV22';
import {
  DizzyStars3D,
  FenerbahceFan3D,
  Football3D,
  IcardiKidFan3D,
  KeremActor3D,
  PressScrumMics3D,
  StreetTrashCan3D,
  TrainingPitchBackdropV22,
  TurkishTeaTableV22,
  getFbBannerTex,
} from '../components/KeremAkturkogluAssetsV22';

interface Seg {
  id: string;
  kind: 'real_vid1' | 'real_vid2' | 'narrator';
  text: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

const MANIFEST = manifestData as {
  fps: number;
  totalSec: number;
  totalFrames: number;
  segments: Seg[];
};
const VO_RMS = voRmsData as number[];

export const BU_KASABADA_HERKES_KEREM_FPS = 60;
export const BU_KASABADA_HERKES_KEREM_DURATION = MANIFEST.totalFrames;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
function lerp(a: number, b: number, t: number): number {
  const k = clamp(t, 0, 1);
  return a + (b - a) * k;
}
function easeInOut(t: number): number {
  const k = clamp(t, 0, 1);
  return k * k * (3 - 2 * k);
}

const KeremCinemaCam: React.FC<{
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov?: number;
  shake?: number;
  frame: number;
}> = ({pos, lookAt, fov = 46, shake = 0, frame}) => {
  const {camera} = useThree();
  const sx = shake > 0 ? Math.sin(frame * 2.3) * shake : 0;
  const sy = shake > 0 ? Math.cos(frame * 2.9) * shake * 0.72 : 0;
  camera.position.set(pos[0] + sx, pos[1] + sy, pos[2]);
  camera.lookAt(lookAt[0] + sx * 0.35, lookAt[1] + sy * 0.35, lookAt[2]);
  if ('fov' in camera) {
    (camera as unknown as {fov: number; updateProjectionMatrix: () => void}).fov = fov;
    (camera as unknown as {updateProjectionMatrix: () => void}).updateProjectionMatrix();
  }
  return null;
};

/**
 * "Bu Kasabada Herkes Kerem Aktürkoğlu!" — V23 ZERO-BUG EDITION (Native Bone-Welded Jerseys,
 * Bone-Locked FB Cap/Scarf, Clear Rim-Bounce Trash Can Miss + Sidewalk Fall, Clear Café Sugar
 * Rim-Bounce onto Floor + Gripped Harry Potter Wand, Full Banner Press Scrum & Clean V-Formation Attack!)
 */
export const BuKasabadaHerkesKerem: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const rms = VO_RMS[Math.min(VO_RMS.length - 1, Math.max(0, frame))] ?? 0;
  const bannerTex = useMemo(() => getFbBannerTex(), []);

  let camPos: [number, number, number] = [0, 4.0, 10.0];
  let camLook: [number, number, number] = [0, 2.8, 0];
  let camFov = 46;
  let camShake = 0;

  if (frame < 201) {
    // Shot 1A [0..200]: Iconic Over-the-Shoulder #9 Kid Roasting Kerem
    const t = easeInOut(frame / 200);
    camPos = [lerp(-2.2, -1.65, t), lerp(3.25, 3.15, t), lerp(4.8, 4.0, t)];
    camLook = [lerp(0.35, 0.72, t), 2.95, -1.4];
    camFov = 45;
  } else if (frame < 439) {
    // Shot 1B [201..438]: Tight Dramatic Push-In on Kerem ("Bilmiyor muyum? Öğret bana!")
    const t = easeInOut((frame - 201) / 237);
    camPos = [lerp(-0.1, 0.35, t), lerp(3.3, 3.38, t), lerp(2.8, 1.95, t)];
    camLook = [0.75, 3.12, -1.6];
    camFov = 42;
    camShake = frame > 375 ? 0.045 : 0;
  } else if (frame < 543) {
    // Shot 2 [439..542]: Wide Heroic Reveal of LivingTownWorldV21 Filled with Kerem Clones!
    const t = easeInOut((frame - 439) / 103);
    camPos = [lerp(-1.8, 0.6, t), lerp(5.4, 3.9, t), lerp(14.2, 9.8, t)];
    camLook = [0, 2.5, -1.5];
    camFov = 50;
  } else if (frame < 782) {
    // Shot 3 [543..781]: Crystal-Clear Trash Can Rim-Bounce Miss -> Unobstructed Sidewalk Fall!
    if (frame < 675) {
      const t = easeInOut((frame - 543) / 132);
      camPos = [lerp(0.1, 0.5, t), lerp(3.3, 3.6, t), lerp(8.6, 9.4, t)];
      camLook = [lerp(0.1, 0.7, t), 2.0, 0.3];
      camFov = 48;
    } else {
      const t = easeInOut((frame - 675) / 106);
      camPos = [lerp(-0.3, -0.1, t), lerp(3.9, 4.4, t), lerp(8.2, 7.6, t)];
      camLook = [0.1, 1.15, 0.6];
      camFov = 50;
      camShake = frame < 700 ? 0.16 * (1 - (frame - 675) / 25) : 0;
    }
  } else if (frame < 1009) {
    // Shot 4 [782..1008]: Inside CozyCinemaCafeV21 — Clear Sugar Cube Rim-Bounce onto Floor -> Gripped Wand!
    if (frame < 898) {
      const t = easeInOut((frame - 782) / 116);
      camPos = [lerp(0.6, 1.1, t), lerp(3.15, 2.75, t), lerp(5.5, 5.2, t)];
      camLook = [lerp(0.1, 0.55, t), lerp(2.1, 1.65, t), 0.7];
      camFov = 48;
    } else {
      const t = easeInOut((frame - 898) / 110);
      camPos = [lerp(0.4, -0.35, t), 3.25, lerp(5.2, 4.5, t)];
      camLook = [0, 2.65, -0.2];
      camFov = 46;
    }
  } else if (frame < 1203) {
    // Shot 5 [1009..1202]: Golden-Sunset Dramatic GS -> FB Jersey Swap!
    const t = easeInOut((frame - 1009) / 193);
    camPos = [Math.sin(t * 2.2) * 1.8, lerp(3.4, 3.05, t), lerp(7.6, 5.4, t)];
    camLook = [0, 2.5, 0.5];
    camFov = 46;
    camShake = frame >= 1105 && frame < 1126 ? 0.14 * (1 - (frame - 1105) / 21) : 0;
  } else if (frame < 1423) {
    // Shot 6 [1203..1422]: Exact 1:1 Night Press Scrum — 100% Uncropped "FENERBAHÇELİ OLACAK AKTÜRKOĞLU" Banner!
    const t = easeInOut((frame - 1203) / 219);
    camPos = [lerp(0.2, -0.18, t), lerp(3.6, 3.68, t), lerp(7.1, 6.45, t)];
    camLook = [0, 3.6, 0.2];
    camFov = 50;
    camShake = 0.015;
  } else if (frame < 1708) {
    // Shot 7 [1423..1707]: US as Fenerbahçe #10 Fan Snaps & Charges at Kerem!
    if (frame < 1560) {
      const t = easeInOut((frame - 1423) / 137);
      camPos = [lerp(-0.4, 0.3, t), 3.45, lerp(11.6, 10.2, t)];
      camLook = [0, 2.75, 4.2];
      camFov = 48;
      camShake = frame > 1495 ? 0.04 : 0;
    } else {
      const t = easeInOut((frame - 1560) / 147);
      camPos = [lerp(4.6, 5.4, t), lerp(3.8, 3.4, t), lerp(4.8, -0.4, t)];
      camLook = [0, 2.4, lerp(1.2, -2.8, t)];
      camFov = 48;
      camShake = 0.04;
    }
  } else {
    // Shot 8 [1708..2012]: Unobstructed Side-Angle Flying Punch -> Clean V-Formation Finale Around Fallen Kerem!
    if (frame < 1790) {
      const t = easeInOut((frame - 1708) / 82);
      camPos = [lerp(6.1, 5.2, t), lerp(3.6, 3.25, t), lerp(0.9, -0.1, t)];
      camLook = [0, 2.25, -2.1];
      camFov = 50;
      camShake = frame >= 1762 && frame < 1785 ? 0.22 * (1 - (frame - 1762) / 23) : 0.03;
    } else {
      const t = easeInOut((frame - 1790) / 222);
      camPos = [lerp(0.5, -0.3, t), lerp(5.4, 6.4, t), lerp(5.2, 6.8, t)];
      camLook = [0, 1.35, -3.9];
      camFov = 52;
      camShake = frame >= 1825 && frame < 1844 ? 0.14 * (1 - (frame - 1825) / 19) : 0;
    }
  }

  const pressFlash = [1220, 1265, 1315, 1368].reduce((acc, tf) => {
    const d = frame - tf;
    return d >= 0 && d < 6 ? Math.max(acc, 1 - d / 6) : acc;
  }, 0);

  return (
    <AbsoluteFill style={{backgroundColor: '#0b1120'}}>
      <Audio src={staticFile('audio/kerem_town_v22/vo_master.wav')} volume={1.0} />
      <Audio src={staticFile('audio/kerem_town_v22/bgm_master.wav')} volume={1.0} />

      <Sequence from={625} durationInFrames={28}>
        <Audio src={staticFile('audio/kerem_town_v22/sfx_whistle.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={682} durationInFrames={24}>
        <Audio src={staticFile('audio/kerem_town_v22/sfx_thud.wav')} volume={0.82} />
      </Sequence>
      <Sequence from={915} durationInFrames={28}>
        <Audio src={staticFile('audio/kerem_town_v22/sfx_whistle.wav')} volume={0.5} />
      </Sequence>
      <Sequence from={1102} durationInFrames={32}>
        <Audio src={staticFile('audio/kerem_town_v22/sfx_whoosh.wav')} volume={0.78} />
      </Sequence>
      {[1220, 1265, 1315, 1368].map((ff) => (
        <Sequence key={`fl_${ff}`} from={ff} durationInFrames={12}>
          <Audio src={staticFile('audio/kerem_town_v22/sfx_flash.wav')} volume={0.48} />
        </Sequence>
      ))}
      <Sequence from={1708} durationInFrames={156}>
        <Audio src={staticFile('audio/kerem_town_v22/sfx_crowd.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={1762} durationInFrames={22}>
        <Audio src={staticFile('audio/kerem_town_v22/sfx_punch.wav')} volume={0.9} />
      </Sequence>
      <Sequence from={1825} durationInFrames={22}>
        <Audio src={staticFile('audio/kerem_town_v22/sfx_punch.wav')} volume={0.75} />
      </Sequence>

      <ThreeCanvas width={width} height={height} shadows camera={{fov: 46, near: 0.1, far: 420}}>
        <KeremCinemaCam pos={camPos} lookAt={camLook} fov={camFov} shake={camShake} frame={frame} />

        {/* =================================================================
            SHOT 1 [0..438]: EXACT 3D FLORYA PITCH HOOK (Evjwu-YkWIo + REAL AUDIO!)
        ================================================================= */}
        {frame < 439 && (
          <group key="shot1_florya_pitch">
            <TrainingPitchBackdropV22 frame={frame} />
            <KeremActor3D
              variant="gsTraining"
              position={[0.85, 0, -1.6]}
              rotation={[0, -0.38, 0]}
              pose={frame < 130 ? 'idle' : frame < 201 ? 'dramaticGasp' : frame < 350 ? 'talk' : 'dramaticPoint'}
              mood={frame < 115 ? 'happy' : frame < 201 ? 'shocked' : frame < 340 ? 'sideEye' : 'angry'}
              mouthOpen={frame >= 201 ? rms * 0.95 : 0}
              frame={frame}
            />
            <IcardiKidFan3D
              position={[-0.95, 0, 0.85]}
              rotation={[0, Math.PI - 0.52, 0]}
              pose={frame < 201 ? 'talk' : 'idle'}
              mood="deadpan"
              mouthOpen={frame < 201 ? rms * 0.92 : 0}
            />
            <Football3D position={[2.8, 0.36, -0.8]} />
          </group>
        )}

        {/* =================================================================
            SHOT 2 [439..542] & SHOT 3 [543..781]: LIVING TOWN V21 (PIXAR MORNING)
        ================================================================= */}
        {frame >= 439 && frame < 782 && (
          <group key="shot2_3_pixar_morning">
            <LivingTownWorldV21 frame={frame} theme="pixarMorning" />

            {frame < 543 ? (
              <group key="kerem_clones_town">
                <KeremActor3D
                  variant="gsMatch"
                  position={[0, 0, 0.6]}
                  pose="cheerBounce"
                  mood="hype"
                  heldProp="wand"
                  frame={frame}
                />
                <KeremActor3D
                  variant="gsTraining"
                  position={[-3.8, 0, -2.0]}
                  rotation={[0, 0.35, 0]}
                  pose="wave"
                  mood="happy"
                  heldProp="wand"
                  frame={frame}
                  phaseOffset={0.9}
                />
                <KeremActor3D
                  variant="gsMatch"
                  position={[3.8, 0, -1.8]}
                  rotation={[0, -0.35, 0]}
                  pose="rapidPunchRight"
                  mood="angry"
                  frame={frame}
                  phaseOffset={1.6}
                />
                {(() => {
                  const kt = ((frame - 439) / 60) % 1.4;
                  return (
                    <Football3D
                      position={[4.2 + kt * 3.8, 0.5 + kt * 5.2 - kt * kt * 1.6, -1.2 - kt * 2.5]}
                      rotation={[frame * 0.25, frame * 0.18, 0]}
                    />
                  );
                })()}
                <KeremActor3D
                  variant="gsMatch"
                  position={[-4.5, 0, -6.5]}
                  rotation={[0, 0.2, 0]}
                  pose="cheerBounce"
                  mood="proud"
                  heldProp="wand"
                  frame={frame}
                  phaseOffset={2.2}
                />
                <KeremActor3D
                  variant="gsTraining"
                  position={[4.5, 0, -6.5]}
                  rotation={[0, -0.2, 0]}
                  pose="talk"
                  mood="shocked"
                  frame={frame}
                  phaseOffset={3.1}
                />
              </group>
            ) : (
              /* Shot 3: Crystal-Clear Bone-Held Trash Ball -> Rim Bounce Miss -> Clean Sidewalk Fall + Dizzy Stars! */
              <group key="kerem_trash_miss">
                <StreetTrashCan3D position={[1.75, 0, 0.2]} scale={1.15} />
                {(() => {
                  const isHolding = frame < 605;
                  const isInFlight = frame >= 605 && frame < 675;
                  const isFallen = frame >= 675;
                  const fallT = clamp((frame - 675) / 16, 0, 1);

                  // 2-stage comedic rim-bounce trajectory: Hand -> hits far rim of trash can -> bounces wide onto street!
                  let bx = 3.2;
                  let by = 0.25;
                  let bz = 0.3;
                  if (frame >= 605 && frame < 642) {
                    const p = (frame - 605) / 37;
                    bx = lerp(-0.6, 1.85, p);
                    by = lerp(2.25, 2.15, p) + Math.sin(p * Math.PI) * 1.35;
                    bz = lerp(0.55, 0.2, p);
                  } else if (frame >= 642 && frame < 695) {
                    const p = (frame - 642) / 53;
                    bx = lerp(1.85, 3.6, p);
                    by = Math.max(0.25, lerp(2.15, 0.25, p) + Math.sin(p * Math.PI) * 1.15);
                    bz = lerp(0.2, 0.85, p);
                  } else if (frame >= 695) {
                    bx = 3.6;
                    by = 0.25;
                    bz = 0.85;
                  }

                  return (
                    <>
                      <KeremActor3D
                        variant="gsMatch"
                        position={[
                          isFallen ? lerp(-1.55, -1.25, fallT) : -1.55,
                          isFallen ? lerp(0, 0.52, fallT) : 0,
                          isFallen ? lerp(0.55, 1.15, fallT) : 0.55,
                        ]}
                        rotation={[
                          isFallen ? lerp(0, -Math.PI / 2, fallT) : 0,
                          isFallen ? lerp(1.42, 0.25, fallT) : 1.42,
                          isFallen ? lerp(0, 0.18, fallT) : 0,
                        ]}
                        pose={isHolding ? 'talk' : isInFlight ? 'dramaticPoint' : 'dramaticGasp'}
                        mood={isHolding ? 'scheming' : isInFlight ? 'shocked' : 'crying'}
                        heldProp={isHolding ? 'trashBall' : null}
                        frame={frame}
                      />
                      {/* Flying & Bounced Crumpled White Trash Ball (visible AFTER leaving Kerem's right hand!) */}
                      {!isHolding && (
                        <mesh position={[bx, by, bz]} rotation={[frame * 0.22, frame * 0.16, 0]} castShadow>
                          <dodecahedronGeometry args={[0.26, 0]} />
                          <meshStandardMaterial color="#f8fafc" roughness={0.9} />
                        </mesh>
                      )}
                      {/* Rim-Bounce Spark at Frame 642 + Sidewalk Fall Dust & Dizzy Stars! */}
                      <ParticleBurstV20
                        frame={frame}
                        triggerFrame={642}
                        position={[1.85, 2.05, 0.2]}
                        count={18}
                        colors={['#fef08a', '#ffffff']}
                        speed={4.5}
                      />
                      <ParticleBurstV20
                        frame={frame}
                        triggerFrame={685}
                        position={[-1.25, 0.55, 1.15]}
                        count={34}
                        colors={['#e2e8f0', '#cbd5e1', '#fef08a', '#ffffff']}
                        speed={5.5}
                      />
                      {isFallen && fallT > 0.7 && (
                        <DizzyStars3D position={[-1.15, 1.45, -1.65]} frame={frame} />
                      )}
                    </>
                  );
                })()}
                <KeremActor3D
                  variant="gsTraining"
                  position={[4.2, 0, -4.6]}
                  rotation={[0, -0.45, 0]}
                  pose="cheerBounce"
                  mood="proud"
                  heldProp="wand"
                  frame={frame}
                  phaseOffset={1.2}
                />
              </group>
            )}
          </group>
        )}

        {/* =================================================================
            SHOT 4 [782..1008]: ENCLOSED COZY CINEMA CAFE V21 — SUGAR RIM BOUNCE ONTO FLOOR + GRIPPED WAND!
        ================================================================= */}
        {frame >= 782 && frame < 1009 && (
          <group key="shot4_cafe_wand">
            <CozyCinemaCafeV21 frame={frame} />
            <TurkishTeaTableV22 position={[0, 0, 1.1]} />
            {(() => {
              const isHoldingSugar = frame < 835;
              const showWand = frame >= 898;

              // 2-stage Sugar Cube Drop: Hand over glass -> bounces off red tea glass rim -> hops across table -> drops to floor!
              let sx = 1.65;
              let sy = 0.14;
              let sz = 1.25;
              if (frame >= 835 && frame < 862) {
                const p = (frame - 835) / 27;
                sx = lerp(0.1, 0.28, p);
                sy = lerp(2.55, 2.06, p);
                sz = 1.2;
              } else if (frame >= 862 && frame < 892) {
                const p = (frame - 862) / 30;
                sx = lerp(0.28, 1.22, p);
                sy = lerp(2.06, 1.64, p) + Math.sin(p * Math.PI) * 0.45;
                sz = lerp(1.2, 1.25, p);
              } else if (frame >= 892 && frame < 918) {
                const p = (frame - 892) / 26;
                sx = lerp(1.22, 1.65, p);
                sy = lerp(1.64, 0.14, p * p);
                sz = 1.25;
              }

              return (
                <>
                  <KeremActor3D
                    variant="gsMatch"
                    position={[0, 0, -0.55]}
                    pose={isHoldingSugar ? 'talk' : !showWand ? 'dramaticGasp' : frame < 955 ? 'cheerBounce' : 'dramaticPoint'}
                    mood={isHoldingSugar ? 'curious' : !showWand ? 'shocked' : frame < 955 ? 'proud' : 'angry'}
                    heldProp={isHoldingSugar ? 'sugarCube' : showWand ? 'wand' : null}
                    eyeLook={frame >= 955 ? [-0.85, 0.15] : [0, 0]}
                    frame={frame}
                  />
                  {!isHoldingSugar && (
                    <mesh position={[sx, sy, sz]} rotation={[frame * 0.22, frame * 0.18, 0]} castShadow>
                      <boxGeometry args={[0.24, 0.24, 0.24]} />
                      <meshStandardMaterial color="#ffffff" roughness={0.28} />
                    </mesh>
                  )}
                  <ParticleBurstV20
                    frame={frame}
                    triggerFrame={862}
                    position={[0.25, 2.08, 1.2]}
                    count={14}
                    colors={['#ffffff', '#fef08a']}
                    speed={3.2}
                  />
                </>
              );
            })()}
            <KeremActor3D
              variant="gsTraining"
              position={[-3.4, 0, -4.8]}
              rotation={[0, 0.4, 0]}
              pose="idle"
              mood="shocked"
              frame={frame}
            />
          </group>
        )}

        {/* =================================================================
            SHOT 5 [1009..1202]: GOLDEN SUNSET GS -> FB JERSEY TRANSFORMATION!
        ================================================================= */}
        {frame >= 1009 && frame < 1203 && (
          <group key="shot5_gs_to_fb">
            <LivingTownWorldV21 frame={frame} theme="goldenSunset" />
            {(() => {
              const isTransformed = frame >= 1105;
              const spinT = clamp((frame - 1030) / 75, 0, 1);
              const spinY = isTransformed ? 0 : spinT * spinT * Math.PI * 6;
              return (
                <>
                  <KeremActor3D
                    variant={isTransformed ? 'fbArrival' : 'gsMatch'}
                    position={[0, 0, 0.5]}
                    rotation={[0, spinY, 0]}
                    pose={isTransformed ? 'cheerBounce' : 'dramaticGasp'}
                    mood={isTransformed ? 'proud' : 'hype'}
                    frame={frame}
                  />
                  {frame >= 1030 && frame < 1140 && (
                    <EnergyAuraV20
                      frame={frame}
                      position={[0, 0, 0.5]}
                      color="#facc15"
                      secondaryColor="#1e3a8a"
                      scale={1.18}
                      intensity={1.15}
                    />
                  )}
                  <ShockwaveDomeV20
                    frame={frame}
                    triggerFrame={1105}
                    position={[0, 1.5, 0.5]}
                    color="#facc15"
                    maxRadius={11}
                  />
                  <ParticleBurstV20
                    frame={frame}
                    triggerFrame={1105}
                    position={[0, 2.4, 0.5]}
                    count={56}
                    colors={['#facc15', '#1e3a8a', '#ffffff', '#38bdf8']}
                    speed={9.5}
                  />
                </>
              );
            })()}
          </group>
        )}

        {/* =================================================================
            SHOT 6 [1203..1422]: EXACT 1:1 NIGHT PRESS SCRUM (FULL BANNER + BONE-LOCKED CAP/SCARF!)
            SHOT 7 [1423..1707]: US AS FENERBAHÇE #10 FAN SNAPS & SPRINTS!
            SHOT 8 [1708..2012]: FULL KADIKÖY FENERBAHÇE MOB ATTACK!
        ================================================================= */}
        {frame >= 1203 && (
          <group key="shot6_7_8_night_climax">
            <LivingTownWorldV21 frame={frame} theme="neonRainNight" />

            {pressFlash > 0 && (
              <pointLight position={[0, 4.2, 4.5]} color="#ffffff" intensity={pressFlash * 85} distance={22} />
            )}
            {frame >= 1423 && frame < 1565 && (
              <pointLight position={[0, 4.8, 8.5]} color="#ffe4b5" intensity={28} distance={20} decay={1.6} />
            )}

            {frame < 1423 ? (
              <group key="vid2_press_scrum">
                <KeremActor3D
                  variant="fbArrival"
                  position={[0, 0, 0.6]}
                  pose="talk"
                  mood="proud"
                  mouthOpen={rms * 0.98}
                  frame={frame}
                />
                {/* Properly Sized Overhead Banner — 100% of "FENERBAHÇELİ OLACAK AKTÜRKOĞLU" Visible Inside Frame! */}
                <mesh position={[0, 5.18, -0.35]} rotation={[0.08, 0, Math.sin(frame * 0.08) * 0.02]} castShadow>
                  <boxGeometry args={[4.45, 1.12, 0.08]} />
                  <meshStandardMaterial map={bannerTex} roughness={0.5} />
                </mesh>
                <FenerbahceFan3D
                  position={[2.55, 0, 0.2]}
                  rotation={[0, -0.25, 0]}
                  pose="cheerBounce"
                  mood="hype"
                  scale={1.06}
                  headwear="shortQuiff"
                  phaseOffset={0.5}
                />
                <FenerbahceFan3D
                  position={[-2.55, 0, 0.35]}
                  rotation={[0, 0.3, 0]}
                  pose="wave"
                  mood="happy"
                  scale={1.04}
                  headwear="cap"
                  phaseOffset={1.3}
                />
                <PressScrumMics3D position={[0.1, 2.38, 1.65]} />
              </group>
            ) : frame < 1708 ? (
              <group key="fb_fan_snap_charge">
                {(() => {
                  const isCharging = frame >= 1560;
                  const ct = clamp((frame - 1560) / 145, 0, 1);
                  const usZ = isCharging ? lerp(5.2, -0.4, ct) : 4.5;
                  const keremZ = isCharging ? lerp(-2.2, -4.4, ct) : -2.2;
                  return (
                    <>
                      <FenerbahceFan3D
                        position={[0, 0, usZ]}
                        rotation={[0, isCharging ? Math.PI : 0, 0]}
                        pose={isCharging ? 'run' : frame < 1495 ? 'stompRage' : 'dramaticPoint'}
                        mood="fireRage"
                        mouthOpen={!isCharging ? rms * 0.9 : 0.75}
                        scale={1.05}
                        withScarf
                        headwear="messyModern"
                      />
                      {(
                        [
                          [-2.8, isCharging ? 2.2 : -2.0, 'cap'],
                          [2.8, isCharging ? 2.0 : -2.0, 'backwardsCap'],
                          [0.0, isCharging ? 3.8 : -3.4, 'shortQuiff'],
                        ] as const
                      ).map(([ox, oz, hw], i) => (
                        <FenerbahceFan3D
                          key={i}
                          position={[ox, 0, usZ + oz]}
                          rotation={[0, isCharging ? Math.PI : 0, 0]}
                          pose={isCharging ? 'run' : 'stompRage'}
                          mood="angry"
                          headwear={hw}
                          phaseOffset={i * 0.7}
                        />
                      ))}
                      <KeremActor3D
                        variant="fbArrival"
                        position={[0, 0, keremZ]}
                        rotation={[0, 0, 0]}
                        pose={isCharging ? 'walk' : 'dramaticGasp'}
                        mood="terrified"
                        mouthOpen={0.7}
                        frame={frame}
                      />
                    </>
                  );
                })()}
              </group>
            ) : (
              <group key="fb_mob_attack_finale">
                <StreetTrashCan3D position={[-3.1, 0, -4.6]} scale={1.1} />
                {(() => {
                  const hit = frame >= 1762;
                  const flyT = clamp((frame - 1762) / 28, 0, 1);
                  const keremY = hit ? (flyT < 0.85 ? 0.5 + Math.sin(flyT * Math.PI) * 2.4 : 0.48) : 0;
                  const keremZ = hit ? lerp(-2.4, -4.6, flyT) : -2.4;
                  const keremRotX = hit ? lerp(0, -Math.PI / 2, flyT) : 0;

                  const lungeT = clamp((frame - 1708) / 54, 0, 1);
                  const stepAsideT = clamp((frame - 1800) / 30, 0, 1);
                  const usX = hit ? lerp(0, -3.15, stepAsideT) : 0;
                  const usZ = hit ? lerp(-1.4, -2.3, stepAsideT) : lerp(0.8, -1.4, lungeT);

                  return (
                    <>
                      {/* US — Clean V-Formation Left Foreground after Punch! */}
                      <FenerbahceFan3D
                        position={[usX, 0, usZ]}
                        rotation={[0, hit && frame > 1800 ? 0.42 : Math.PI, 0]}
                        pose={frame < 1752 ? 'run' : frame < 1815 ? 'rapidPunchRight' : 'cheerBounce'}
                        mood={frame < 1815 ? 'fireRage' : 'laugh'}
                        scale={1.06}
                        withScarf
                        headwear="messyModern"
                      />
                      {/* 3 Kadıköy FB Fans in Clean Spaced V-Formation (ZERO overlapping!) */}
                      {(
                        [
                          [3.15, -2.3, -0.42, 'cap'],
                          [-2.1, -6.4, 0.35, 'backwardsCap'],
                          [2.1, -6.4, -0.35, 'shortQuiff'],
                        ] as const
                      ).map(([fx, fz, fry, hw], i) => (
                        <FenerbahceFan3D
                          key={i}
                          position={[fx, 0, fz]}
                          rotation={[0, fry, 0]}
                          pose={frame < 1825 ? 'rapidPunchRight' : 'cheerBounce'}
                          mood={frame < 1825 ? 'angry' : 'hype'}
                          headwear={hw}
                          phaseOffset={i * 0.85}
                        />
                      ))}
                      <KeremActor3D
                        variant="fbArrival"
                        position={[0, keremY, keremZ]}
                        rotation={[keremRotX, 0, hit ? 0.18 : 0]}
                        pose={hit ? 'talk' : 'dramaticGasp'}
                        mood={hit ? 'crying' : 'terrified'}
                        heldProp={hit && frame > 1810 ? 'wand' : null}
                        frame={frame}
                      />
                      <ShockwaveDomeV20
                        frame={frame}
                        triggerFrame={1762}
                        position={[0, 2.2, -2.4]}
                        color="#facc15"
                        maxRadius={10}
                      />
                      <ParticleBurstV20
                        frame={frame}
                        triggerFrame={1762}
                        position={[0, 2.4, -2.4]}
                        count={60}
                        colors={['#facc15', '#1e3a8a', '#ffffff', '#ef4444']}
                        speed={11}
                      />
                      <ParticleBurstV20
                        frame={frame}
                        triggerFrame={1825}
                        position={[0, 1.2, -4.4]}
                        count={42}
                        colors={['#facc15', '#38bdf8', '#ffffff']}
                        speed={8.5}
                      />
                    </>
                  );
                })()}
              </group>
            )}
          </group>
        )}
      </ThreeCanvas>

      <AnimeImpactFrameV20 triggerFrames={[1762, 1825]} durationFrames={3} />
      <CinemaLensV19Overlay />
      <ViralPopCaptionV22 segments={MANIFEST.segments} bottom={220} fontSize={62} />
    </AbsoluteFill>
  );
};
