import React, {useLayoutEffect} from 'react';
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
import {RobloxTown} from '../scene/RobloxTown';
import {YaoMingCourt} from '../locations/YaoMingCourt';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {DROP_START_FRAME, BLOCK_HIT_FRAME, BOOM_2, frame_B1, frame_B2, frame_B3} from '../beatMap';

export const YAO_MING_DURATION = 1380; // 23.0s @ 60 FPS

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

/** 14-unit tall streetlamp pole */
const StreetLamp14: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 7.0, 0]} castShadow>
      <cylinderGeometry args={[0.16, 0.22, 14.0, 10]} />
      <NoiseMaterial kind="metal" color="#1e293b" roughness={0.45} />
    </mesh>
    <mesh position={[0.7, 13.8, 0]} castShadow>
      <boxGeometry args={[1.6, 0.22, 0.22]} />
      <NoiseMaterial kind="metal" color="#334155" roughness={0.45} />
    </mesh>
    <mesh position={[1.35, 13.55, 0]}>
      <boxGeometry args={[0.55, 0.25, 0.4]} />
      <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={1.2} />
    </mesh>
  </group>
);

export const InThisTownYaoMing: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  // Exact impact frames locked to measured audio transients
  const blockImpactFrame = BLOCK_HIT_FRAME; // 576 (9.60s)
  const crossoverSlamFrame = BOOM_2; // 763 (12.72s)
  const walkInStart = 258; // 4.30s
  const blockShotStart = 468; // 7.80s
  const crossShotStart = 708; // 11.80s
  const bridgeStart = 960; // 16.00s

  const isCourt = frame >= DROP_START_FRAME;

  // 3-frame pure white flash on Drop (129..131); 2-frame flash on BLOCK_HIT_FRAME, BOOM_2, and B1..B3
  const isDropFlash3 = frame === DROP_START_FRAME + 2;
  const isImpact1 =
    frame === DROP_START_FRAME ||
    frame === blockImpactFrame ||
    frame === crossoverSlamFrame ||
    frame === frame_B1 ||
    frame === frame_B2 ||
    frame === frame_B3;
  const isImpact2 =
    frame === DROP_START_FRAME + 1 ||
    frame === blockImpactFrame + 1 ||
    frame === crossoverSlamFrame + 1 ||
    frame === frame_B1 + 1 ||
    frame === frame_B2 + 1 ||
    frame === frame_B3 + 1;
  const flashOpacity = isImpact1 ? 0.95 : isImpact2 ? 0.62 : isDropFlash3 ? 0.28 : 0;

  // Punch-zoom & directional shake decaying over 14-18 frames after each impact
  const sinceHit = (b: number, len = 16) => (frame >= b && frame < b + len ? frame - b : -1);
  const activeBoomOffset =
    sinceHit(frame_B3, 18) >= 0
      ? sinceHit(frame_B3, 18)
      : sinceHit(frame_B2, 14) >= 0
        ? sinceHit(frame_B2, 14)
        : sinceHit(frame_B1, 14) >= 0
          ? sinceHit(frame_B1, 14)
          : sinceHit(crossoverSlamFrame) >= 0
            ? sinceHit(crossoverSlamFrame)
            : sinceHit(blockImpactFrame) >= 0
              ? sinceHit(blockImpactFrame)
              : sinceHit(DROP_START_FRAME);
  const impactLen = frame >= frame_B1 && frame < frame_B3 ? 14 : frame >= frame_B3 ? 18 : 16;
  const punchDecay = activeBoomOffset >= 0 ? Math.max(0, 1 - activeBoomOffset / impactLen) : 0;
  const shakeDir = frame >= frame_B2 && frame < frame_B3 ? -1 : 1;
  const heavyShake = punchDecay > 0 ? Math.sin(frame * 2.5) * 0.55 * punchDecay * shakeDir : 0;
  const punchFovDelta =
    frame >= frame_B1 && frame < frame_B3
      ? punchDecay * 6.5 // 1.15x punch-zoom on B1/B2
      : punchDecay * 7.5; // ~1.18x punch-zoom on Drop, B3 & BOOMs

  // Act 0: Solo Protagonist street walk (0 .. DROP_START_FRAME - 1)
  const protagStreetX = lerp(-3.0, 1.2, Math.min(1, frame / DROP_START_FRAME));

  let cam: ShotCamera;
  if (frame < DROP_START_FRAME) {
    cam = {
      pos: [protagStreetX + 1.8, 3.6, 7.8],
      lookAt: [protagStreetX, 3.1, 1.5],
      fov: 46,
    };
  } else if (frame < walkInStart) {
    // 2.15s - 4.30s: 1st Explosion = OPENING SLAM DUNK through RimCenter
    const t = (frame - DROP_START_FRAME) / Math.max(1, walkInStart - DROP_START_FRAME);
    cam = {
      pos: [lerp(4.5, 6.2, t) + heavyShake, lerp(10.8, 7.5, t) + heavyShake * 0.45, 21.0],
      lookAt: [10.8, lerp(15.2, 12.2, t), 0],
      fov: 52 - punchFovDelta,
    };
  } else if (frame < blockShotStart) {
    // 4.30s - 7.80s: Giant Court Walk-In (+22 deg upward pitch, distance = 15, subtle beat pulses)
    const walkZ = lerp(-7.5, 1.5, (frame - walkInStart) / Math.max(1, blockShotStart - walkInStart));
    const walkPulse = (frame - walkInStart) % 30 < 6 ? Math.sin(((frame - walkInStart) % 30) * 0.5) * 1.4 : 0;
    cam = {
      pos: [0, 2.2, walkZ + 15.0],
      lookAt: [0, 8.26, walkZ],
      fov: 50 - walkPulse,
    };
  } else if (frame < crossShotStart) {
    // 7.80s - 11.80s: Chase-Down Block (hit at BLOCK_HIT_FRAME = 576)
    const t = (frame - blockShotStart) / Math.max(1, crossShotStart - blockShotStart);
    cam = {
      pos: [lerp(3.5, 5.8, t) + heavyShake, 7.2 + heavyShake * 0.4, 21.0],
      lookAt: [lerp(6.8, 9.8, t), 11.5, 0],
      fov: 50 - punchFovDelta,
    };
  } else if (frame < bridgeStart) {
    // 11.80s - 16.00s: Ankle-Breaker Crossover (slam at BOOM_2 = 763)
    const t = (frame - crossShotStart) / Math.max(1, bridgeStart - crossShotStart);
    cam = {
      pos: [lerp(-4.0, 1.5, t) + heavyShake, 3.4 + heavyShake * 0.3, 18.0],
      lookAt: [lerp(-3.5, 1.5, t), 6.2, 1.0],
      fov: 50 - punchFovDelta,
    };
  } else if (frame < frame_B1) {
    // 16.00s -> frame_B1 - 1: Clean Pre-Hit Bridge (dynamic low-angle rising approach into B1 dunk)
    const t = (frame - bridgeStart) / Math.max(1, frame_B1 - bridgeStart);
    const ease = t * t * (3 - 2 * t);
    cam = {
      pos: [lerp(-6.5, 5.0, ease), lerp(3.8, 6.5, ease), lerp(22.0, 15.5, ease)],
      lookAt: [lerp(-1.5, 9.5, ease), lerp(6.0, 13.8, ease), 0],
      fov: lerp(54, 44, ease),
    };
  } else if (frame < frame_B2) {
    // Exact frame_B1 (1st BUM! — SMAÇ): Baseline upward hoop angle
    const t = (frame - frame_B1) / Math.max(1, frame_B2 - frame_B1);
    cam = {
      pos: [16.5 + heavyShake * 0.7, lerp(2.8, 3.4, t) + heavyShake * 0.4, 9.5],
      lookAt: [9.8, 15.6, 0],
      fov: 50 - punchFovDelta,
    };
  } else if (frame < frame_B3) {
    // Exact frame_B2 (2nd BUM! — BLOK): Side-rim upward angle
    const t = (frame - frame_B2) / Math.max(1, frame_B3 - frame_B2);
    cam = {
      pos: [0.5 + heavyShake * 0.75, lerp(9.5, 10.5, t) + heavyShake * 0.4, 21.0],
      lookAt: [7.5, 13.5, -1.5],
      fov: 52 - punchFovDelta,
    };
  } else {
    // Exact frame_B3 (3rd BUM! — BAKIŞ): Ultra-low-angle Staredown Finale through 1380 (23.0s)
    const t = (frame - frame_B3) / Math.max(1, YAO_MING_DURATION - frame_B3);
    const beatKick = (frame - frame_B3) % 30 < 6 ? Math.sin((frame - frame_B3) * 1.2) * 0.25 : 0;
    const subVertShake = punchDecay > 0 ? Math.sin(frame * 3.1) * 0.75 * punchDecay : 0;
    cam = {
      pos: [beatKick, 3.8 + subVertShake + Math.abs(beatKick) * 0.3, lerp(35.0, 29.5, t)],
      lookAt: [0, 8.6, -1.5],
      fov: lerp(48, 43, t) - punchFovDelta * 0.45,
    };
  }

  // Opening Slam Dunk (DROP_START_FRAME .. walkInStart - 1)
  const openDunkElapsed = frame - DROP_START_FRAME;
  const openYaoY = Math.max(0, 7.2 * (1 - openDunkElapsed / 46));
  const openBallY =
    openDunkElapsed <= 16
      ? lerp(16.5, 12.3, Math.max(0, openDunkElapsed) / 16)
      : openDunkElapsed <= 34
        ? lerp(12.3, 1.1, (openDunkElapsed - 16) / 18)
        : 1.1 + Math.abs(Math.sin(((openDunkElapsed - 34) / 20) * Math.PI)) * 2.2;

  // Giant Court Walk-In (walkInStart .. blockShotStart - 1)
  const walkInZ = lerp(-7.5, 1.5, Math.max(0, Math.min(1, (frame - walkInStart) / Math.max(1, blockShotStart - walkInStart))));

  // Chase-Down Block reverse-scheduled onto exact BLOCK_HIT_FRAME (576)
  const preBlockU = Math.max(0, Math.min(1, (frame - blockShotStart) / Math.max(1, blockImpactFrame - blockShotStart)));
  const swatted = frame >= blockImpactFrame;
  const swatFlyT = Math.max(0, (frame - blockImpactFrame) / 55);
  const defLayupY = swatted
    ? Math.max(0, 7.2 * (1 - swatFlyT * 1.6))
    : Math.sin(preBlockU * Math.PI * 0.55) * 7.2;
  const yaoBlockY = swatted
    ? Math.max(0, 6.8 * (1 - swatFlyT * 1.4))
    : Math.sin(preBlockU * Math.PI * 0.55) * 6.8;
  const blockBallPos: [number, number, number] = swatted
    ? [lerp(10.2, -12.0, swatFlyT), lerp(13.8, 5.5, swatFlyT) + Math.sin(swatFlyT * Math.PI) * 4.5, lerp(0, -14.0, swatFlyT)]
    : [lerp(3.5, 10.2, preBlockU), 3.4 + defLayupY, 0];

  // Ankle-Breaker Crossover reverse-scheduled onto exact BOOM_2 (763)
  const crossU = Math.max(0, Math.min(1, (frame - crossShotStart) / Math.max(1, crossoverSlamFrame - crossShotStart)));
  const crossSlammed = frame >= crossoverSlamFrame;
  const yao2CrossX = lerp(-3.2, 1.2, Math.min(1, (frame - crossShotStart) / Math.max(1, bridgeStart - crossShotStart)));
  const crossBallY = crossSlammed
    ? 1.1 + Math.abs(Math.sin(((frame - crossoverSlamFrame) / 14) * Math.PI)) * 3.2
    : lerp(4.6, 1.1, crossU < 0.8 ? crossU * 0.4 : 0.32 + ((crossU - 0.8) / 0.2) * 0.68);
  const crossBallPos: [number, number, number] = [
    yao2CrossX + (crossSlammed ? 1.8 : lerp(-2.2, 1.8, crossU)),
    crossBallY,
    2.4,
  ];

  const rimShake =
    (frame >= DROP_START_FRAME && frame < DROP_START_FRAME + 32) || (frame >= frame_B1 && frame < frame_B1 + 28)
      ? Math.sin(frame * 1.8) * 0.32
      : 0;

  // Clean Pre-Hit Bridge (bridgeStart .. frame_B1 - 1)
  const bridgeU = Math.max(0, Math.min(1, (frame - bridgeStart) / Math.max(1, frame_B1 - bridgeStart)));
  const bridgeYaoX = lerp(-5.5, 7.6, bridgeU);
  const bridgeYaoY = Math.sin(bridgeU * Math.PI * 0.55) * 7.0;

  // Triple Hit #1 (frame_B1 .. frame_B2 - 1): SMAÇ through RimCenter [11.8, 16.5, 0]
  const b1U = Math.max(0, Math.min(1, (frame - frame_B1) / Math.max(1, frame_B2 - frame_B1)));
  const b1YaoY = lerp(7.2, 3.0, b1U);
  const b1BallY = lerp(16.5, 11.5, Math.min(1, b1U * 1.35));

  // Triple Hit #2 (frame_B2 .. frame_B3 - 1): BLOK into bleachers + white shockwave ring
  const b2U = Math.max(0, Math.min(1, (frame - frame_B2) / Math.max(1, frame_B3 - frame_B2)));
  const b2YaoY = lerp(6.8, 2.4, b2U);
  const b2DefY = lerp(4.2, 0.0, Math.min(1, b2U * 1.5));
  const b2BallPos: [number, number, number] = [
    lerp(9.6, -10.5, b2U),
    lerp(14.4, 7.2, b2U) + Math.sin(b2U * Math.PI) * 3.5,
    lerp(0.5, -16.0, b2U),
  ];
  const shockScale = 0.6 + b2U * 7.2;
  const shockOpacity = Math.max(0, 0.92 * (1 - b2U * 1.35));

  return (
    <AbsoluteFill style={{backgroundColor: '#090d16'}}>
      {/* AUDIO LAYERS (pure instrumental intro_song + single voice at frame 6 + evil_jerk_from_start from 0:00) */}
      <Sequence from={0} durationInFrames={DROP_START_FRAME}>
        <Audio
          src={staticFile('audio/intro_song.mp3')}
          volume={(f) => (f >= 6 && f < DROP_START_FRAME ? 0.22 : 0.55)}
        />
      </Sequence>
      <Sequence from={6} durationInFrames={DROP_START_FRAME - 6}>
        <Audio src={staticFile('audio/voice_intro.mp3')} volume={1.0} />
      </Sequence>
      <Sequence from={DROP_START_FRAME}>
        <Audio src={staticFile('audio/bass_drop.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={DROP_START_FRAME}>
        <Audio
          src={staticFile('audio/evil_jerk_from_start.mp3')}
          volume={(f) => {
            const gf = DROP_START_FRAME + f;
            return gf >= 1359 ? 0.88 * Math.max(0, (1380 - gf) / 21) : 0.88;
          }}
        />
      </Sequence>
      <Sequence from={DROP_START_FRAME}>
        <Audio src={staticFile('audio/rim_slam.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={BLOCK_HIT_FRAME}>
        <Audio src={staticFile('audio/block_swat.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={BOOM_2}>
        <Audio src={staticFile('audio/dribble_bounce.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={frame_B1}>
        <Audio src={staticFile('audio/rim_slam.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={frame_B2}>
        <Audio src={staticFile('audio/block_swat.wav')} volume={0.95} />
      </Sequence>

      <AbsoluteFill
        style={{
          filter: isCourt
            ? 'contrast(1.26) saturate(1.20) brightness(0.95)'
            : 'contrast(1.06) saturate(1.12)',
        }}
      >
        <ThreeCanvas
          width={width}
          height={height}
          shadows
          dpr={1}
          camera={{fov: 48, near: 0.1, far: 320, position: [0, 3, 8]}}
        >
          <CameraController pos={cam.pos} lookAt={cam.lookAt} fov={cam.fov} />

          {!isCourt ? (
            <>
              <RobloxTown mood="day" showLawBillboard={false} hideSigns={true} />
              <StreetLamp14 position={[-6.5, 0, -4.8]} />
              <StreetLamp14 position={[4.5, 0, -4.8]} />
              <StreetLamp14 position={[14.5, 0, -4.8]} />

              {/* ZERO Yao Mings in Intro — ONLY normal-sized Protagonist walking alone */}
              <RobloxSeedCharacter
                outfit="Street_Hoodie_Green"
                hair="Brown_Floof"
                face="bigSmile"
                skinColor="#F2CCA8"
                pose="march"
                position={[protagStreetX, 0.2, 1.5]}
                rotation={[0, Math.PI / 2 - 0.35, 0]}
              />
            </>
          ) : (
            <>
              <YaoMingCourt scoreYao={frame >= DROP_START_FRAME ? 50 : 0} rimShake={rimShake} />

              {/* ACT 1 (DROP_START_FRAME .. walkInStart - 1): Opening Slam Dunk through RimCenter */}
              {frame < walkInStart && (
                <>
                  <RobloxSeedCharacter
                    outfit="Casual_GreyHoodie"
                    hair="Black_Messy_Anime"
                    face="angry"
                    skinColor="#F2CCA8"
                    yaoMingJersey={true}
                    pose={openDunkElapsed >= 10 ? 'strain' : 'dunk'}
                    heldProp={null}
                    scale={2.3}
                    position={[7.8, 0.1 + openYaoY, 0]}
                    rotation={[0, Math.PI / 2, 0]}
                    phaseOffset={0.9}
                  />
                  <RobloxSeedCharacter
                    outfit="Office_RedTie"
                    hair="Blonde"
                    face="shocked"
                    skinColor="#F5DEC9"
                    pose="shocked"
                    position={[6.5, 0.1, 2.5]}
                    rotation={[0, -Math.PI / 2, 0]}
                  />
                  <mesh position={[11.8, openBallY, 0]} castShadow>
                    <sphereGeometry args={[1.1, 18, 18]} />
                    <meshStandardMaterial color="#ea580c" roughness={0.45} />
                  </mesh>
                </>
              )}

              {/* ACT 2 (walkInStart .. blockShotStart - 1): Giant Court Walk-In */}
              {frame >= walkInStart && frame < blockShotStart && (
                <>
                  {[-6.2, 0, 6.2].map((xPos, idx) => (
                    <RobloxSeedCharacter
                      key={idx}
                      outfit="Casual_GreyHoodie"
                      hair="Black_Messy_Anime"
                      face="angry"
                      skinColor="#F2CCA8"
                      yaoMingJersey={true}
                      pose="march"
                      scale={2.3}
                      position={[xPos, 0.1, walkInZ - Math.abs(xPos) * 0.25]}
                      rotation={[0, 0, 0]}
                      phaseOffset={idx * 0.3}
                    />
                  ))}
                </>
              )}

              {/* ACT 2: Monster Chase-Down Block (hit at exact frame BOOM_1) */}
              {frame >= blockShotStart && frame < crossShotStart && (
                <>
                  <RobloxSeedCharacter
                    outfit="Office_RedTie"
                    hair="Blonde"
                    face={swatted ? 'shocked' : 'angry'}
                    skinColor="#F5DEC9"
                    pose={swatted ? 'ankleBreak' : 'dunk'}
                    position={[lerp(3.0, 9.6, preBlockU), 0.1 + defLayupY, 0]}
                    rotation={[0, Math.PI / 2, 0]}
                    phaseOffset={swatted ? (frame - blockImpactFrame) / 60 : 0}
                  />
                  <RobloxSeedCharacter
                    outfit="Casual_GreyHoodie"
                    hair="Black_Messy_Anime"
                    face="angry"
                    skinColor="#F2CCA8"
                    yaoMingJersey={true}
                    pose="dunk"
                    scale={2.3}
                    position={[lerp(-2.0, 7.6, preBlockU), 0.1 + yaoBlockY, -2.2]}
                    rotation={[0, Math.PI / 2, 0]}
                    phaseOffset={swatted ? 0.85 : 0.35}
                  />
                  <mesh position={blockBallPos} castShadow>
                    <sphereGeometry args={[1.1, 18, 18]} />
                    <meshStandardMaterial color="#ea580c" roughness={0.45} />
                  </mesh>
                  {swatted && frame < blockImpactFrame + 38 && (
                    <mesh
                      position={[10.2, 13.8, -0.8]}
                      scale={[1 + swatFlyT * 8, 1 + swatFlyT * 8, 1]}
                    >
                      <ringGeometry args={[0.8, 1.1, 24]} />
                      <meshBasicMaterial
                        color="#ffffff"
                        transparent
                        opacity={Math.max(0, 0.85 - swatFlyT * 1.4)}
                      />
                    </mesh>
                  )}
                </>
              )}

              {/* ACT 4: Ankle-Breaker Crossover (708 .. 959) */}
              {frame >= crossShotStart && frame < bridgeStart && (
                <>
                  <RobloxSeedCharacter
                    outfit="Casual_GreyHoodie"
                    hair="Black_Messy_Anime"
                    face="angry"
                    skinColor="#F2CCA8"
                    yaoMingJersey={true}
                    pose="dribble"
                    scale={2.3}
                    position={[yao2CrossX, 0.1, 0]}
                    rotation={[0, 0.15, 0]}
                  />
                  <mesh position={crossBallPos} castShadow>
                    <sphereGeometry args={[1.1, 18, 18]} />
                    <meshStandardMaterial color="#ea580c" roughness={0.45} />
                  </mesh>
                  <RobloxSeedCharacter
                    outfit="Office_RedTie"
                    hair="Blonde"
                    face="shocked"
                    skinColor="#F5DEC9"
                    pose={crossSlammed ? 'ankleBreak' : 'shocked'}
                    position={[-4.8, 0.1, 4.5]}
                    rotation={[0, Math.PI - 0.4, 0]}
                    phaseOffset={crossSlammed ? (frame - crossoverSlamFrame) / 50 : 0}
                  />
                  <RobloxSeedCharacter
                    outfit="Hospital_Patient"
                    hair="Cute_Girl"
                    face="scared"
                    skinColor="#D9A173"
                    pose={crossSlammed ? 'ankleBreak' : 'shocked'}
                    position={[5.8, 0.1, 4.5]}
                    rotation={[0, Math.PI + 0.4, 0]}
                    phaseOffset={crossSlammed ? (frame - crossoverSlamFrame) / 50 : 0.4}
                  />
                </>
              )}

              {/* PRE-HIT BRIDGE (960 .. frame_B1 - 1): Smooth dynamic rising approach into B1 dunk */}
              {frame >= bridgeStart && frame < frame_B1 && (
                <>
                  <RobloxSeedCharacter
                    outfit="Casual_GreyHoodie"
                    hair="Black_Messy_Anime"
                    face="angry"
                    skinColor="#F2CCA8"
                    yaoMingJersey={true}
                    pose="dunk"
                    heldProp="basketball"
                    scale={2.3}
                    position={[bridgeYaoX, 0.1 + bridgeYaoY, 0]}
                    rotation={[0, Math.PI / 2, 0]}
                    phaseOffset={bridgeU * 0.85}
                  />
                  <RobloxSeedCharacter
                    outfit="Office_RedTie"
                    hair="Blonde"
                    face="shocked"
                    skinColor="#F5DEC9"
                    pose="shocked"
                    position={[7.5, 0.1, 2.8]}
                    rotation={[0, -Math.PI / 2, 0]}
                  />
                </>
              )}

              {/* TRIPLE HIT #1 (frame_B1 .. frame_B2 - 1): SMAÇ — Baseline Slam Dunk through RimCenter */}
              {frame >= frame_B1 && frame < frame_B2 && (
                <>
                  <RobloxSeedCharacter
                    outfit="Casual_GreyHoodie"
                    hair="Black_Messy_Anime"
                    face="angry"
                    skinColor="#F2CCA8"
                    yaoMingJersey={true}
                    pose="dunk"
                    heldProp={null}
                    scale={2.3}
                    position={[7.8, 0.1 + b1YaoY, 0]}
                    rotation={[0, Math.PI / 2, 0]}
                    phaseOffset={0.68 + b1U * 0.32}
                  />
                  <mesh position={[11.8, b1BallY, 0]} castShadow>
                    <sphereGeometry args={[1.1, 18, 18]} />
                    <meshStandardMaterial color="#ea580c" roughness={0.45} />
                  </mesh>
                </>
              )}

              {/* TRIPLE HIT #2 (frame_B2 .. frame_B3 - 1): BLOK — Monster Rim Block + White Shockwave Ring */}
              {frame >= frame_B2 && frame < frame_B3 && (
                <>
                  <RobloxSeedCharacter
                    outfit="Casual_GreyHoodie"
                    hair="Black_Messy_Anime"
                    face="angry"
                    skinColor="#F2CCA8"
                    yaoMingJersey={true}
                    pose="dunk"
                    scale={2.3}
                    position={[8.2, 0.1 + b2YaoY, 1.4]}
                    rotation={[0, -Math.PI * 0.25, 0]}
                    phaseOffset={0.55 + b2U * 0.35}
                  />
                  <RobloxSeedCharacter
                    outfit="Office_RedTie"
                    hair="Blonde"
                    face="shocked"
                    skinColor="#F5DEC9"
                    pose="ankleBreak"
                    position={[6.2, 0.1 + b2DefY, 0]}
                    rotation={[0, Math.PI / 2, 0]}
                    phaseOffset={0.4}
                  />
                  <mesh position={b2BallPos} castShadow>
                    <sphereGeometry args={[1.1, 18, 18]} />
                    <meshStandardMaterial color="#ea580c" roughness={0.45} />
                  </mesh>
                  {shockOpacity > 0.02 && (
                    <mesh position={[9.6, 14.4, 0.5]} rotation={[0, -0.45, 0]} scale={[shockScale, shockScale, 1]}>
                      <ringGeometry args={[0.75, 1.05, 32]} />
                      <meshBasicMaterial color="#ffffff" transparent opacity={shockOpacity} side={2} />
                    </mesh>
                  )}
                </>
              )}

              {/* TRIPLE HIT #3 (frame_B3 .. 1380): BAKIŞ — Ultra-Low-Angle Giant Staredown Finale */}
              {frame >= frame_B3 && (
                <>
                  {[
                    {x: 0.0, z: 2.0, pose: 'fingerSpin' as const, prop: 'fingerball' as const},
                    {x: -9.5, z: -2.0, pose: 'smugFold' as const, prop: null},
                    {x: 9.5, z: -2.0, pose: 'smugFold' as const, prop: null},
                    {x: -18.5, z: -7.0, pose: 'chestPound' as const, prop: null},
                    {x: 18.5, z: -7.0, pose: 'chestPound' as const, prop: null},
                    {x: 0.0, z: -11.0, pose: 'smugFold' as const, prop: null},
                  ].map((cfg, idx) => (
                    <RobloxSeedCharacter
                      key={idx}
                      outfit="Casual_GreyHoodie"
                      hair="Black_Messy_Anime"
                      face="angry"
                      skinColor="#F2CCA8"
                      yaoMingJersey={true}
                      pose={cfg.pose}
                      heldProp={cfg.prop}
                      scale={2.3}
                      position={[cfg.x, 0.1, cfg.z]}
                      rotation={[0, 0, 0]}
                      phaseOffset={idx * 0.25}
                    />
                  ))}
                </>
              )}
            </>
          )}
        </ThreeCanvas>
      </AbsoluteFill>

      {isCourt && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle, rgba(0,0,0,0) 48%, rgba(0,0,0,0.58) 100%)',
            pointerEvents: 'none',
          }}
        />
      )}

      {flashOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(255, 255, 255, ${flashOpacity})`,
            pointerEvents: 'none',
          }}
        />
      )}

      {frame >= 8 && frame < DROP_START_FRAME && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            top: '34%',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: 'Impact, Arial Black, sans-serif',
              fontSize: frame >= 82 ? 118 : 76,
              fontWeight: 900,
              color: frame >= 82 ? '#fde047' : '#ffffff',
              WebkitTextStroke: frame >= 82 ? '16px #991b1b' : '14px #000000',
              paintOrder: 'stroke fill',
              textAlign: 'center',
              lineHeight: 1.05,
              transform: frame >= 82 ? 'scale(1.08)' : 'scale(1)',
            }}
          >
            {frame >= 82 ? 'YAO MING!' : 'IN THIS TOWN,\nEVERYONE IS'}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
