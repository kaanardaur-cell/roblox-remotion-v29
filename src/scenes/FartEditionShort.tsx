import React, {useLayoutEffect} from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import cuesData from '../data/fart-edition-cues.json';
import {RobloxTown, type TownMood} from '../scene/RobloxTown';
import {HomeGymRoom} from '../locations/HomeGymRoom';
import {BasketballCourt} from '../locations/BasketballCourt';
import {DiscoLivingRoom} from '../locations/DiscoLivingRoom';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {
  BarbellProp,
  FartCloud,
  SirCooALotPigeon,
} from '../components/FartProps';

export const FART_EDITION_DURATION = cuesData.durationInFrames;
const CAPTIONS = cuesData.captions as CaptionCue[];

interface ShotCamera {
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

const CameraController: React.FC<ShotCamera> = ({pos, lookAt, fov}) => {
  const {camera, gl, scene} = useThree();
  useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    if ('fov' in camera && typeof camera.fov === 'number') {
      (camera as {fov: number}).fov = fov;
    }
    camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    camera.updateProjectionMatrix();
    gl.render(scene, camera);
  }, [camera, gl, scene, pos[0], pos[1], pos[2], lookAt[0], lookAt[1], lookAt[2], fov]);
  return null;
};

function lerp(a: number, b: number, t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return a + (b - a) * c;
}

export const FartEditionShort: React.FC<{hideHud?: boolean}> = ({hideHud = false}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const isGym = (frame >= 490 && frame < 653) || (frame >= 917 && frame < 1006);
  const isCourt = frame >= 653 && frame < 852;
  const isDisco = frame >= 1086;
  const townMood: TownMood = frame >= 852 ? 'night' : 'day';

  // Camera cuts (same 42.0s timeline & order)
  let cam: ShotCamera;
  if (frame < 62) {
    const t = frame / 62;
    cam = {
      pos: [lerp(-7.5, -3.5, t), 4.0, 7.6],
      lookAt: [lerp(-5.5, -2.5, t), 3.2, -0.5],
      fov: 48,
    };
  } else if (frame < 140) {
    const t = (frame - 62) / 78;
    cam = {
      pos: [lerp(-1.8, -2.2, t), 3.8, lerp(7.4, 6.8, t)],
      lookAt: [-2.5, 3.3, 0.5],
      fov: 45,
    };
  } else if (frame < 207) {
    const t = (frame - 140) / 67;
    cam = {
      pos: [-10.0, 3.8, lerp(6.6, 5.8, t)],
      lookAt: [-11.0, 3.3, -1.5],
      fov: 46,
    };
  } else if (frame < 295) {
    const t = (frame - 207) / 88;
    cam = {
      pos: [11.6, 3.8, lerp(7.2, 6.4, t)],
      lookAt: [11.3, 3.3, -3.2],
      fov: 48,
    };
  } else if (frame < 400) {
    const t = (frame - 295) / 105;
    cam = {
      pos: [lerp(-0.6, 0.6, t), 4.6, 4.2],
      lookAt: [0, 3.8, -8.8],
      fov: 44,
    };
  } else if (frame < 490) {
    const t = (frame - 400) / 90;
    cam = {
      pos: [0, 4.2, 8.0],
      lookAt: [lerp(-2.5, 2.5, t), 5.0, -4.0],
      fov: 50,
    };
  } else if (frame < 574) {
    const t = (frame - 490) / 84;
    cam = {
      pos: [lerp(1.2, 0.4, t), 3.6, 7.6],
      lookAt: [0, 3.2, 0.5],
      fov: 46,
    };
  } else if (frame < 605) {
    // Push-ups front-3/4 angle
    const t = (frame - 574) / 31;
    cam = {
      pos: [lerp(3.2, 2.6, t), 2.8, 6.2],
      lookAt: [0, 1.4, 0.5],
      fov: 48,
    };
  } else if (frame < 653) {
    // Overhead Barbell Press
    const t = (frame - 605) / 48;
    cam = {
      pos: [0, 4.4, lerp(8.8, 8.0, t)],
      lookAt: [0, 4.0, 0.5],
      fov: 48,
    };
  } else if (frame < 717) {
    const t = (frame - 653) / 64;
    cam = {
      pos: [2.5, 3.8, lerp(7.8, 7.0, t)],
      lookAt: [2.0, 3.4, 1.0],
      fov: 46,
    };
  } else if (frame < 806) {
    const t = (frame - 717) / 89;
    cam = {
      pos: [lerp(5.5, 8.2, t), 6.0, 14.2],
      lookAt: [lerp(6.8, 10.8, t), 5.6, 0],
      fov: 50,
    };
  } else if (frame < 852) {
    const t = (frame - 806) / 46;
    cam = {
      pos: [3.2, 3.8, lerp(7.6, 6.8, t)],
      lookAt: [1.4, 3.4, 0.5],
      fov: 46,
    };
  } else if (frame < 917) {
    const t = (frame - 852) / 65;
    cam = {
      pos: [0, 4.2, 8.0],
      lookAt: [lerp(-3.0, 0.5, t), 3.3, 0],
      fov: 48,
    };
  } else if (frame < 1006) {
    // Pulled back so Toby (-3.4), Marge (0), Gus (+3.4) all fit cleanly inside 9:16
    const t = (frame - 917) / 89;
    cam = {
      pos: [0, 4.6, lerp(16.8, 16.0, t)],
      lookAt: [0, 2.8, 0],
      fov: 52,
    };
  } else if (frame < 1086) {
    const t = (frame - 1006) / 80;
    cam = {
      pos: [0.6, 3.8, lerp(7.4, 6.6, t)],
      lookAt: [0, 3.3, 1.0],
      fov: 46,
    };
  } else if (frame < 1180) {
    // Pulled back 2.5 studs so Protagonist fits fully on left side of 9:16
    const t = (frame - 1086) / 94;
    cam = {
      pos: [-0.5, 4.0, lerp(11.8, 11.0, t)],
      lookAt: [-0.5, 2.3, 0],
      fov: 48,
    };
  } else {
    const t = (frame - 1180) / 82;
    cam = {
      pos: [0, 2.1, lerp(4.8, 4.2, t)],
      lookAt: [0, 1.3, 0.5],
      fov: 45,
    };
  }

  // Dynamic motion transforms
  const hookWalkX = lerp(-6.5, -2.5, Math.min(1, frame / 62));
  const gusX = lerp(-3.0, 3.0, Math.max(0, Math.min(1, (frame - 400) / 90)));
  const gusY = 4.6 + Math.sin(frame * 0.25) * 0.35;

  // Barbell press synced strictly to both hands (chest +1.15 forward -> Head.Y + 1.3 overhead)
  const pressT = Math.max(0, (frame - 605) / 30);
  const pressRep = 0.5 - 0.5 * Math.cos(pressT * 6.5);
  const barbellY = lerp(4.45, 5.95, pressRep);
  const barbellZ = lerp(1.65, 0.85, pressRep);

  // Slam dunk arc (717..776 airborne dunk -> 776..806 ball falls through rim & bounces)
  const dunkElapsed = frame - 717;
  const jumpU = Math.max(0, Math.min(1, dunkElapsed / 56));
  const dunkX = lerp(2.0, 10.0, jumpU);
  const dunkY = Math.sin(jumpU * Math.PI) * 5.4;
  const ballDropped = dunkElapsed >= 54;
  const dropT = Math.max(0, (dunkElapsed - 54) / 32);
  const freeBallY =
    dropT < 0.65
      ? lerp(7.4, 0.55, dropT / 0.65)
      : 0.55 + Math.abs(Math.sin(((dropT - 0.65) / 0.35) * Math.PI)) * 1.35;

  const nightWalkX = lerp(-3.5, 0.5, Math.max(0, Math.min(1, (frame - 852) / 65)));

  // Toby 3-phase pose in Shot 3 (140..207)
  const tobyPose = frame < 164 ? 'talk' : frame < 185 ? 'strain' : 'recoil';
  const tobyFace = frame < 164 ? 'laugh' : frame < 185 ? 'angry' : 'bigSmile';

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      <Audio src={staticFile('audio/fart-edition.wav')} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows
        dpr={1}
        camera={{fov: 46, near: 0.1, far: 280, position: [0, 4, 8]}}
      >
        <CameraController pos={cam.pos} lookAt={cam.lookAt} fov={cam.fov} />

        {isGym ? (
          <>
            <HomeGymRoom />

            {frame < 653 ? (
              <>
                {frame < 574 ? (
                  <RobloxSeedCharacter
                    outfit="Street_Hoodie_Green"
                    hair="Brown_Floof"
                    face="angry"
                    skinColor="#F2CCA8"
                    pose="curl"
                    heldProp="dumbbells"
                    position={[0, 0.05, 0.5]}
                    rotation={[0, 0, 0]}
                  />
                ) : frame < 605 ? (
                  <RobloxSeedCharacter
                    outfit="Street_Hoodie_Green"
                    hair="Brown_Floof"
                    face="angry"
                    skinColor="#F2CCA8"
                    pose="pushup"
                    position={[0, 0.05, 0.8]}
                    rotation={[0, 0.25, 0]}
                  />
                ) : (
                  <>
                    <RobloxSeedCharacter
                      outfit="Street_Hoodie_Green"
                      hair="Brown_Floof"
                      face="angry"
                      skinColor="#F2CCA8"
                      pose="press"
                      position={[0, 0.05, 0.5]}
                      rotation={[0, 0, 0]}
                      phaseOffset={-(605 / 30)}
                    />
                    <BarbellProp position={[0, barbellY, barbellZ]} />
                  </>
                )}
              </>
            ) : (
              <>
                {/* Twist 2: Toby, Marge & Gus spaced 3.4 units apart, all fitting 100% inside 9:16 */}
                <RobloxSeedCharacter
                  outfit="Casual_Bacon_Jacket"
                  hair="Black_Messy_Anime"
                  face="angry"
                  skinColor="#E6B891"
                  pose="curl"
                  heldProp="dumbbells"
                  position={[-3.4, 0.05, 0.5]}
                  rotation={[0, 0.12, 0]}
                />

                <RobloxSeedCharacter
                  outfit="School_Cardigan"
                  hair="Blonde_Bob"
                  face="angry"
                  skinColor="#F5DEC9"
                  pose="karate"
                  position={[0, 0.05, -1.2]}
                  rotation={[0, 0, 0]}
                  phaseOffset={0.5}
                />

                <RobloxSeedCharacter
                  outfit="Teacher_Suspenders"
                  hair="Blonde"
                  face="angry"
                  skinColor="#D9A173"
                  pose="pushup"
                  position={[3.4, 0.05, 0.8]}
                  rotation={[0, -0.22, 0]}
                  phaseOffset={1.1}
                />
              </>
            )}
          </>
        ) : isCourt ? (
          <>
            <BasketballCourt />

            {frame < 717 && (
              <>
                <RobloxSeedCharacter
                  outfit="Casual_Bacon_Jacket"
                  hair="Black_Messy_Anime"
                  face="laugh"
                  skinColor="#E6B891"
                  pose="laughPoint"
                  position={[2.0, 0.08, 1.0]}
                  rotation={[0, -0.25, 0]}
                />
                <RobloxSeedCharacter
                  outfit="Office_RedTie"
                  hair="Blonde"
                  face="laugh"
                  skinColor="#F5DEC9"
                  pose="wave"
                  position={[-2.2, 0.08, -2.0]}
                  rotation={[0, 0.3, 0]}
                  phaseOffset={0.6}
                />
                <RobloxSeedCharacter
                  outfit="Hospital_Patient"
                  hair="Cute_Girl"
                  face="bigSmile"
                  skinColor="#D9A173"
                  pose="laughPoint"
                  position={[5.8, 0.08, -2.0]}
                  rotation={[0, -0.3, 0]}
                  phaseOffset={1.2}
                />
              </>
            )}

            {frame >= 717 && frame < 806 && (
              <>
                <RobloxSeedCharacter
                  outfit="Street_Hoodie_Green"
                  hair="Brown_Floof"
                  face="angry"
                  skinColor="#F2CCA8"
                  pose={ballDropped ? 'strain' : 'dunk'}
                  heldProp={ballDropped ? null : 'basketball'}
                  position={[dunkX, 0.08 + dunkY, 0]}
                  rotation={[0, Math.PI / 2, 0]}
                  phaseOffset={ballDropped ? 0 : -(717 / 30) - (frame - 717) * (1 / 30 - 1 / 54)}
                />
                {ballDropped && (
                  <mesh position={[11.4, freeBallY, 0]} castShadow>
                    <sphereGeometry args={[0.5, 16, 16]} />
                    <meshStandardMaterial color="#ea580c" roughness={0.45} />
                  </mesh>
                )}
              </>
            )}

            {frame >= 806 && (
              <>
                <RobloxSeedCharacter
                  outfit="Street_Hoodie_Green"
                  hair="Brown_Floof"
                  face="smug"
                  skinColor="#F2CCA8"
                  pose="smugFold"
                  position={[2.2, 0.08, 0.5]}
                  rotation={[0, -0.35, 0]}
                />
                <RobloxSeedCharacter
                  outfit="Casual_Bacon_Jacket"
                  hair="Black_Messy_Anime"
                  face="shocked"
                  skinColor="#E6B891"
                  pose="shocked"
                  position={[-2.2, 0.08, 0.5]}
                  rotation={[0, 0.45, 0]}
                  phaseOffset={0.8}
                />
              </>
            )}
          </>
        ) : isDisco ? (
          <>
            <DiscoLivingRoom />

            {frame < 1180 ? (
              <>
                <RobloxSeedCharacter
                  outfit="Street_Hoodie_Green"
                  hair="Brown_Floof"
                  face="laugh"
                  skinColor="#F2CCA8"
                  pose="cheerBounce"
                  position={[-2.6, 0.05, -0.5]}
                  rotation={[0, 0.35, 0]}
                />
                <SirCooALotPigeon position={[1.4, 0.06, 0.5]} breakdance={true} />
              </>
            ) : (
              <>
                <SirCooALotPigeon
                  position={[0, 0.06, 0.5]}
                  breakdance={false}
                  squeakHop={frame >= 1188 && frame < 1200}
                  wink={frame >= 1200}
                />
                {frame >= 1188 && frame < 1215 && (
                  <FartCloud position={[0, 0.35, -0.45]} scale={0.65} seed={7} />
                )}
              </>
            )}
          </>
        ) : (
          <>
            <RobloxTown mood={townMood} showLawBillboard={false} hideSigns={true} />

            {/* Hook 1 & 2: NoseClip welded to FaceMount, active marching */}
            {frame < 140 && (
              <>
                <RobloxSeedCharacter
                  outfit="Street_Hoodie_Green"
                  hair="Brown_Floof"
                  face="smug"
                  skinColor="#F2CCA8"
                  pose="march"
                  wearingNoseClip={true}
                  position={[frame < 62 ? hookWalkX : -2.5, 0.2, 0.5]}
                  rotation={[0, frame < 62 ? Math.PI / 2 : 0.2, 0]}
                />
                <RobloxSeedCharacter
                  outfit="Office_RedTie"
                  hair="Blonde"
                  face="silly"
                  skinColor="#F5DEC9"
                  pose="walk"
                  position={[1.8, 0.2, -2.8]}
                  rotation={[0, -Math.PI / 2, 0]}
                  phaseOffset={0.5}
                />
                <FartCloud position={[2.6, 0.9, -2.8]} scale={1.1} seed={1} />
              </>
            )}

            {/* World 1: Toby 3-phase Crosswalk Blast */}
            {frame >= 140 && frame < 207 && (
              <>
                <RobloxSeedCharacter
                  outfit="Casual_Bacon_Jacket"
                  hair="Black_Messy_Anime"
                  face={tobyFace}
                  skinColor="#E6B891"
                  pose={tobyPose}
                  heldProp="beancan"
                  position={[-11.0, 0.2, -1.5]}
                  rotation={[0, 0.2, 0]}
                />
                {frame >= 180 && (
                  <FartCloud position={[-11.2, 1.0, -2.8]} scale={1.45} seed={2} />
                )}
              </>
            )}

            {/* World 2: Marge Megaphone (cleanly welded in hand, zero stray waist ring) */}
            {frame >= 207 && frame < 295 && (
              <>
                <RobloxSeedCharacter
                  outfit="School_Cardigan"
                  hair="Blonde_Bob"
                  face="angry"
                  skinColor="#F5DEC9"
                  pose={frame < 245 ? 'megaphone' : 'recoil'}
                  heldProp="megaphone"
                  position={[11.5, 0.2, -3.2]}
                  rotation={[0, -0.15, 0]}
                />
                {frame >= 235 && (
                  <FartCloud position={[11.4, 1.0, -4.6]} scale={1.5} seed={3} />
                )}
              </>
            )}

            {/* World 3: Mayor Barnaby Golden Trumpet */}
            {frame >= 295 && frame < 400 && (
              <>
                <RobloxSeedCharacter
                  outfit="Mayor_Tuxedo"
                  hair="Bacon_Brown"
                  face="smug"
                  skinColor="#F5DEC9"
                  pose="trumpet"
                  heldProp="trumpet"
                  position={[0, 1.0, -9.5]}
                  rotation={[0, 0, 0]}
                />
                <FartCloud position={[0, 1.8, -10.8]} scale={1.5} seed={4} />
                <RobloxSeedCharacter
                  outfit="Waiter_Vest"
                  hair="Brown_Floof"
                  face="disgusted"
                  skinColor="#D9A173"
                  pose="shocked"
                  position={[-3.6, 0.2, -3.5]}
                  rotation={[0, Math.PI - 0.3, 0]}
                  phaseOffset={0.4}
                />
                <RobloxSeedCharacter
                  outfit="Chef_Checkered"
                  hair="Cute_Girl"
                  face="ohMy"
                  skinColor="#C68659"
                  pose="shocked"
                  position={[3.6, 0.2, -3.5]}
                  rotation={[0, Math.PI + 0.3, 0]}
                  phaseOffset={1.1}
                />
              </>
            )}

            {/* World 4: Grandpa Gus Jetpack (facing FRONT-3/4 toward camera!) */}
            {frame >= 400 && frame < 490 && (
              <>
                <RobloxSeedCharacter
                  outfit="Teacher_Suspenders"
                  hair="Blonde"
                  face="bigSmile"
                  skinColor="#D9A173"
                  pose="jetpack"
                  position={[gusX, gusY, -4.0]}
                  rotation={[0, 0.35, 0]}
                />
                <FartCloud position={[gusX - 0.4, gusY - 0.7, -4.4]} scale={1.6} seed={5} />
              </>
            )}

            {/* Twist 1: Night Street */}
            {frame >= 852 && frame < 917 && (
              <RobloxSeedCharacter
                outfit="Street_Hoodie_Green"
                hair="Brown_Floof"
                face="confused"
                skinColor="#F2CCA8"
                pose="march"
                position={[nightWalkX, 0.2, 1.5]}
                rotation={[0, Math.PI / 2, 0]}
              />
            )}

            {/* Burrito 1: Night Street (Mega-Burrito welded cleanly in Right hand, biting animation) */}
            {frame >= 1006 && frame < 1086 && (
              <RobloxSeedCharacter
                outfit="Street_Hoodie_Green"
                hair="Brown_Floof"
                face="bigSmile"
                skinColor="#F2CCA8"
                pose="burritoBite"
                heldProp="burrito"
                position={[0, 0.2, 1.0]}
                rotation={[0, 0.15, 0]}
              />
            )}
          </>
        )}
      </ThreeCanvas>

      {/* Subtitles ONLY — zero floating cards, badges, or emojis */}
      {!hideHud && <ShortsHUD captions={CAPTIONS} />}
    </AbsoluteFill>
  );
};
