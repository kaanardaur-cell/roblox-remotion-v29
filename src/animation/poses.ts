export type PoseName =
  | 'idle'
  | 'walk'
  | 'run'
  | 'talk'
  | 'wave'
  | 'shocked'
  | 'point'
  | 'sit'
  | 'march'
  | 'strain'
  | 'recoil'
  | 'megaphone'
  | 'trumpet'
  | 'jetpack'
  | 'curl'
  | 'pushup'
  | 'press'
  | 'laughPoint'
  | 'dunk'
  | 'smugFold'
  | 'karate'
  | 'burritoBite'
  | 'cheerBounce'
  | 'dribble'
  | 'ankleBreak'
  | 'fingerSpin'
  | 'chestPound'
  | 'cheerJump'
  | 'slamWindup'
  | 'blockSwat'
  | 'crossStep'
  | 'sitBench'
  | 'crowdCheer'
  | 'glitchTwitch'
  | 'ketchupShake'
  | 'fishingYank'
  | 'jerkDance'
  | 'typeBlur'
  | 'leanScroll'
  | 'sipCoffee'
  | 'scurry'
  | 'dragHeavy'
  | 'waveSign'
  | 'flickTaunt'
  | 'balloonPanic'
  | 'phoneTap'
  | 'roflLaugh'
  | 'winkIdle'
  | 'flexArms'
  | 'dab'
  | 'backflip'
  | 'moonwalk'
  | 'facepalm'
  | 'cower'
  | 'heroLand'
  | 'victorySpin'
  | 'salute'
  | 'dramaticPoint'
  | 'superheroFly'
  | 'ninjaRun'
  | 'tableFlip'
  | 'micDrop'
  | 'dramaticKneel'
  | 'headSpin'
  | 'tPoseGlitch'
  | 'flexDoubleBicep'
  | 'shockedBackstep'
  | 'fingerGuns'
  | 'moneyRain'
  | 'sitThrone'
  | 'crawlDesperate'
  | 'cartwheel'
  | 'stompRage'
  | 'animePowerUp'
  | 'kamehamehaCharge'
  | 'jojoMenacing'
  | 'domainExpansion'
  | 'uppercutLaunch'
  | 'dropkick'
  | 'cryingFetal'
  | 'phoneDoomscroll'
  | 'dabFreeze'
  | 'tackleDive'
  | 'evilLaugh'
  | 'bowRespect'
  | 'pushUpLoop'
  | 'barbellCurlRage'
  // Engine V12 Realistic Articulated Prop-Interaction Poses
  | 'sipDrink'
  | 'eatBite'
  | 'holdTrayWaiter'
  | 'chaseSwingTool'
  | 'phoneScroll'
  | 'sitRelaxed'
  // Engine V16 Football Celebrations & Grounded Combat Pack
  | 'siuuuLand'
  | 'boxingCombo'
  | 'trophySwingFight'
  | 'shovePushFight'
  | 'hitStaggerGrounded'
  // Engine V17 Pro Fighter Story Pack (Rapid Triple-HUSS Punches, Tyson Slap, Bridal Carry, McGregor Strut)
  | 'rapidPunchLeft'
  | 'rapidPunchRight'
  | 'heavyBackhandSlap'
  | 'bridalCarryWalk'
  | 'mcgregorStrut'
  | 'cradledCarried'
  | 'lowAssSlap'
  | 'heavyPunchWindup'
  | 'studioStandCool'
  | 'studioLyingFlat'
  | 'studioFallArmsOut'
  | 'studioFingerSnapReady'
  | 'studioFingerSnapFlick'
  | 'filmSelfieV12'
  | 'countCashBounceV12'
  | 'brokeSighSlouchV12'
  | 'grabMicLockInV12'
  | 'penthouseSipBossV12'
  // Engine V20 Viral Dance & Expressive Acting Pose Pack (8 high-craft procedural poses)
  | 'griddyDance'
  | 'flossDance'
  | 'hitTheWoah'
  | 'orangeJustice'
  | 'dramaticGasp'
  | 'chefKiss'
  | 'villainLaugh'
  | 'micCheckGroove'
  | 'phonkHeadbangV12'
  | 'phonkSigmaStanceV12'
  | 'studioCrouchKnees'
  | 'studioSitBackFloor'
  | 'studioStandUpExplosive'
  | 'footStubHop'
  // Manifest Pop-Idol Articulated Choreographies (BPM-matched KTS / Daha İyi / Hileli)
  | 'manifestKtsPop'
  | 'manifestDahaIyiWave'
  | 'manifestHileliDice'
  | 'manifestTransformPop'
  | 'manifestIdolFinale'
  // Turkish Football Parody Poses (Diving Flop, Ali Koç Look-Up YAPI Meme, Desk Stamp, Reject Trophy)
  | 'footballDiveFlop'
  | 'lookUpYapiMeme'
  | 'deskStampChampion'
  // Engine V23 Viral Cinema Storytelling Poses (7 grounded expressive poses)
  | 'crawlPanic'
  | 'giantPeerOver'
  | 'stairSprint'
  | 'boomMicInterrupt'
  | 'dramaticFreeze'
  | 'whisperSecret'
  | 'kneelDespair'
  | 'pushAwayTrophy'
  // Living Town & Romance Comedy Poses (Door Hold, Door Siege, Swoon, Triple-HUSS Flex, Goth Impressed)
  | 'braceDoorHold'
  | 'pushDoorCrowd'
  | 'heartFaintSwoon'
  | 'hussFlexShowoff'
  | 'gothImpressedBlush'
  | 'gothShyBlush'
  // Engine V24 Authentic Football Biomechanics Pack (8 literal football actions — zero silly random waving!)
  | 'footballPlaceBall'
  | 'footballPenaltyStance'
  | 'footballKickWindup'
  | 'footballStrikeFollow'
  | 'gkReadyCrouch'
  | 'gkDiveReach'
  | 'footballKneeSlide'
  | 'footballDribbleLean'
  | 'refereeWhistleBlow'
  // Engine V14 Collision & Physics Reaction Poses
  | 'bumpRecoil'
  // Sergen Yalçın Free-Kick & Coach Stance Poses
  | 'leftFootFreeKick'
  | 'sergenHandsPocket'
  | 'hamstringPull'
  | 'wallJump'
  | 'floorWrithingDive'
  // İrfan Can Kahveci Signature Poses (Podcast Studio, 7-0 Bicycle Kick Röveşata, ST7oJUS-pxc Cool Hand Wave, Coffee Sip)
  | 'podcastChinTouch'
  | 'podcastDeadpanSit'
  | 'bicycleKickRovesata'
  | 'irfanCoolWave'
  | 'coffeeSipCelebration'
  | 'armInArmLeft'
  | 'armInArmRight'
  // Engine V29 Series Acting, Sitcom Dialogue & Master Football Motion Pack (15 poses)
  | 'sitTalkPassionate'
  | 'sitLaughHard'
  | 'sitSchemeThink'
  | 'backpedalSprint'
  | 'footballStepoverFeint'
  | 'footballLeftStrike'
  | 'dramaticStareDown'
  | 'argumentPointHand'
  | 'shoulderTapTurn'
  | 'walkCasualSwagger'
  | 'phoneCallWalk'
  | 'slamTableAngry'
  | 'broHugCelebrate'
  | 'leanAgainstWallCool'
  | 'coachTacticsBoard';

export type Vec3Tuple = [number, number, number];

export function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

export function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutBack(t: number): number {
  const c = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

export function springEase(t: number, stiffness = 180, damping = 14): number {
  const c = clamp01(t);
  if (c === 0 || c === 1) return c;
  const omega = Math.sqrt(stiffness);
  const decay = Math.exp(-damping * c);
  return 1 - decay * Math.cos(omega * c);
}

function lerpVec3(a: Vec3Tuple, b: Vec3Tuple, alpha: number): Vec3Tuple {
  return [
    a[0] + (b[0] - a[0]) * alpha,
    a[1] + (b[1] - a[1]) * alpha,
    a[2] + (b[2] - a[2]) * alpha,
  ];
}

function lerpOptNum(a: number | undefined, b: number | undefined, alpha: number): number | undefined {
  if (a === undefined && b === undefined) return undefined;
  const va = a ?? 0;
  const vb = b ?? 0;
  return va + (vb - va) * alpha;
}

/** Smoothly crossfades two evaluated rig poses (alpha 0..1) */
export function blendPoses(poseA: RigPoseState, poseB: RigPoseState, alpha: number): RigPoseState {
  const a = clamp01(alpha);
  return {
    torsoPosOffset: lerpVec3(poseA.torsoPosOffset, poseB.torsoPosOffset, a),
    torsoRot: lerpVec3(poseA.torsoRot, poseB.torsoRot, a),
    neckRot: lerpVec3(poseA.neckRot, poseB.neckRot, a),
    leftShoulderRot: lerpVec3(poseA.leftShoulderRot, poseB.leftShoulderRot, a),
    rightShoulderRot: lerpVec3(poseA.rightShoulderRot, poseB.rightShoulderRot, a),
    leftHipRot: lerpVec3(poseA.leftHipRot, poseB.leftHipRot, a),
    rightHipRot: lerpVec3(poseA.rightHipRot, poseB.rightHipRot, a),
    leftElbowRot: lerpOptNum(poseA.leftElbowRot, poseB.leftElbowRot, a),
    rightElbowRot: lerpOptNum(poseA.rightElbowRot, poseB.rightElbowRot, a),
    leftKneeRot: lerpOptNum(poseA.leftKneeRot, poseB.leftKneeRot, a),
    rightKneeRot: lerpOptNum(poseA.rightKneeRot, poseB.rightKneeRot, a),
  };
}

export interface RigPoseState {
  torsoPosOffset: Vec3Tuple;
  torsoRot: Vec3Tuple;
  neckRot: Vec3Tuple;
  leftShoulderRot: Vec3Tuple;
  rightShoulderRot: Vec3Tuple;
  leftHipRot: Vec3Tuple;
  rightHipRot: Vec3Tuple;
  /** Engine V12 Articulated Elbow Flexion (rad, negative bends forearm forward/up) */
  leftElbowRot?: number;
  rightElbowRot?: number;
  /** Engine V12 Articulated Knee Flexion (rad, positive bends lower leg backward) */
  leftKneeRot?: number;
  rightKneeRot?: number;
}

export function evaluatePose(
  pose: PoseName,
  frame: number,
  fps: number,
  phaseOffset = 0,
): RigPoseState {
  const t = frame / fps + phaseOffset;

  switch (pose) {
    case 'walk': {
      const w = t * 6.5;
      const swing = Math.sin(w);
      const pass = Math.cos(w);
      const bounce = Math.abs(pass) * 0.1;
      const leftKnee = Math.max(0.05, (0.5 - 0.5 * pass + Math.max(0, swing) * 0.4) * 0.68);
      const rightKnee = Math.max(0.05, (0.5 + 0.5 * pass + Math.max(0, -swing) * 0.4) * 0.68);
      return {
        torsoPosOffset: [0, bounce, 0],
        torsoRot: [0.06, Math.sin(w) * 0.09, Math.sin(w) * 0.03],
        neckRot: [-0.04, -Math.sin(w) * 0.06, 0],
        leftShoulderRot: [-swing * 0.66, 0, 0.06],
        rightShoulderRot: [swing * 0.66, 0, -0.06],
        leftHipRot: [swing * 0.68, 0, 0],
        rightHipRot: [-swing * 0.68, 0, 0],
        leftElbowRot: -0.34 - Math.max(0, -swing) * 0.16,
        rightElbowRot: -0.34 - Math.max(0, swing) * 0.16,
        leftKneeRot: leftKnee,
        rightKneeRot: rightKnee,
      };
    }

    case 'march': {
      const w = t * 8.0;
      const swing = Math.sin(w);
      const pass = Math.cos(w);
      const bounce = Math.abs(pass) * 0.14;
      return {
        torsoPosOffset: [0, bounce, 0],
        torsoRot: [0.06, Math.sin(w) * 0.1, Math.sin(w) * 0.04],
        neckRot: [Math.sin(t * 5.0) * 0.09, Math.sin(t * 2.5) * 0.08, 0],
        leftShoulderRot: [-swing * 0.68, 0, 0.1],
        rightShoulderRot: [swing * 0.68, 0, -0.1],
        leftHipRot: [swing * 0.72, 0, 0],
        rightHipRot: [-swing * 0.72, 0, 0],
        leftElbowRot: -0.52,
        rightElbowRot: -0.52,
        leftKneeRot: Math.max(0.08, (0.5 - 0.5 * pass) * 0.85),
        rightKneeRot: Math.max(0.08, (0.5 + 0.5 * pass) * 0.85),
      };
    }

    case 'run': {
      const w = t * 11.5;
      const swing = Math.sin(w);
      const pass = Math.cos(w);
      const bounce = Math.abs(pass) * 0.22;
      const leftKnee = Math.max(0.1, (0.5 - 0.5 * pass + Math.max(0, swing) * 0.45) * 1.38);
      const rightKnee = Math.max(0.1, (0.5 + 0.5 * pass + Math.max(0, -swing) * 0.45) * 1.38);
      return {
        torsoPosOffset: [0, bounce, 0],
        torsoRot: [0.22, Math.sin(w) * 0.16, Math.sin(w) * 0.05],
        neckRot: [-0.18, -Math.sin(w) * 0.1, 0],
        leftShoulderRot: [-swing * 1.05 - 0.12, 0, 0.1],
        rightShoulderRot: [swing * 1.05 - 0.12, 0, -0.1],
        leftHipRot: [swing * 1.02 - 0.12, 0, 0],
        rightHipRot: [-swing * 1.02 - 0.12, 0, 0],
        leftElbowRot: -1.28 - Math.max(0, -swing) * 0.22,
        rightElbowRot: -1.28 - Math.max(0, swing) * 0.22,
        leftKneeRot: leftKnee,
        rightKneeRot: rightKnee,
      };
    }

    case 'talk': {
      const g1 = Math.sin(t * 5.2);
      const g2 = Math.cos(t * 3.8);
      return {
        torsoPosOffset: [0, Math.sin(t * 2.5) * 0.03, 0],
        torsoRot: [0, Math.sin(t * 1.6) * 0.06, 0],
        neckRot: [Math.sin(t * 4.5) * 0.08, Math.sin(t * 2.1) * 0.14, Math.sin(t * 1.8) * 0.05],
        leftShoulderRot: [-0.45 + g1 * 0.32, 0, 0.18 + Math.abs(g1) * 0.12],
        rightShoulderRot: [-0.55 + g2 * 0.36, 0, -0.18 - Math.abs(g2) * 0.12],
        leftHipRot: [0, 0, 0],
        rightHipRot: [0, 0, 0],
      };
    }

    case 'strain': {
      const shake = Math.sin(t * 28.0) * 0.05;
      return {
        torsoPosOffset: [shake, -0.25, 0],
        torsoRot: [0.36, 0, shake * 0.6],
        neckRot: [-0.22, shake, 0],
        leftShoulderRot: [-0.65, 0.2, 0.22],
        rightShoulderRot: [-0.65, -0.2, -0.22],
        leftHipRot: [-0.48, 0, 0.08],
        rightHipRot: [-0.48, 0, -0.08],
      };
    }

    case 'recoil': {
      const pop = Math.sin(t * 14.0) * 0.08;
      return {
        torsoPosOffset: [0, 0.18 + Math.abs(pop), -0.1],
        torsoRot: [-0.28, 0, pop * 0.4],
        neckRot: [0.16, 0, 0],
        leftShoulderRot: [-1.1, 0, 0.55],
        rightShoulderRot: [-1.1, 0, -0.55],
        leftHipRot: [0.22, 0, 0.08],
        rightHipRot: [0.22, 0, -0.08],
      };
    }

    case 'megaphone': {
      const yell = Math.sin(t * 8.0) * 0.08;
      return {
        torsoPosOffset: [0, Math.abs(Math.sin(t * 4.0)) * 0.05, 0],
        torsoRot: [0.16 + yell * 0.5, 0, 0],
        neckRot: [-0.08, 0, yell * 0.4],
        leftShoulderRot: [-0.4 + yell, 0, 0.28],
        rightShoulderRot: [-1.45 + yell * 0.4, -0.15, -0.18],
        leftHipRot: [-0.1, 0, 0.05],
        rightHipRot: [0.08, 0, -0.05],
      };
    }

    case 'trumpet': {
      const sway = Math.sin(t * 6.5);
      const bounce = Math.abs(Math.cos(t * 6.5)) * 0.14;
      return {
        torsoPosOffset: [0, bounce, 0],
        torsoRot: [-0.05, sway * 0.16, sway * 0.06],
        neckRot: [-0.08, -sway * 0.06, sway * 0.05],
        leftShoulderRot: [-1.42 + Math.sin(t * 10) * 0.06, 0.28, 0.14],
        rightShoulderRot: [-1.42 + Math.sin(t * 10) * 0.06, -0.28, -0.14],
        leftHipRot: [-bounce * 1.4, 0, 0.05],
        rightHipRot: [-bounce * 1.4, 0, -0.05],
      };
    }

    case 'jetpack': {
      const flail = Math.sin(t * 14.0);
      const kick = Math.sin(t * 11.0);
      return {
        torsoPosOffset: [0, Math.sin(t * 9.0) * 0.15, 0],
        torsoRot: [0.22, Math.sin(t * 5.0) * 0.12, flail * 0.08],
        neckRot: [-0.18, Math.sin(t * 6.0) * 0.12, 0],
        leftShoulderRot: [-0.55 + flail * 0.45, 0, 0.95 + Math.cos(t * 10) * 0.25],
        rightShoulderRot: [-0.55 - flail * 0.45, 0, -0.95 - Math.cos(t * 10) * 0.25],
        leftHipRot: [-0.45 + kick * 0.55, 0, 0.12],
        rightHipRot: [-0.45 - kick * 0.55, 0, -0.12],
      };
    }

    case 'curl': {
      // Alternating full range of motion 0 deg (-0.1) to 115 deg (-2.1)
      const cL = 0.5 - 0.5 * Math.cos(t * 5.8);
      const cR = 0.5 - 0.5 * Math.cos(t * 5.8 + Math.PI);
      return {
        torsoPosOffset: [0, Math.sin(t * 5.8) * 0.04, 0],
        torsoRot: [0.12, Math.sin(t * 5.8) * 0.08, 0],
        neckRot: [-0.06, Math.sin(t * 3.0) * 0.08, 0],
        leftShoulderRot: [-0.12 - cL * 2.0, 0, 0.16],
        rightShoulderRot: [-0.12 - cR * 2.0, 0, -0.16],
        leftHipRot: [-0.08, 0, 0.06],
        rightHipRot: [-0.08, 0, -0.06],
      };
    }

    case 'pushup': {
      // Straight horizontal body on mat, dipping smoothly up and down
      const bend = 0.5 - 0.5 * Math.cos(t * 7.5);
      return {
        torsoPosOffset: [0, -1.65 - bend * 0.42, 0],
        torsoRot: [-1.42, 0, 0],
        neckRot: [1.12, 0, 0],
        leftShoulderRot: [-0.22 + bend * 0.52, 0, 0.18],
        rightShoulderRot: [-0.22 + bend * 0.52, 0, -0.18],
        leftHipRot: [0.05, 0, 0.04],
        rightHipRot: [0.05, 0, -0.04],
      };
    }

    case 'press': {
      // Symmetrical 2-handed overhead press (chest-front -1.6 -> high overhead -2.85)
      const rep = 0.5 - 0.5 * Math.cos(t * 6.5);
      const armX = -1.6 - rep * 1.25;
      return {
        torsoPosOffset: [0, rep * 0.06, 0],
        torsoRot: [-0.04 * rep, 0, 0],
        neckRot: [-0.05, 0, 0],
        leftShoulderRot: [armX, 0, 0.08],
        rightShoulderRot: [armX, 0, -0.08],
        leftHipRot: [-0.05, 0, 0.05],
        rightHipRot: [-0.05, 0, -0.05],
      };
    }

    case 'laughPoint': {
      const rock = Math.sin(t * 11.0);
      return {
        torsoPosOffset: [0, Math.abs(rock) * 0.08, 0],
        torsoRot: [-0.16 + rock * 0.14, -0.12, rock * 0.04],
        neckRot: [-0.1 + rock * 0.12, 0.12, 0],
        leftShoulderRot: [-0.85, 0.52, 0.3], // clutching stomach
        rightShoulderRot: [-1.5 + rock * 0.12, 0.12, -0.1], // pointing forward
        leftHipRot: [0.1, 0, 0.06],
        rightHipRot: [-0.1, 0, -0.06],
      };
    }

    case 'dunk': {
      // Right arm HIGH OVERHEAD (-2.75) -> slams down (-0.8) on phaseOffset-adjusted progress
      const slam = Math.max(0, Math.min(1, t));
      const armR = slam < 0.7 ? -2.75 : -2.75 + ((slam - 0.7) / 0.3) * 1.95;
      return {
        torsoPosOffset: [0, 0, 0],
        torsoRot: [0.18, -0.15, 0],
        neckRot: [-0.15, 0.12, 0],
        leftShoulderRot: [0.65, 0, 0.35],
        rightShoulderRot: [armR, 0, -0.12],
        leftHipRot: [-0.55, 0, 0.08],
        rightHipRot: [0.35, 0, -0.08],
      };
    }

    case 'smugFold': {
      const nod = Math.sin(t * 4.5) * 0.08;
      return {
        torsoPosOffset: [0, Math.sin(t * 2.5) * 0.03, 0],
        torsoRot: [-0.04, 0.08, 0],
        neckRot: [0.06 + nod, -0.06, 0.04],
        leftShoulderRot: [-0.62, 0.22, 0.2],
        rightShoulderRot: [-0.62, -0.22, -0.2],
        leftHipRot: [-0.04, 0, 0.06],
        rightHipRot: [0.04, 0, -0.06],
      };
    }

    case 'karate': {
      const chopL = Math.max(0, Math.sin(t * 9.0));
      const chopR = Math.max(0, -Math.sin(t * 9.0));
      return {
        torsoPosOffset: [0, Math.abs(Math.sin(t * 9.0)) * 0.08, 0],
        torsoRot: [0.12, Math.sin(t * 9.0) * 0.22, 0],
        neckRot: [-0.08, -Math.sin(t * 9.0) * 0.18, 0],
        leftShoulderRot: [-0.55 - chopL * 1.1, 0, 0.15],
        rightShoulderRot: [-0.55 - chopR * 1.1, 0, -0.15],
        leftHipRot: [-0.15, 0, 0.08],
        rightHipRot: [0.15, 0, -0.08],
      };
    }

    case 'burritoBite': {
      const bite = 0.5 - 0.5 * Math.cos(t * 6.5);
      return {
        torsoPosOffset: [0, bite * 0.05, 0],
        torsoRot: [0.12 * bite, 0, 0],
        neckRot: [0.18 * bite, Math.sin(t * 3.0) * 0.08, 0],
        leftShoulderRot: [-0.45, 0.18, 0.18],
        rightShoulderRot: [-1.45 - bite * 0.42, -0.28, -0.12],
        leftHipRot: [0, 0, 0.04],
        rightHipRot: [0, 0, -0.04],
      };
    }

    case 'cheerBounce': {
      const bounce = Math.abs(Math.sin(t * 9.0)) * 0.22;
      const clap = Math.abs(Math.sin(t * 14.0)) * 0.28;
      return {
        torsoPosOffset: [0, bounce, 0],
        torsoRot: [-0.04, Math.sin(t * 4.5) * 0.1, 0],
        neckRot: [Math.sin(t * 7.0) * 0.08, 0, 0],
        leftShoulderRot: [-1.4, 0.35 + clap, 0.15],
        rightShoulderRot: [-1.4, -0.35 - clap, -0.15],
        leftHipRot: [-bounce * 1.1, 0, 0.06],
        rightHipRot: [-bounce * 1.1, 0, -0.06],
      };
    }

    case 'dribble': {
      const cross = Math.sin(t * 10.5);
      const crouch = 0.25 + Math.abs(cross) * 0.12;
      return {
        torsoPosOffset: [0, -crouch, 0],
        torsoRot: [0.24, cross * 0.25, cross * 0.08],
        neckRot: [-0.18, -cross * 0.15, 0],
        leftShoulderRot: [-0.95 + Math.max(0, cross) * 0.45, 0.18, 0.25],
        rightShoulderRot: [-0.95 + Math.max(0, -cross) * 0.45, -0.18, -0.25],
        leftHipRot: [-0.45 + cross * 0.25, 0, 0.12],
        rightHipRot: [-0.45 - cross * 0.25, 0, -0.12],
      };
    }

    case 'ankleBreak': {
      const fall = Math.min(1, Math.max(0, t * 0.75));
      return {
        torsoPosOffset: [0, -fall * 1.4, -fall * 0.8],
        torsoRot: [-fall * 1.32, Math.sin(t * 6.0) * 0.35, fall * 0.25],
        neckRot: [0.35 * fall, 0, 0],
        leftShoulderRot: [-1.8 * (1 - fall * 0.4), 0, 0.55],
        rightShoulderRot: [-1.8 * (1 - fall * 0.4), 0, -0.55],
        leftHipRot: [-0.35 * fall, 0, 0.2],
        rightHipRot: [-0.55 * fall, 0, -0.2],
      };
    }

    case 'fingerSpin': {
      const nod = Math.sin(t * 4.0) * 0.08;
      return {
        torsoPosOffset: [0, Math.sin(t * 3.0) * 0.04, 0],
        torsoRot: [-0.04, 0.1, 0],
        neckRot: [nod, -0.08, 0],
        leftShoulderRot: [-0.4, 0.25, 0.15],
        rightShoulderRot: [-2.75, 0, -0.15],
        leftHipRot: [0, 0, 0.05],
        rightHipRot: [0, 0, -0.05],
      };
    }

    case 'chestPound': {
      const thump = 0.5 - 0.5 * Math.cos(t * 9.0);
      return {
        torsoPosOffset: [0, thump * 0.05, 0],
        torsoRot: [-0.05, 0, 0],
        neckRot: [0.06 * thump, 0, 0],
        leftShoulderRot: [0.08, 0, 0.14],
        rightShoulderRot: [-1.05 - thump * 0.25, -0.32, -0.18],
        leftHipRot: [0, 0, 0.05],
        rightHipRot: [0, 0, -0.05],
      };
    }

    case 'wave': {
      const wave = Math.sin(t * 10.0);
      return {
        torsoPosOffset: [0, Math.sin(t * 2.4) * 0.03, 0],
        torsoRot: [0, 0.08, -0.04],
        neckRot: [0, -0.08, 0.08 + wave * 0.03],
        leftShoulderRot: [0.06, 0, 0.08],
        rightShoulderRot: [-2.15, 0, -0.35 + wave * 0.28],
        leftHipRot: [0, 0, 0],
        rightHipRot: [0, 0, 0],
      };
    }

    case 'shocked': {
      const shake = Math.sin(t * 28.0) * 0.065;
      const jump = Math.pow(Math.abs(Math.sin(t * 9.0)), 0.6) * 0.24;
      return {
        torsoPosOffset: [shake, jump, 0],
        torsoRot: [-0.2, shake * 0.4, shake * 0.8],
        neckRot: [-0.18, shake * 1.8, 0],
        leftShoulderRot: [-2.55, 0.1, 0.42 + shake],
        rightShoulderRot: [-2.55, -0.1, -0.42 - shake],
        leftHipRot: [-0.18 - jump * 0.35, 0, 0.09],
        rightHipRot: [-0.18 - jump * 0.35, 0, -0.09],
      };
    }

    case 'point': {
      const pulse = Math.sin(t * 4.5) * 0.06;
      return {
        torsoPosOffset: [0, Math.sin(t * 2.2) * 0.02, 0],
        torsoRot: [0.06, -0.18, 0],
        neckRot: [-0.04, 0.16, 0],
        leftShoulderRot: [0.15, 0, 0.12],
        rightShoulderRot: [-1.45 + pulse, 0.15, -0.08],
        leftHipRot: [-0.08, 0, 0],
        rightHipRot: [0.1, 0, 0],
      };
    }

    case 'sit': {
      return {
        torsoPosOffset: [0, -1.25, 0],
        torsoRot: [0.04, 0, 0],
        neckRot: [0, Math.sin(t * 1.4) * 0.12, 0],
        leftShoulderRot: [-0.35, 0, 0.1],
        rightShoulderRot: [-0.35, 0, -0.1],
        leftHipRot: [-1.45, 0, 0.08],
        rightHipRot: [-1.45, 0, -0.08],
      };
    }

    case 'cheerJump': {
      const cycle = Math.abs(Math.sin(t * 7.5));
      const arms = -2.45 - cycle * 0.45;
      return {
        torsoPosOffset: [0, cycle * 0.72, 0],
        torsoRot: [-0.08 * cycle, Math.sin(t * 3.75) * 0.12, 0],
        neckRot: [-0.14 * cycle, Math.sin(t * 5.0) * 0.1, 0],
        leftShoulderRot: [arms, 0, 0.25 + cycle * 0.18],
        rightShoulderRot: [arms, 0, -0.25 - cycle * 0.18],
        leftHipRot: [-0.38 * cycle, 0, 0.08],
        rightHipRot: [-0.38 * cycle, 0, -0.08],
      };
    }

    case 'slamWindup': {
      const cock = clamp01(t);
      const back = easeOutCubic(cock);
      return {
        torsoPosOffset: [0, back * 0.35, -back * 0.12],
        torsoRot: [-0.28 * back, 0.22 * back, 0],
        neckRot: [0.16 * back, -0.14 * back, 0],
        leftShoulderRot: [-1.85 * back, 0.15, 0.28],
        rightShoulderRot: [-2.95 * back, -0.1, -0.22],
        leftHipRot: [0.42 * back, 0, 0.08],
        rightHipRot: [-0.28 * back, 0, -0.08],
      };
    }

    case 'blockSwat': {
      const swat = clamp01(t);
      const swing = swat < 0.35 ? -2.75 : -2.75 + easeOutBack((swat - 0.35) / 0.65) * 1.95;
      return {
        torsoPosOffset: [0, Math.sin(swat * Math.PI) * 0.45, 0],
        torsoRot: [0.14, (swat - 0.3) * 0.65, -0.12],
        neckRot: [-0.1, -(swat - 0.3) * 0.3, 0],
        leftShoulderRot: [-0.85, 0.2, 0.42],
        rightShoulderRot: [swing, -0.35, -0.55],
        leftHipRot: [-0.25, 0, 0.1],
        rightHipRot: [0.2, 0, -0.1],
      };
    }

    case 'crossStep': {
      const sway = Math.sin(t * 9.0);
      return {
        torsoPosOffset: [sway * 0.16, -0.28 + Math.abs(Math.cos(t * 9.0)) * 0.1, 0],
        torsoRot: [0.22, sway * 0.32, sway * 0.12],
        neckRot: [-0.16, -sway * 0.24, 0],
        leftShoulderRot: [-0.85 + Math.max(0, sway) * 0.55, 0.2, 0.24],
        rightShoulderRot: [-0.85 + Math.max(0, -sway) * 0.55, -0.2, -0.24],
        leftHipRot: [-0.52 + sway * 0.45, 0, 0.14],
        rightHipRot: [-0.52 - sway * 0.45, 0, -0.14],
      };
    }

    case 'sitBench': {
      const sway = Math.sin(t * 3.0);
      return {
        torsoPosOffset: [0, -1.15 + Math.abs(sway) * 0.05, 0],
        torsoRot: [0.06 + Math.sin(t * 2.0) * 0.04, sway * 0.06, 0],
        neckRot: [Math.sin(t * 4.0) * 0.08, Math.sin(t * 1.8) * 0.15, 0],
        leftShoulderRot: [-0.45 + Math.sin(t * 5.0) * 0.15, 0.12, 0.14],
        rightShoulderRot: [-0.45 - Math.sin(t * 5.0) * 0.15, -0.12, -0.14],
        leftHipRot: [-1.48, 0, 0.1],
        rightHipRot: [-1.48, 0, -0.1],
      };
    }

    case 'crowdCheer': {
      const beat = Math.pow(Math.abs(Math.sin(t * 9.5)), 0.62);
      const waveL = Math.sin(t * 9.5);
      const waveR = Math.sin(t * 9.5 + 0.65);
      return {
        torsoPosOffset: [0, beat * 0.38, 0],
        torsoRot: [-0.08, waveL * 0.16, waveL * 0.09],
        neckRot: [beat * 0.14 - 0.08, Math.sin(t * 4.2) * 0.14, 0],
        leftShoulderRot: [-2.35 - beat * 0.48 + waveL * 0.3, 0, 0.34],
        rightShoulderRot: [-2.35 - beat * 0.48 - waveR * 0.3, 0, -0.34],
        leftHipRot: [-beat * 0.24, 0, 0.08],
        rightHipRot: [-beat * 0.24, 0, -0.08],
      };
    }

    case 'glitchTwitch': {
      const step = Math.floor(t * 14);
      const jx = Math.sin(step * 19.3) * 0.12;
      const jRot = Math.cos(step * 11.7) * 0.28;
      const armSnapL = -1.2 + Math.sin(step * 23.1) * 0.95;
      const armSnapR = -1.2 + Math.cos(step * 17.9) * 0.95;
      return {
        torsoPosOffset: [jx, Math.abs(Math.sin(step * 7.1)) * 0.16, 0],
        torsoRot: [Math.sin(step * 5.3) * 0.22, jRot, Math.cos(step * 8.9) * 0.16],
        neckRot: [Math.sin(step * 13.7) * 0.25, Math.cos(step * 9.1) * 0.45, Math.sin(step * 6.3) * 0.18],
        leftShoulderRot: [armSnapL, 0.15, 0.28 + Math.abs(Math.sin(step)) * 0.25],
        rightShoulderRot: [armSnapR, -0.15, -0.28 - Math.abs(Math.cos(step)) * 0.25],
        leftHipRot: [Math.sin(step * 15.1) * 0.45, 0, 0.08],
        rightHipRot: [-Math.sin(step * 15.1) * 0.45, 0, -0.08],
      };
    }

    case 'ketchupShake': {
      const pumpL = Math.sin(t * 18.0);
      const pumpR = Math.sin(t * 18.0 + Math.PI);
      return {
        torsoPosOffset: [0, -1.05 + Math.abs(pumpL) * 0.08, 0],
        torsoRot: [0.12 + pumpL * 0.06, 0, pumpL * 0.04],
        neckRot: [-0.08, Math.sin(t * 6.0) * 0.1, 0],
        leftShoulderRot: [-1.35 + pumpL * 0.42, 0.15, 0.24],
        rightShoulderRot: [-1.35 + pumpR * 0.42, -0.15, -0.24],
        leftHipRot: [-1.42, 0, 0.1],
        rightHipRot: [-1.42, 0, -0.1],
      };
    }

    case 'fishingYank': {
      const yank = Math.sin(t * 10.5);
      return {
        torsoPosOffset: [0, Math.abs(yank) * 0.08, 0],
        torsoRot: [-0.15 + yank * 0.32, Math.sin(t * 4.0) * 0.12, 0],
        neckRot: [0.1 - yank * 0.18, 0, 0],
        leftShoulderRot: [-1.55 + yank * 0.65, 0.22, 0.2],
        rightShoulderRot: [-1.55 + yank * 0.65, -0.22, -0.2],
        leftHipRot: [-0.15, 0, 0.08],
        rightHipRot: [0.18, 0, -0.08],
      };
    }

    case 'jerkDance': {
      const kick = Math.sin(t * 15.0);
      const hop = Math.abs(Math.cos(t * 15.0)) * 0.28;
      return {
        torsoPosOffset: [0, hop, 0],
        torsoRot: [-0.12, kick * 0.2, kick * 0.08],
        neckRot: [0.08, -kick * 0.15, 0],
        leftShoulderRot: [-0.6 + kick * 0.85, 0, 0.35],
        rightShoulderRot: [-0.6 - kick * 0.85, 0, -0.35],
        leftHipRot: [kick * 0.95, 0, 0.08],
        rightHipRot: [-kick * 0.95, 0, -0.08],
      };
    }

    case 'typeBlur': {
      const tapL = Math.sin(t * 32.0);
      const tapR = Math.cos(t * 32.0);
      return {
        torsoPosOffset: [0, -1.12, 0],
        torsoRot: [0.14, 0, 0],
        neckRot: [0.12 + Math.sin(t * 8.0) * 0.04, 0, 0],
        leftShoulderRot: [-1.15 + tapL * 0.18, 0.18, 0.18],
        rightShoulderRot: [-1.15 + tapR * 0.18, -0.18, -0.18],
        leftHipRot: [-1.45, 0, 0.08],
        rightHipRot: [-1.45, 0, -0.08],
      };
    }

    case 'leanScroll': {
      const scroll = Math.sin(t * 4.5);
      return {
        torsoPosOffset: [0, Math.sin(t * 2.0) * 0.03, 0],
        torsoRot: [0.05, 0.12, -0.1],
        neckRot: [0.18 + Math.sin(t * 2.5) * 0.05, -0.1, 0.04],
        leftShoulderRot: [-0.95, 0.15, 0.52], // elbow resting on clock tower
        rightShoulderRot: [-1.35 + scroll * 0.08, -0.25, -0.18], // holding scrolling phone
        leftHipRot: [-0.08, 0, 0.08],
        rightHipRot: [0.08, 0, -0.06],
      };
    }

    case 'sipCoffee': {
      const sip = 0.5 - 0.5 * Math.cos(t * 3.8);
      return {
        torsoPosOffset: [0, sip * 0.04, 0],
        torsoRot: [0.16, Math.sin(t * 1.4) * 0.08, 0],
        neckRot: [0.1 - sip * 0.16, 0, 0],
        leftShoulderRot: [-0.35, 0.1, 0.16],
        rightShoulderRot: [-1.15 - sip * 0.65, -0.28, -0.14],
        leftHipRot: [-0.06, 0, 0.05],
        rightHipRot: [0.06, 0, -0.05],
      };
    }

    case 'scurry': {
      const w = t * 17.5;
      const swing = Math.sin(w);
      return {
        torsoPosOffset: [0, Math.abs(Math.cos(w)) * 0.18, 0],
        torsoRot: [0.28, swing * 0.18, swing * 0.06],
        neckRot: [-0.22, -swing * 0.1, 0],
        leftShoulderRot: [-swing * 1.25 - 0.25, 0, 0.16],
        rightShoulderRot: [swing * 1.25 - 0.25, 0, -0.16],
        leftHipRot: [swing * 1.2, 0, 0],
        rightHipRot: [-swing * 1.2, 0, 0],
      };
    }

    case 'dragHeavy': {
      const pull = Math.sin(t * 5.2);
      return {
        torsoPosOffset: [0, Math.abs(pull) * 0.08, 0],
        torsoRot: [0.42 + pull * 0.08, 0, pull * 0.05],
        neckRot: [-0.28, pull * 0.08, 0],
        leftShoulderRot: [0.65 + pull * 0.22, 0, 0.22],
        rightShoulderRot: [0.65 - pull * 0.22, 0, -0.22],
        leftHipRot: [pull * 0.55 - 0.25, 0, 0.08],
        rightHipRot: [-pull * 0.55 - 0.25, 0, -0.08],
      };
    }

    case 'waveSign': {
      const w = Math.sin(t * 14.0);
      return {
        torsoPosOffset: [0, Math.abs(w) * 0.1, 0],
        torsoRot: [-0.08, w * 0.12, w * 0.08],
        neckRot: [-0.12, -w * 0.1, 0],
        leftShoulderRot: [-2.45 + w * 0.25, 0.15, 0.25 + w * 0.15],
        rightShoulderRot: [-2.45 - w * 0.25, -0.15, -0.25 + w * 0.15],
        leftHipRot: [-0.35, 0, 0.1],
        rightHipRot: [-0.35, 0, -0.1],
      };
    }

    case 'flickTaunt': {
      const flick = Math.sin(t * 6.5);
      return {
        torsoPosOffset: [0, Math.abs(flick) * 0.04, 0],
        torsoRot: [0.24, -0.12, 0],
        neckRot: [0.22 + Math.sin(t * 9.0) * 0.06, 0.1, 0],
        leftShoulderRot: [-0.45, 0.25, 0.24],
        rightShoulderRot: [-1.15 - Math.max(0, flick) * 0.65, -0.12, -0.18],
        leftHipRot: [-0.1, 0, 0.06],
        rightHipRot: [0.1, 0, -0.06],
      };
    }

    case 'balloonPanic': {
      const flail = Math.sin(t * 22.0);
      return {
        torsoPosOffset: [flail * 0.12, Math.abs(Math.cos(t * 22.0)) * 0.16, 0],
        torsoRot: [-0.15 + flail * 0.18, Math.cos(t * 16.0) * 0.28, flail * 0.2],
        neckRot: [-0.1, flail * 0.35, 0],
        leftShoulderRot: [-2.1 + flail * 0.85, 0, 0.65],
        rightShoulderRot: [-2.1 - flail * 0.85, 0, -0.65],
        leftHipRot: [flail * 0.55, 0, 0.14],
        rightHipRot: [-flail * 0.55, 0, -0.14],
      };
    }

    case 'phoneTap': {
      const tap = 0.5 - 0.5 * Math.cos(t * 7.5);
      return {
        torsoPosOffset: [0, Math.sin(t * 2.2) * 0.03, 0],
        torsoRot: [-0.04, 0.08, 0],
        neckRot: [0.12, -0.06, 0.05],
        leftShoulderRot: [-1.32, 0.32, 0.14],
        rightShoulderRot: [-1.28 - tap * 0.28, -0.32, -0.14],
        leftHipRot: [0, 0, 0.05],
        rightHipRot: [0, 0, -0.05],
      };
    }

    case 'roflLaugh': {
      const roll = Math.sin(t * 13.0);
      return {
        torsoPosOffset: [0, -1.2 + Math.abs(roll) * 0.12, 0],
        torsoRot: [-1.15, roll * 0.28, roll * 0.18],
        neckRot: [0.25 + roll * 0.1, 0, 0],
        leftShoulderRot: [-1.1, 0.45, 0.3],
        rightShoulderRot: [-1.1, -0.45, -0.3],
        leftHipRot: [-0.95 + roll * 0.45, 0, 0.12],
        rightHipRot: [-0.95 - roll * 0.45, 0, -0.12],
      };
    }

    case 'winkIdle': {
      return {
        torsoPosOffset: [0, Math.sin(t * 2.4) * 0.025, 0],
        torsoRot: [0, 0.05, 0],
        neckRot: [0.02, -0.05, Math.sin(t * 2.0) * 0.05],
        leftShoulderRot: [-0.15, 0, 0.1],
        rightShoulderRot: [-0.15, 0, -0.1],
        leftHipRot: [0, 0, 0.04],
        rightHipRot: [0, 0, -0.04],
      };
    }

    case 'flexArms': {
      const pump = 0.5 - 0.5 * Math.cos(t * 5.0);
      return {
        torsoPosOffset: [0, pump * 0.05, 0],
        torsoRot: [-0.08, 0, 0],
        neckRot: [0.06, Math.sin(t * 2.5) * 0.12, 0],
        leftShoulderRot: [-1.55 - pump * 0.25, 0.4, 0.85],
        rightShoulderRot: [-1.55 - pump * 0.25, -0.4, -0.85],
        leftHipRot: [-0.06, 0, 0.08],
        rightHipRot: [-0.06, 0, -0.08],
      };
    }

    case 'dab': {
      return {
        torsoPosOffset: [0, -0.08, 0],
        torsoRot: [0.12, -0.25, 0.1],
        neckRot: [0.28, 0.35, -0.18],
        leftShoulderRot: [-1.65, 0.65, 0.35],
        rightShoulderRot: [-2.35, -0.15, -0.95],
        leftHipRot: [-0.12, 0, 0.12],
        rightHipRot: [0.12, 0, -0.12],
      };
    }

    case 'backflip': {
      const a = (t * 4.5) % (Math.PI * 2);
      return {
        torsoPosOffset: [0, Math.abs(Math.sin(a * 0.5)) * 2.2, 0],
        torsoRot: [-a, 0, 0],
        neckRot: [0.25, 0, 0],
        leftShoulderRot: [-1.8, 0, 0.3],
        rightShoulderRot: [-1.8, 0, -0.3],
        leftHipRot: [-1.2, 0, 0.08],
        rightHipRot: [-1.2, 0, -0.08],
      };
    }

    case 'moonwalk': {
      const w = t * 7.5;
      const glide = Math.sin(w);
      return {
        torsoPosOffset: [0, Math.abs(Math.sin(w)) * 0.06, 0],
        torsoRot: [0.14, -0.15, 0],
        neckRot: [-0.1, 0.15, 0],
        leftShoulderRot: [glide * 0.45, 0, 0.14],
        rightShoulderRot: [-glide * 0.45, 0, -0.14],
        leftHipRot: [-glide * 0.72, 0, 0],
        rightHipRot: [glide * 0.72, 0, 0],
      };
    }

    case 'facepalm': {
      const sigh = Math.sin(t * 3.6);
      return {
        torsoPosOffset: [0, -0.08 + Math.abs(sigh) * 0.04, 0],
        torsoRot: [0.22 + sigh * 0.06, 0, 0],
        neckRot: [0.32, Math.sin(t * 6.5) * 0.16, 0],
        leftShoulderRot: [0.18, 0, 0.16],
        rightShoulderRot: [-2.18, -0.45, -0.22],
        leftHipRot: [-0.08, 0, 0.05],
        rightHipRot: [-0.08, 0, -0.05],
      };
    }

    case 'cower': {
      const shiver = Math.sin(t * 24.0) * 0.05;
      return {
        torsoPosOffset: [shiver, -0.55, 0],
        torsoRot: [0.42, 0, shiver],
        neckRot: [-0.25, shiver * 2, 0],
        leftShoulderRot: [-2.2, 0.35, 0.25],
        rightShoulderRot: [-2.2, -0.35, -0.25],
        leftHipRot: [-0.85, 0, 0.1],
        rightHipRot: [-0.85, 0, -0.1],
      };
    }

    case 'heroLand': {
      return {
        torsoPosOffset: [0, -0.78, 0],
        torsoRot: [0.48, -0.22, 0],
        neckRot: [-0.36, 0.22, 0],
        leftShoulderRot: [0.65, 0, 0.45],
        rightShoulderRot: [-1.35, 0, -0.15],
        leftHipRot: [-1.1, 0, 0.15],
        rightHipRot: [0.45, 0, -0.15],
      };
    }

    case 'victorySpin': {
      return {
        torsoPosOffset: [0, Math.abs(Math.sin(t * 8.0)) * 0.45, 0],
        torsoRot: [0, t * 6.5, 0],
        neckRot: [-0.1, 0, 0],
        leftShoulderRot: [-2.55, 0, 0.35],
        rightShoulderRot: [-2.55, 0, -0.35],
        leftHipRot: [-0.2, 0, 0.08],
        rightHipRot: [0.2, 0, -0.08],
      };
    }

    case 'salute': {
      return {
        torsoPosOffset: [0, Math.sin(t * 2.0) * 0.02, 0],
        torsoRot: [-0.03, 0, 0],
        neckRot: [0, 0, 0],
        leftShoulderRot: [0.05, 0, 0.08],
        rightShoulderRot: [-2.18, -0.35, -0.25],
        leftHipRot: [0, 0, 0.04],
        rightHipRot: [0, 0, -0.04],
      };
    }

    case 'dramaticPoint': {
      const jab = Math.pow(Math.max(0, Math.sin(t * 8.5)), 0.5);
      return {
        torsoPosOffset: [0, jab * 0.1, 0.08],
        torsoRot: [0.22, -0.42, 0],
        neckRot: [-0.16, 0.36, 0],
        leftShoulderRot: [0.55, 0, 0.38],
        rightShoulderRot: [-1.68 - jab * 0.22, 0.14, -0.12],
        leftHipRot: [-0.32, 0, 0.12],
        rightHipRot: [0.32, 0, -0.12],
      };
    }

    case 'superheroFly': {
      const bob = Math.sin(t * 5.0) * 0.18;
      return {
        torsoPosOffset: [0, 0.6 + bob, 0],
        torsoRot: [1.15, 0, Math.sin(t * 3.0) * 0.06],
        neckRot: [-0.75, 0, 0],
        leftShoulderRot: [-2.85, 0, 0.15],
        rightShoulderRot: [-0.35, 0, -0.15],
        leftHipRot: [0.18, 0, 0.06],
        rightHipRot: [-0.25, 0, -0.06],
      };
    }

    case 'ninjaRun': {
      const w = t * 14.0;
      const stride = Math.sin(w);
      return {
        torsoPosOffset: [0, Math.abs(Math.cos(w)) * 0.2, 0],
        torsoRot: [0.58, stride * 0.12, 0],
        neckRot: [-0.45, 0, 0],
        leftShoulderRot: [0.95, 0, 0.28],
        rightShoulderRot: [0.95, 0, -0.28],
        leftHipRot: [stride * 1.15, 0, 0.06],
        rightHipRot: [-stride * 1.15, 0, -0.06],
      };
    }

    case 'tableFlip': {
      const lift = Math.min(1, Math.max(0, t * 1.4));
      const ang = -0.6 - easeOutBack(lift) * 1.85;
      return {
        torsoPosOffset: [0, lift * 0.22, 0],
        torsoRot: [-0.24 * lift, 0, 0],
        neckRot: [0.15 * lift, 0, 0],
        leftShoulderRot: [ang, 0.18, 0.2],
        rightShoulderRot: [ang, -0.18, -0.2],
        leftHipRot: [-0.2, 0, 0.12],
        rightHipRot: [0.22, 0, -0.12],
      };
    }

    case 'micDrop': {
      const drop = Math.min(1, Math.max(0, t));
      return {
        torsoPosOffset: [0, Math.sin(t * 2.0) * 0.03, 0],
        torsoRot: [-0.08, 0.18, 0],
        neckRot: [0.08, -0.16, 0.05],
        leftShoulderRot: [-0.25, 0.12, 0.14],
        rightShoulderRot: [-1.45 + drop * 0.9, -0.15, -0.28],
        leftHipRot: [-0.05, 0, 0.06],
        rightHipRot: [0.05, 0, -0.06],
      };
    }

    case 'dramaticKneel': {
      const tremor = Math.sin(t * 16.0) * 0.03;
      return {
        torsoPosOffset: [tremor, -0.92, 0],
        torsoRot: [0.22, 0, tremor],
        neckRot: [-0.45, Math.sin(t * 2.5) * 0.15, 0],
        leftShoulderRot: [-2.15, 0.15, 0.35],
        rightShoulderRot: [-2.15, -0.15, -0.35],
        leftHipRot: [-1.35, 0, 0.15],
        rightHipRot: [0.35, 0, -0.15],
      };
    }

    case 'headSpin': {
      return {
        torsoPosOffset: [0, 0.12, 0],
        torsoRot: [0, Math.sin(t * 2.0) * 0.1, 0],
        neckRot: [0, t * 14.0, 0],
        leftShoulderRot: [-0.8, 0, 0.45],
        rightShoulderRot: [-0.8, 0, -0.45],
        leftHipRot: [-0.15, 0, 0.1],
        rightHipRot: [0.15, 0, -0.1],
      };
    }

    case 'tPoseGlitch': {
      const snap = Math.floor(t * 16);
      const jitter = Math.sin(snap * 13.7) * 0.09;
      return {
        torsoPosOffset: [jitter, Math.abs(Math.cos(snap * 7.3)) * 0.1, 0],
        torsoRot: [0, Math.sin(snap * 5.1) * 0.14, 0],
        neckRot: [jitter * 2, Math.cos(snap * 9.3) * 0.25, 0],
        leftShoulderRot: [0, 0, 1.52 + jitter],
        rightShoulderRot: [0, 0, -1.52 - jitter],
        leftHipRot: [0, 0, 0.08],
        rightHipRot: [0, 0, -0.08],
      };
    }

    case 'flexDoubleBicep': {
      const pump = Math.pow(0.5 - 0.5 * Math.cos(t * 8.5), 0.65);
      return {
        torsoPosOffset: [0, pump * 0.18, 0],
        torsoRot: [-0.18, Math.sin(t * 4.2) * 0.22, 0],
        neckRot: [0.1, -Math.sin(t * 4.2) * 0.12, 0],
        leftShoulderRot: [-1.52 - pump * 0.28, 0.48, 1.25],
        rightShoulderRot: [-1.52 - pump * 0.28, -0.48, -1.25],
        leftHipRot: [-0.16, 0, 0.16],
        rightHipRot: [-0.16, 0, -0.16],
      };
    }

    case 'shockedBackstep': {
      const step = Math.sin(t * 8.0);
      return {
        torsoPosOffset: [0, Math.abs(step) * 0.12, -0.25],
        torsoRot: [-0.26, step * 0.12, 0],
        neckRot: [0.16, 0, 0],
        leftShoulderRot: [-1.75, 0.2, 0.45],
        rightShoulderRot: [-1.75, -0.2, -0.45],
        leftHipRot: [0.42 + step * 0.2, 0, 0.1],
        rightHipRot: [-0.22 - step * 0.2, 0, -0.1],
      };
    }

    case 'fingerGuns': {
      const pew = Math.sin(t * 10.5);
      const pop = Math.pow(Math.abs(pew), 0.55);
      return {
        torsoPosOffset: [0, pop * 0.14, 0],
        torsoRot: [-0.12, Math.sin(t * 4.2) * 0.22, 0],
        neckRot: [0.08, -Math.sin(t * 4.2) * 0.16, 0.1],
        leftShoulderRot: [-1.52 + Math.max(0, pew) * 0.42, 0.2, 0.18],
        rightShoulderRot: [-1.52 + Math.max(0, -pew) * 0.42, -0.2, -0.18],
        leftHipRot: [-0.12, 0, 0.1],
        rightHipRot: [0.12, 0, -0.1],
      };
    }

    case 'moneyRain': {
      const toss = Math.sin(t * 10.0);
      return {
        torsoPosOffset: [0, Math.abs(toss) * 0.12, 0],
        torsoRot: [-0.14, toss * 0.18, 0],
        neckRot: [-0.18, 0, 0],
        leftShoulderRot: [-2.1 + toss * 0.45, 0.2, 0.35],
        rightShoulderRot: [-2.1 - toss * 0.45, -0.2, -0.35],
        leftHipRot: [-0.1, 0, 0.08],
        rightHipRot: [0.1, 0, -0.08],
      };
    }

    case 'sitThrone': {
      return {
        torsoPosOffset: [0, -1.05, 0],
        torsoRot: [-0.06, Math.sin(t * 1.5) * 0.06, 0],
        neckRot: [0.05, Math.sin(t * 2.0) * 0.1, 0],
        leftShoulderRot: [-0.75, 0.25, 0.22],
        rightShoulderRot: [-0.75, -0.25, -0.22],
        leftHipRot: [-1.48, 0, 0.14],
        rightHipRot: [-1.48, 0, -0.14],
      };
    }

    case 'crawlDesperate': {
      const c = Math.sin(t * 11.0);
      return {
        torsoPosOffset: [0, -2.05, 0],
        torsoRot: [1.32, c * 0.16, 0],
        neckRot: [-0.95, 0, 0],
        leftShoulderRot: [-2.35 + c * 0.55, 0, 0.2],
        rightShoulderRot: [-2.35 - c * 0.55, 0, -0.2],
        leftHipRot: [-0.35 - c * 0.45, 0, 0.12],
        rightHipRot: [-0.35 + c * 0.45, 0, -0.12],
      };
    }

    case 'cartwheel': {
      const spin = (t * 5.5) % (Math.PI * 2);
      return {
        torsoPosOffset: [0, Math.abs(Math.sin(spin)) * 1.4, 0],
        torsoRot: [0, 0, spin],
        neckRot: [0, 0, 0],
        leftShoulderRot: [0, 0, 2.65],
        rightShoulderRot: [0, 0, -2.65],
        leftHipRot: [0, 0, 0.55],
        rightHipRot: [0, 0, -0.55],
      };
    }

    case 'stompRage': {
      const st = Math.sin(t * 13.0);
      return {
        torsoPosOffset: [0, Math.abs(st) * 0.22, 0],
        torsoRot: [0.18, st * 0.14, st * 0.08],
        neckRot: [-0.12, 0, 0],
        leftShoulderRot: [-1.2 + st * 0.5, 0, 0.38],
        rightShoulderRot: [-1.2 - st * 0.5, 0, -0.38],
        leftHipRot: [-Math.max(0, st) * 1.05, 0, 0.1],
        rightHipRot: [-Math.max(0, -st) * 1.05, 0, -0.1],
      };
    }

    case 'animePowerUp': {
      const vib = Math.sin(t * 28.0) * 0.05;
      return {
        torsoPosOffset: [vib, 0.08 + Math.abs(Math.sin(t * 14.0)) * 0.06, 0],
        torsoRot: [-0.18, 0, vib],
        neckRot: [-0.36, 0, 0],
        leftShoulderRot: [-0.55, 0.45, 0.72 + vib],
        rightShoulderRot: [-0.55, -0.45, -0.72 - vib],
        leftHipRot: [-0.22, 0.12, 0.28],
        rightHipRot: [-0.22, -0.12, -0.28],
      };
    }

    case 'kamehamehaCharge': {
      const pulse = Math.sin(t * 18.0) * 0.06;
      return {
        torsoPosOffset: [0, -0.12, 0],
        torsoRot: [0.16, -0.68, 0],
        neckRot: [-0.08, 0.62, 0],
        leftShoulderRot: [-1.15 + pulse, -0.55, 0.35],
        rightShoulderRot: [-1.25 - pulse, -0.45, 0.25],
        leftHipRot: [-0.38, 0.25, 0.22],
        rightHipRot: [0.22, -0.2, -0.22],
      };
    }

    case 'jojoMenacing': {
      return {
        torsoPosOffset: [0, 0, 0],
        torsoRot: [-0.24, 0.36, -0.18],
        neckRot: [0.15, -0.32, 0.16],
        leftShoulderRot: [-2.45, 0.3, 0.48],
        rightShoulderRot: [0.35, -0.25, -0.42],
        leftHipRot: [-0.28, 0.15, 0.16],
        rightHipRot: [0.18, -0.15, -0.14],
      };
    }

    case 'domainExpansion': {
      return {
        torsoPosOffset: [0, 0.12 + Math.sin(t * 4.0) * 0.04, 0],
        torsoRot: [-0.05, 0, 0],
        neckRot: [0.14, 0, 0],
        leftShoulderRot: [-1.52, -0.48, 0.15],
        rightShoulderRot: [-1.52, 0.48, -0.15],
        leftHipRot: [-0.08, 0, 0.08],
        rightHipRot: [-0.08, 0, -0.08],
      };
    }

    case 'uppercutLaunch': {
      return {
        torsoPosOffset: [0, 0.65, 0],
        torsoRot: [-0.28, -0.55, 0.12],
        neckRot: [-0.2, 0.45, 0],
        leftShoulderRot: [0.55, 0, 0.35],
        rightShoulderRot: [-2.85, 0.18, -0.12],
        leftHipRot: [-0.85, 0, 0.12],
        rightHipRot: [0.35, 0, -0.12],
      };
    }

    case 'dropkick': {
      return {
        torsoPosOffset: [0, 1.15, 0],
        torsoRot: [-1.25, 0.25, 0.18],
        neckRot: [0.45, 0, 0],
        leftShoulderRot: [-0.6, 0, 0.95],
        rightShoulderRot: [-0.6, 0, -0.95],
        leftHipRot: [-1.45, 0, 0.08],
        rightHipRot: [-1.25, 0, -0.12],
      };
    }

    case 'cryingFetal': {
      const sob = Math.sin(t * 14.0) * 0.08;
      return {
        torsoPosOffset: [0, -1.65, 0],
        torsoRot: [0.75 + sob, 0, 0],
        neckRot: [0.42, 0, 0],
        leftShoulderRot: [-1.85, -0.35, 0.22],
        rightShoulderRot: [-1.85, 0.35, -0.22],
        leftHipRot: [-1.45, 0, 0.18],
        rightHipRot: [-1.45, 0, -0.18],
      };
    }

    case 'phoneDoomscroll': {
      const tap = Math.sin(t * 9.0) * 0.08;
      return {
        torsoPosOffset: [0, 0, 0],
        torsoRot: [0.16, 0, 0],
        neckRot: [0.42, 0, 0],
        leftShoulderRot: [-1.05, -0.3, 0.14],
        rightShoulderRot: [-1.12 + tap, 0.35, -0.14],
        leftHipRot: [0, 0, 0.04],
        rightHipRot: [0, 0, -0.04],
      };
    }

    case 'dabFreeze': {
      return {
        torsoPosOffset: [0, 0, 0],
        torsoRot: [0.18, 0.28, -0.14],
        neckRot: [0.48, -0.45, 0],
        leftShoulderRot: [-1.45, -0.85, 0.25],
        rightShoulderRot: [-1.65, 0, -1.25],
        leftHipRot: [-0.18, 0, 0.16],
        rightHipRot: [0.12, 0, -0.16],
      };
    }

    case 'tackleDive': {
      return {
        torsoPosOffset: [0, 0.45, 0],
        torsoRot: [1.35, 0, 0],
        neckRot: [-0.65, 0, 0],
        leftShoulderRot: [-2.45, 0, 0.25],
        rightShoulderRot: [-2.45, 0, -0.25],
        leftHipRot: [0.22, 0, 0.1],
        rightHipRot: [0.22, 0, -0.1],
      };
    }

    case 'evilLaugh': {
      const laugh = Math.sin(t * 15.0) * 0.14;
      return {
        torsoPosOffset: [0, Math.abs(laugh) * 0.2, 0],
        torsoRot: [-0.28 + laugh, 0, 0],
        neckRot: [-0.45 + laugh, 0, 0],
        leftShoulderRot: [-2.2 + laugh, 0, 0.55],
        rightShoulderRot: [-2.2 + laugh, 0, -0.55],
        leftHipRot: [-0.1, 0, 0.14],
        rightHipRot: [-0.1, 0, -0.14],
      };
    }

    case 'bowRespect': {
      return {
        torsoPosOffset: [0, -0.25, 0],
        torsoRot: [0.85, 0, 0],
        neckRot: [0.25, 0, 0],
        leftShoulderRot: [0.12, 0, 0.08],
        rightShoulderRot: [0.12, 0, -0.08],
        leftHipRot: [0, 0, 0.04],
        rightHipRot: [0, 0, -0.04],
      };
    }

    case 'pushUpLoop': {
      // Clean grounded David Goggins rain push-up loop (zero floor sinking!)
      const rep = 0.5 - 0.5 * Math.cos(t * 7.2);
      return {
        torsoPosOffset: [0, -1.05 + rep * 0.44, 0.2],
        torsoRot: [1.18 - rep * 0.14, 0, 0],
        neckRot: [-0.72, Math.sin(t * 3.6) * 0.05, 0],
        leftShoulderRot: [-1.42 - rep * 0.28, 0.15, 0.18],
        rightShoulderRot: [-1.42 - rep * 0.28, -0.15, -0.18],
        leftHipRot: [1.05, 0, 0.06],
        rightHipRot: [1.05, 0, -0.06],
      };
    }

    case 'barbellCurlRage': {
      // Intense heavy barbell curl / rage lift with torso grit & explosive top lock
      const rep = 0.5 - 0.5 * Math.cos(t * 5.8);
      const grit = Math.sin(t * 28.0) * 0.03 * rep;
      return {
        torsoPosOffset: [0, -0.06 + rep * 0.1, 0],
        torsoRot: [-0.14 * rep + 0.06, grit, 0],
        neckRot: [-0.18 * rep, grit * 1.4, 0],
        leftShoulderRot: [-0.45 - rep * 1.38, 0.16, 0.14],
        rightShoulderRot: [-0.45 - rep * 1.38, -0.16, -0.14],
        leftHipRot: [-0.08, 0, 0.1],
        rightHipRot: [-0.08, 0, -0.1],
        leftElbowRot: -0.4 - rep * 1.65,
        rightElbowRot: -0.4 - rep * 1.65,
        leftKneeRot: 0.14,
        rightKneeRot: 0.14,
      };
    }

    case 'footStubHop': {
      // Realistic Lego/brick stub pain reaction: left leg lifted high, BOTH hands angled INWARD clutching the hurt foot!
      const wince = Math.sin(t * 16.0);
      return {
        torsoPosOffset: [0, 0, 0],
        torsoRot: [0.36 + wince * 0.05, wince * 0.1, -0.1],
        neckRot: [0.32 - wince * 0.08, Math.sin(t * 10.0) * 0.12, 0.06],
        leftShoulderRot: [-0.96, 0.25, 0.42],
        rightShoulderRot: [-1.05, -0.32, -0.52],
        leftHipRot: [-1.26 + wince * 0.08, 0.12, 0.1],
        rightHipRot: [-0.08, 0, -0.06],
      };
    }

    // ===== ENGINE V12 REALISTIC ARTICULATED PROP-INTERACTION POSES =====
    case 'sipDrink': {
      // Smoothly brings a bone-locked cup in RightHandGrip cleanly upright right in front of the mouth!
      const cycle = (Math.sin(t * 2.4 - 0.5) + 1) * 0.5;
      const lift = clamp01((cycle - 0.15) / 0.65);
      const ease = easeInOutCubic(lift);
      return {
        torsoPosOffset: [0, Math.sin(t * 2.0) * 0.02, 0],
        torsoRot: [-0.03 * ease, -0.06 * ease, 0.02 * ease],
        neckRot: [-0.1 * ease, 0.05 * ease, 0],
        leftShoulderRot: [-0.15, 0, 0.1],
        // Total shoulder+elbow sum reaches ~ -1.60 rad (-92 deg) so uprightCup stays perfectly vertical!
        rightShoulderRot: [-0.42 - ease * 0.44, -0.18 * ease, -0.12 - ease * 0.22],
        leftHipRot: [0, 0, 0.03],
        rightHipRot: [0, 0, -0.03],
        leftElbowRot: -0.35,
        rightElbowRot: -0.52 - ease * 0.34,
        leftKneeRot: 0.05,
        rightKneeRot: 0.05,
      };
    }

    case 'eatBite': {
      // Brings held pizza/food cleanly up to mouth with realistic chewing head bob!
      const cycle = (Math.sin(t * 3.1) + 1) * 0.5;
      const lift = easeInOutCubic(clamp01(cycle * 1.15));
      const chew = lift > 0.7 ? Math.sin(t * 22.0) * 0.06 : 0;
      return {
        torsoPosOffset: [0, Math.sin(t * 2.4) * 0.02, 0],
        torsoRot: [0.05 * lift, -0.06 * lift, 0],
        neckRot: [0.06 * lift + chew, 0.04, 0],
        leftShoulderRot: [-0.18, 0, 0.1],
        rightShoulderRot: [-0.52 - lift * 0.55, -0.28 * lift, -0.14 - lift * 0.26],
        leftHipRot: [0, 0, 0.03],
        rightHipRot: [0, 0, -0.03],
        leftElbowRot: -0.4,
        rightElbowRot: -0.95 - lift * 0.88,
        leftKneeRot: 0.05,
        rightKneeRot: 0.05,
      };
    }

    case 'holdTrayWaiter': {
      // Steady bent forearm carrying a tray/plate while walking smoothly!
      const w = t * 5.8;
      const swing = Math.sin(w);
      const pass = Math.cos(w);
      return {
        torsoPosOffset: [0, Math.abs(pass) * 0.07, 0],
        torsoRot: [0.04, swing * 0.06, 0],
        neckRot: [-0.03, -swing * 0.04, 0],
        leftShoulderRot: [-swing * 0.45, 0, 0.08],
        rightShoulderRot: [-0.35, -0.1, -0.16],
        leftHipRot: [swing * 0.55, 0, 0],
        rightHipRot: [-swing * 0.55, 0, 0],
        leftElbowRot: -0.35,
        rightElbowRot: -1.48,
        leftKneeRot: Math.max(0.05, (0.5 - 0.5 * pass) * 0.62),
        rightKneeRot: Math.max(0.05, (0.5 + 0.5 * pass) * 0.62),
      };
    }

    case 'chaseSwingTool': {
      // Full bent-knee angry sprint while right arm stays raised shaking a gripped rolling pin / tool!
      const w = t * 11.5;
      const swing = Math.sin(w);
      const pass = Math.cos(w);
      const shake = Math.sin(t * 16.0) * 0.28;
      const leftKnee = Math.max(0.1, (0.5 - 0.5 * pass + Math.max(0, swing) * 0.45) * 1.38);
      const rightKnee = Math.max(0.1, (0.5 + 0.5 * pass + Math.max(0, -swing) * 0.45) * 1.38);
      return {
        torsoPosOffset: [0, Math.abs(pass) * 0.2, 0],
        torsoRot: [0.22, Math.sin(w) * 0.14, 0.04],
        neckRot: [-0.16, -Math.sin(w) * 0.08, 0],
        leftShoulderRot: [-swing * 1.0 - 0.12, 0, 0.12],
        rightShoulderRot: [-1.52 + shake, -0.12, -0.18],
        leftHipRot: [swing * 1.0 - 0.12, 0, 0],
        rightHipRot: [-swing * 1.0 - 0.12, 0, 0],
        leftElbowRot: -1.25,
        rightElbowRot: -0.78 + shake * 0.6,
        leftKneeRot: leftKnee,
        rightKneeRot: rightKnee,
      };
    }

    case 'phoneScroll': {
      // Both elbows naturally bent in front of chest looking down at a glowing phone!
      const tap = Math.sin(t * 7.0) * 0.06;
      return {
        torsoPosOffset: [0, Math.sin(t * 2.1) * 0.02, 0],
        torsoRot: [0.08, 0, 0],
        neckRot: [0.26, Math.sin(t * 1.4) * 0.04, 0],
        leftShoulderRot: [-0.42, 0.24, 0.16],
        rightShoulderRot: [-0.46 + tap, -0.26, -0.16],
        leftHipRot: [0, 0, 0.03],
        rightHipRot: [0, 0, -0.03],
        leftElbowRot: -1.28,
        rightElbowRot: -1.36 + tap,
        leftKneeRot: 0.06,
        rightKneeRot: 0.06,
      };
    }

    case 'sitRelaxed': {
      // Natural 90-degree hip & 90-degree knee bend so seated legs rest cleanly down with sneakers on floor!
      const breath = Math.sin(t * 2.0);
      return {
        torsoPosOffset: [0, -0.58 + breath * 0.015, 0],
        torsoRot: [0.06, Math.sin(t * 0.8) * 0.04, 0],
        neckRot: [0.12 + breath * 0.02, Math.sin(t * 1.1) * 0.08, 0],
        leftShoulderRot: [-0.38, 0.18, 0.14],
        rightShoulderRot: [-0.44 + Math.sin(t * 6.0) * 0.05, -0.22, -0.14],
        leftHipRot: [-1.42, 0.08, 0.06],
        rightHipRot: [-1.42, -0.08, -0.06],
        leftElbowRot: -1.15,
        rightElbowRot: -1.25,
        leftKneeRot: 1.42,
        rightKneeRot: 1.42,
      };
    }

    case 'studioStandCool': {
      // Viral studio intro standing stance: relaxed cool vibe with V12 soft elbows & subtle beat breath
      const breath = Math.sin(t * 3.0);
      return {
        torsoPosOffset: [0, breath * 0.02, 0],
        torsoRot: [0.02, Math.sin(t * 1.3) * 0.04, 0],
        neckRot: [breath * 0.02, Math.sin(t * 1.7) * 0.06, Math.sin(t * 1.1) * 0.02],
        leftShoulderRot: [-0.06 + breath * 0.03, 0, 0.08],
        rightShoulderRot: [-0.06 - breath * 0.03, 0, -0.08],
        leftHipRot: [0, 0, 0.03],
        rightHipRot: [0, 0, -0.03],
        leftElbowRot: -0.22,
        rightElbowRot: -0.22,
        leftKneeRot: 0.06,
        rightKneeRot: 0.06,
      };
    }

    case 'studioLyingFlat': {
      // Viral "I sleep" flat-on-back studio pose: relaxed flat body, arms splayed naturally out on floor
      const breath = Math.sin(t * 2.4);
      return {
        torsoPosOffset: [0, 0, breath * 0.01],
        torsoRot: [0, 0, 0],
        neckRot: [0, 0, 0],
        leftShoulderRot: [0.06, 0, 0.52 + breath * 0.02],
        rightShoulderRot: [0.06, 0, -0.52 - breath * 0.02],
        leftHipRot: [0.02, 0, 0.06],
        rightHipRot: [0.02, 0, -0.06],
        leftElbowRot: -0.08,
        rightElbowRot: -0.08,
        leftKneeRot: 0.03,
        rightKneeRot: 0.03,
      };
    }

    case 'studioFallArmsOut': {
      // Mid-fall arms splaying outward as character flops straight backward like reference Reel!
      return {
        torsoPosOffset: [0, 0, 0],
        torsoRot: [0, 0, 0],
        neckRot: [-0.08, 0, 0],
        leftShoulderRot: [-0.18, 0, 0.62],
        rightShoulderRot: [-0.18, 0, -0.62],
        leftHipRot: [0.04, 0, 0.06],
        rightHipRot: [0.04, 0, -0.06],
        leftElbowRot: -0.15,
        rightElbowRot: -0.15,
        leftKneeRot: 0.04,
        rightKneeRot: 0.04,
      };
    }

    case 'studioFingerSnapReady': {
      // Confident standing hero pose with right hand raised cleanly beside shoulder (zero face overlap!)
      const breath = Math.sin(t * 4.0) * 0.015;
      return {
        torsoPosOffset: [0, 0.02 + breath, 0],
        torsoRot: [-0.04, -0.08, 0],
        neckRot: [-0.02, 0.08, 0],
        leftShoulderRot: [-0.12, 0.06, 0.12],
        rightShoulderRot: [-1.18, 0.18, -0.58],
        leftHipRot: [0, 0, 0.05],
        rightHipRot: [0, 0, -0.05],
        leftElbowRot: -0.38,
        rightElbowRot: -1.12,
        leftKneeRot: 0.04,
        rightKneeRot: 0.04,
      };
    }

    case 'studioFingerSnapFlick': {
      // Explosive finger-snap follow-through: right hand whips crisply beside face/shoulder so sunglasses stay 100% clear!
      return {
        torsoPosOffset: [0, 0.05, 0],
        torsoRot: [-0.07, -0.12, 0.03],
        neckRot: [-0.06, 0.1, -0.04],
        leftShoulderRot: [-0.14, 0.08, 0.16],
        rightShoulderRot: [-1.42, 0.24, -0.78],
        leftHipRot: [0, 0, 0.06],
        rightHipRot: [0, 0, -0.06],
        leftElbowRot: -0.45,
        rightElbowRot: -0.72,
        leftKneeRot: 0.04,
        rightKneeRot: 0.04,
      };
    }

    case 'filmSelfieV12': {
      // Lively V12 creator filming pose: right arm holds bone-locked selfie stick/phone, left gestures enthusiastically, knees bounce!
      const bounce = Math.abs(Math.sin(t * 7.2));
      const gesture = Math.sin(t * 8.5);
      return {
        torsoPosOffset: [0, bounce * 0.1, 0],
        torsoRot: [0.05, Math.sin(t * 3.2) * 0.12, Math.sin(t * 3.6) * 0.05],
        neckRot: [-0.04, -Math.sin(t * 3.2) * 0.08, 0.04],
        leftShoulderRot: [-0.95 + gesture * 0.42, 0.22, 0.34],
        rightShoulderRot: [-1.32, -0.15, -0.18],
        leftHipRot: [-0.14 * bounce, 0, 0.06],
        rightHipRot: [-0.14 * bounce, 0, -0.06],
        leftElbowRot: -0.85 - Math.max(0, gesture) * 0.45,
        rightElbowRot: -0.48,
        leftKneeRot: 0.14 + bounce * 0.24,
        rightKneeRot: 0.14 + bounce * 0.24,
      };
    }

    case 'countCashBounceV12': {
      // Cocky rich-creator bounce: both bent elbows fanning bone-locked cash stacks with rhythmic knee bounce!
      const beat = Math.abs(Math.sin(t * 8.0));
      const fan = Math.sin(t * 14.0);
      return {
        torsoPosOffset: [0, beat * 0.14, 0],
        torsoRot: [-0.08, Math.sin(t * 4.0) * 0.16, Math.sin(t * 4.0) * 0.06],
        neckRot: [0.06, -Math.sin(t * 4.0) * 0.12, 0],
        leftShoulderRot: [-0.72 + fan * 0.18, 0.34, 0.22],
        rightShoulderRot: [-0.76 - fan * 0.22, -0.34, -0.22],
        leftHipRot: [-0.18 * beat, 0, 0.08],
        rightHipRot: [-0.18 * beat, 0, -0.08],
        leftElbowRot: -1.15 + fan * 0.18,
        rightElbowRot: -1.22 - fan * 0.22,
        leftKneeRot: 0.18 + beat * 0.26,
        rightKneeRot: 0.18 + beat * 0.26,
      };
    }

    case 'brokeSighSlouchV12': {
      // Defeated seated park-bench slouch: shoulders slumped, right bent elbow holding $0.47 phone, slow disappointed head shake!
      const sigh = Math.sin(t * 2.4);
      return {
        torsoPosOffset: [0, -0.62 + sigh * 0.02, 0],
        torsoRot: [0.22 + sigh * 0.04, 0, 0],
        neckRot: [0.34, Math.sin(t * 3.8) * 0.14, 0.04],
        leftShoulderRot: [-0.28, 0.12, 0.12],
        rightShoulderRot: [-0.52, -0.26, -0.14],
        leftHipRot: [-1.42, 0.08, 0.08],
        rightHipRot: [-1.42, -0.08, -0.08],
        leftElbowRot: -0.95,
        rightElbowRot: -1.32,
        leftKneeRot: 1.42,
        rightKneeRot: 1.42,
      };
    }

    case 'grabMicLockInV12': {
      // Explosive lock-in recording stance: right arm brings bone-locked studio mic cleanly up to mouth, left hand coolly ready!
      const pulse = Math.sin(t * 5.2) * 0.03;
      return {
        torsoPosOffset: [0, 0.04 + Math.abs(pulse), 0],
        torsoRot: [-0.04, -0.1, 0],
        neckRot: [0.02, 0.08, 0],
        leftShoulderRot: [-0.24, 0.1, 0.14],
        rightShoulderRot: [-0.82, -0.22, -0.16],
        leftHipRot: [-0.06, 0, 0.06],
        rightHipRot: [-0.06, 0, -0.06],
        leftElbowRot: -0.58,
        rightElbowRot: -1.18,
        leftKneeRot: 0.1,
        rightKneeRot: 0.1,
      };
    }

    case 'penthouseSipBossV12': {
      // Sunset penthouse millionaire vibe: smoothly raises bone-locked Turkish tea to mouth with cool confident nod!
      const cycle = (Math.sin(t * 2.2 - 0.6) + 1) * 0.5;
      const lift = clamp01((cycle - 0.18) / 0.62);
      const ease = easeInOutCubic(lift);
      return {
        torsoPosOffset: [0, Math.sin(t * 2.0) * 0.025, 0],
        torsoRot: [-0.04 * ease, Math.sin(t * 1.1) * 0.06, 0],
        neckRot: [-0.08 * ease, Math.sin(t * 1.2) * 0.05, 0],
        leftShoulderRot: [-0.18, 0.12, 0.16],
        rightShoulderRot: [-0.42 - ease * 0.44, -0.18 * ease, -0.12 - ease * 0.22],
        leftHipRot: [0, 0, 0.05],
        rightHipRot: [0, 0, -0.05],
        leftElbowRot: -0.45,
        rightElbowRot: -0.54 - ease * 0.34,
        leftKneeRot: 0.05,
        rightKneeRot: 0.05,
      };
    }

    case 'phonkHeadbangV12': {
      // High-energy beat-driven HUSS phonk groove: deep rhythmic bent-knee bounce + aggressive headbang + alternating arm pump!
      const beat = Math.abs(Math.sin(t * 10.5));
      const sway = Math.sin(t * 5.25);
      return {
        torsoPosOffset: [0, -0.08 + beat * 0.18, 0],
        torsoRot: [0.12 + beat * 0.12, sway * 0.16, sway * 0.06],
        neckRot: [0.16 + beat * 0.24, -sway * 0.1, 0],
        leftShoulderRot: [-0.72 - Math.max(0, sway) * 0.62, 0.2, 0.22],
        rightShoulderRot: [-0.72 - Math.max(0, -sway) * 0.62, -0.2, -0.22],
        leftHipRot: [-0.24 * beat, 0, 0.08],
        rightHipRot: [-0.24 * beat, 0, -0.08],
        leftElbowRot: -1.18 - Math.max(0, sway) * 0.35,
        rightElbowRot: -1.18 - Math.max(0, -sway) * 0.35,
        leftKneeRot: 0.22 + beat * 0.38,
        rightKneeRot: 0.22 + beat * 0.38,
      };
    }

    case 'phonkSigmaStanceV12': {
      // Commanding low-angle sigma stance: wide athletic footing, chest proud, subtle bass breathing!
      const pulse = Math.sin(t * 4.5) * 0.025;
      return {
        torsoPosOffset: [0, pulse, 0],
        torsoRot: [-0.07, -0.14, 0],
        neckRot: [0.06, 0.14, 0],
        leftShoulderRot: [-0.14, 0.08, 0.16],
        rightShoulderRot: [-0.14, -0.08, -0.16],
        leftHipRot: [-0.06, 0.08, 0.1],
        rightHipRot: [0.06, -0.08, -0.1],
        leftElbowRot: -0.44,
        rightElbowRot: -0.44,
        leftKneeRot: 0.1,
        rightKneeRot: 0.1,
      };
    }

    case 'studioCrouchKnees': {
      // Viral "Watch Disney" crouch: deep V12 bent knees, forward athletic lean, flat grounded sneakers
      const bob = Math.sin(t * 4.2) * 0.025;
      return {
        torsoPosOffset: [0, -0.78 + bob, 0.06],
        torsoRot: [0.24, 0, 0],
        neckRot: [-0.2, Math.sin(t * 2.0) * 0.05, 0],
        leftShoulderRot: [-0.55, 0.16, 0.18],
        rightShoulderRot: [-0.55, -0.16, -0.18],
        leftHipRot: [-0.96, 0.1, 0.08],
        rightHipRot: [-0.96, -0.1, -0.08],
        leftElbowRot: -0.75,
        rightElbowRot: -0.75,
        leftKneeRot: 1.56,
        rightKneeRot: 1.56,
      };
    }

    case 'studioSitBackFloor': {
      // Viral "Watch in this town" sit-back on floor: leaning back relaxed with extended legs & balancing arms
      const sway = Math.sin(t * 2.8) * 0.02;
      return {
        torsoPosOffset: [0, -0.92 + sway, -0.12],
        torsoRot: [-0.46, 0, 0],
        neckRot: [0.38, Math.sin(t * 1.8) * 0.05, 0],
        leftShoulderRot: [0.56, 0, 0.34],
        rightShoulderRot: [0.56, 0, -0.34],
        leftHipRot: [-1.42, 0.12, 0.1],
        rightHipRot: [-1.42, -0.12, -0.1],
        leftElbowRot: -0.24,
        rightElbowRot: -0.24,
        leftKneeRot: 0.32,
        rightKneeRot: 0.32,
      };
    }

    case 'studioStandUpExplosive': {
      // Pre-drop explosive hero stand-up: chest out, squared shoulders, locked-in sunglasses gaze!
      const pulse = Math.sin(t * 10.0) * 0.02;
      return {
        torsoPosOffset: [0, 0.04 + pulse, 0],
        torsoRot: [-0.07, 0, 0],
        neckRot: [-0.05, 0, 0],
        leftShoulderRot: [-0.14, 0.08, 0.15],
        rightShoulderRot: [-0.14, -0.08, -0.15],
        leftHipRot: [0, 0, 0.06],
        rightHipRot: [0, 0, -0.06],
        leftElbowRot: -0.46,
        rightElbowRot: -0.46,
        leftKneeRot: 0.04,
        rightKneeRot: 0.04,
      };
    }

    case 'manifestKtsPop': {
      // KTS (146.3 BPM -> 2.438 beats/sec): sharp K-pop chest-pop, alternating cross-arm locks & crisp hip bounce!
      const beat = t * (146.3 / 60) * Math.PI;
      const half = beat * 0.5;
      const hit = Math.sin(beat);
      const bounce = Math.pow(Math.abs(Math.cos(beat)), 1.6);
      const side = Math.sin(half);
      const sharpArmL = side >= 0 ? -1.75 - bounce * 0.35 : -0.65 + bounce * 0.25;
      const sharpArmR = side < 0 ? -1.75 - bounce * 0.35 : -0.65 + bounce * 0.25;
      return {
        torsoPosOffset: [side * 0.14, -0.06 + bounce * 0.22, 0],
        torsoRot: [0.06 + bounce * 0.09, side * 0.24, -side * 0.09],
        neckRot: [-0.04 + hit * 0.08, -side * 0.18, side * 0.07],
        leftShoulderRot: [sharpArmL, side >= 0 ? 0.42 : -0.1, 0.32 + bounce * 0.18],
        rightShoulderRot: [sharpArmR, side < 0 ? -0.42 : 0.1, -0.32 - bounce * 0.18],
        leftHipRot: [-0.28 * bounce + hit * 0.22, 0, 0.12],
        rightHipRot: [-0.28 * bounce - hit * 0.22, 0, -0.12],
        leftElbowRot: side >= 0 ? -1.25 : -0.42,
        rightElbowRot: side < 0 ? -1.25 : -0.42,
        leftKneeRot: 0.18 + bounce * 0.42,
        rightKneeRot: 0.18 + bounce * 0.42,
      };
    }

    case 'manifestDahaIyiWave': {
      // Daha İyi (98.4 BPM -> 1.64 beats/sec): fluid body-wave, vocal diva mic pose, hair-flip head tilt & sleek V-pose!
      const beat = t * (98.4 / 60) * Math.PI;
      const wave = Math.sin(beat);
      const waveLag = Math.sin(beat - 0.65);
      const groove = Math.sin(beat * 0.5);
      const lift = Math.abs(Math.cos(beat)) * 0.12;
      return {
        torsoPosOffset: [groove * 0.16, lift, 0],
        torsoRot: [-0.06 + wave * 0.09, groove * 0.22, waveLag * 0.1],
        neckRot: [waveLag * 0.1, -groove * 0.16, Math.sin(beat * 0.5 + 0.4) * 0.14],
        // Right hand holds diva mic / flicks out smoothly; left arm traces graceful idol body-wave
        leftShoulderRot: [-1.15 + waveLag * 0.65, 0.22 + groove * 0.2, 0.45 + Math.abs(wave) * 0.35],
        rightShoulderRot: [-1.52 + wave * 0.22, -0.36, -0.22 - Math.abs(waveLag) * 0.22],
        leftHipRot: [wave * 0.18, 0, 0.1],
        rightHipRot: [-wave * 0.18, 0, -0.1],
        leftElbowRot: -0.75 - Math.max(0, waveLag) * 0.55,
        rightElbowRot: -1.38 + Math.max(0, -wave) * 0.35,
        leftKneeRot: 0.12 + Math.max(0, wave) * 0.26,
        rightKneeRot: 0.12 + Math.max(0, -wave) * 0.26,
      };
    }

    case 'manifestHileliDice': {
      // Hileli (113.2 BPM -> 1.887 beats/sec): Iconic "At zarları, hileli!" 4-bar idol routine:
      // Phase 0..1: Shake dice in both hands -> Phase 1..2: Throw dice forward & snap wrist!
      // Phase 2..3: Sharp camera point-snap + shoulder pop -> Phase 3..4: Idol V-step & cross-wave!
      const beats = t * (113.2 / 60);
      const cycle = ((beats % 4) + 4) % 4;
      const bounce = Math.pow(Math.abs(Math.sin(beats * Math.PI)), 1.5);
      const step = Math.sin(beats * Math.PI * 0.5);

      if (cycle < 1.0) {
        // Bar 1: Shake dice energetically near chest
        const shake = Math.sin(beats * Math.PI * 4.0);
        return {
          torsoPosOffset: [step * 0.08, -0.04 + bounce * 0.14, 0],
          torsoRot: [0.06, -0.14 + shake * 0.06, shake * 0.05],
          neckRot: [-0.04, 0.12, shake * 0.06],
          leftShoulderRot: [-1.18 + shake * 0.28, 0.36, 0.22],
          rightShoulderRot: [-1.24 - shake * 0.28, -0.36, -0.22],
          leftHipRot: [-0.14 * bounce, 0, 0.09],
          rightHipRot: [-0.14 * bounce, 0, -0.09],
          leftElbowRot: -1.35 + shake * 0.24,
          rightElbowRot: -1.35 - shake * 0.24,
          leftKneeRot: 0.2 + bounce * 0.28,
          rightKneeRot: 0.2 + bounce * 0.28,
        };
      }
      if (cycle < 2.0) {
        // Bar 2: "At zarları!" — dramatic forward dice toss + snap follow-through
        const toss = easeOutBack(clamp01((cycle - 1.0) * 1.6));
        return {
          torsoPosOffset: [0.1 * toss, 0.04 + bounce * 0.16, 0.08 * toss],
          torsoRot: [0.12 * toss, 0.28 * toss - 0.1, -0.06],
          neckRot: [-0.08 * toss, -0.2 * toss + 0.08, 0],
          leftShoulderRot: [-0.55 - 0.55 * toss, 0.15, 0.42],
          rightShoulderRot: [-1.62 + 0.35 * toss, -0.12 + 0.25 * toss, -0.18 - 0.28 * toss],
          leftHipRot: [-0.22 * toss, 0, 0.12],
          rightHipRot: [0.18 * toss, 0, -0.12],
          leftElbowRot: -0.95 + 0.45 * toss,
          rightElbowRot: -1.25 + 0.95 * toss,
          leftKneeRot: 0.22 + bounce * 0.24,
          rightKneeRot: 0.14 + bounce * 0.2,
        };
      }
      if (cycle < 3.0) {
        // Bar 3: "Hileli!" — crisp camera point-snap + left hand on hip + shoulder groove
        const snap = easeOutCubic(clamp01((cycle - 2.0) * 2.2));
        const groove = Math.sin(beats * Math.PI * 2.0);
        return {
          torsoPosOffset: [-0.12 * snap, bounce * 0.15, 0],
          torsoRot: [-0.05, -0.24 * snap, 0.08 * snap],
          neckRot: [0.04, 0.22 * snap, -0.08 * snap],
          leftShoulderRot: [-0.32, 0.38, 0.58],
          rightShoulderRot: [-1.52 + groove * 0.12, 0.18, -0.08],
          leftHipRot: [0.14 * step, 0, 0.12],
          rightHipRot: [-0.14 * step, 0, -0.12],
          leftElbowRot: -1.22,
          rightElbowRot: -0.18,
          leftKneeRot: 0.16 + bounce * 0.25,
          rightKneeRot: 0.16 + bounce * 0.25,
        };
      }
      // Bar 4: High-energy idol V-arms & bounce into next bar
      const pop = easeOutBack(clamp01((cycle - 3.0) * 1.8));
      return {
        torsoPosOffset: [step * 0.1, bounce * 0.22, 0],
        torsoRot: [-0.06 * pop, step * 0.18, -step * 0.06],
        neckRot: [-0.06 * pop, -step * 0.12, 0],
        leftShoulderRot: [-2.28 * pop - 0.35 * (1 - pop), 0.12, 0.46],
        rightShoulderRot: [-2.28 * pop - 0.35 * (1 - pop), -0.12, -0.46],
        leftHipRot: [-0.24 * bounce, 0, 0.12],
        rightHipRot: [-0.24 * bounce, 0, -0.12],
        leftElbowRot: -0.32,
        rightElbowRot: -0.32,
        leftKneeRot: 0.14 + bounce * 0.32,
        rightKneeRot: 0.14 + bounce * 0.32,
      };
    }

    case 'manifestTransformPop': {
      // Magical idol transformation burst: airborne sparkle star-jump with arms flung wide & heroic landing!
      const p = clamp01(t * 2.6);
      const jump = Math.sin(p * Math.PI);
      const spin = easeOutCubic(p) * Math.PI * 2;
      return {
        torsoPosOffset: [0, jump * 0.72, 0],
        torsoRot: [-0.1 * jump, spin, 0],
        neckRot: [-0.08 * jump, 0, 0],
        leftShoulderRot: [-2.15 * jump - 0.55 * (1 - jump), 0.15, 0.72 * jump + 0.18],
        rightShoulderRot: [-2.15 * jump - 0.55 * (1 - jump), -0.15, -0.72 * jump - 0.18],
        leftHipRot: [-0.36 * jump, 0, 0.18 * jump],
        rightHipRot: [-0.36 * jump, 0, -0.18 * jump],
        leftElbowRot: -0.25,
        rightElbowRot: -0.25,
        leftKneeRot: 0.45 * jump,
        rightKneeRot: 0.45 * jump,
      };
    }

    case 'manifestIdolFinale': {
      // Full 6-member Manifest + Mascot V-Formation Finale (113.2 BPM Hileli):
      // Smoothly cycles between synchronized dice-toss, crisp side-to-side idol wave, and grand star-V ending pose!
      const beats = t * (113.2 / 60);
      const phase = ((beats % 4) + 4) % 4;
      const bounce = Math.pow(Math.abs(Math.sin(beats * Math.PI)), 1.5);
      const sway = Math.sin(beats * Math.PI * 0.5);

      if (phase < 2.0) {
        // Synchronized crisp chest-pop + dice point-snap
        const hit = Math.sin(beats * Math.PI);
        return {
          torsoPosOffset: [sway * 0.15, bounce * 0.2, 0],
          torsoRot: [-0.04 + bounce * 0.08, sway * 0.2, -sway * 0.08],
          neckRot: [hit * 0.06, -sway * 0.15, sway * 0.06],
          leftShoulderRot: [-1.45 - Math.max(0, sway) * 0.75, 0.28, 0.44],
          rightShoulderRot: [-1.45 - Math.max(0, -sway) * 0.75, -0.28, -0.44],
          leftHipRot: [-0.22 * bounce + hit * 0.16, 0, 0.12],
          rightHipRot: [-0.22 * bounce - hit * 0.16, 0, -0.12],
          leftElbowRot: sway >= 0 ? -0.35 : -1.25,
          rightElbowRot: sway < 0 ? -0.35 : -1.25,
          leftKneeRot: 0.16 + bounce * 0.34,
          rightKneeRot: 0.16 + bounce * 0.34,
        };
      }
      // Grand synchronized Manifest V-Star Idol Pose with wide outward V-arms (100% unobstructed faces!)
      const pop = easeOutBack(clamp01((phase - 2.0) * 1.4));
      return {
        torsoPosOffset: [sway * 0.08, bounce * 0.22, 0],
        torsoRot: [-0.06 * pop, sway * 0.12, 0],
        neckRot: [-0.04, -sway * 0.08, sway * 0.06],
        leftShoulderRot: [-2.58 * pop - 0.55 * (1 - pop), 0, -0.45],
        rightShoulderRot: [-2.58 * pop - 0.55 * (1 - pop), 0, 0.45],
        leftHipRot: [-0.18 * bounce, 0, 0.12],
        rightHipRot: [-0.18 * bounce, 0, -0.12],
        leftElbowRot: -0.12,
        rightElbowRot: -0.12,
        leftKneeRot: 0.12 + bounce * 0.28,
        rightKneeRot: 0.12 + bounce * 0.28,
      };
    }

    case 'footballDiveFlop': {
      // Clean articulated football dive & fake-injury shin-clutch (paired with root-group fall rotation so waist NEVER separates!):
      // Phase 0..0.35s: Arms flung wide in mid-air -> Phase 0.35s+: Clutches bent right knee & rocks dramatically!
      const p = clamp01(t * 2.4);
      if (p < 0.75) {
        const s = easeOutCubic(p / 0.75);
        return {
          torsoPosOffset: [0, 0, 0],
          torsoRot: [-0.08 * s, 0, 0],
          neckRot: [-0.15 * s, Math.sin(t * 8.0) * 0.12, 0],
          leftShoulderRot: [-2.1 * s - 0.2, 0.15, 0.55 * s + 0.15],
          rightShoulderRot: [-2.1 * s - 0.2, -0.15, -0.55 * s - 0.15],
          leftHipRot: [-0.25 * s, 0, 0.08],
          rightHipRot: [-0.45 * s, 0, -0.08],
          leftElbowRot: -0.35,
          rightElbowRot: -0.35,
          leftKneeRot: 0.25 * s,
          rightKneeRot: 0.55 * s,
        };
      }
      // On the ground clutching bent right knee in fake agony!
      const wriggle = Math.sin(t * 11.0);
      return {
        torsoPosOffset: [0, 0, 0],
        torsoRot: [0.12, wriggle * 0.08, 0],
        neckRot: [0.32 + wriggle * 0.08, wriggle * 0.18, 0],
        leftShoulderRot: [-1.18 + wriggle * 0.1, 0.32, 0.16],
        rightShoulderRot: [-1.18 - wriggle * 0.1, -0.32, -0.16],
        leftHipRot: [-0.15, 0, 0.08],
        rightHipRot: [-1.15 + wriggle * 0.12, 0, -0.08],
        leftElbowRot: -0.85,
        rightElbowRot: -0.85,
        leftKneeRot: 0.18,
        rightKneeRot: 1.45,
      };
    }

    case 'lookUpYapiMeme': {
      // Iconic "Yukarı Bakıyor" meme stance: calm upright posture, slowly craning head straight up to the sky!
      const lift = easeInOutCubic(clamp01(t * 0.95));
      const subtleScan = Math.sin(t * 1.9) * 0.08 * lift;
      return {
        torsoPosOffset: [0, Math.sin(t * 2.0) * 0.02, 0],
        torsoRot: [-0.1 * lift, subtleScan * 0.4, 0],
        neckRot: [-0.64 * lift, 0.1 * lift + subtleScan, 0.04 * lift],
        leftShoulderRot: [0.18, 0.12, 0.14],
        rightShoulderRot: [0.18, -0.12, -0.14],
        leftHipRot: [0, 0, 0.05],
        rightHipRot: [0, 0, -0.05],
        leftElbowRot: -0.38,
        rightElbowRot: -0.38,
        leftKneeRot: 0.04,
        rightKneeRot: 0.04,
      };
    }

    case 'deskStampChampion': {
      // Enthusiastic rapid rubber-stamping on desk ("PENALTI! KUPA! 99-0!")
      const slam = Math.pow(Math.abs(Math.sin(t * 8.5)), 0.65);
      return {
        torsoPosOffset: [0, -0.15 + slam * 0.08, 0],
        torsoRot: [0.16 - slam * 0.1, -0.1, 0],
        neckRot: [0.06, 0.08, 0],
        leftShoulderRot: [-0.72, 0.22, 0.16],
        rightShoulderRot: [-1.95 + slam * 1.25, -0.14, -0.12],
        leftHipRot: [-0.15, 0, 0.06],
        rightHipRot: [-0.15, 0, -0.06],
        leftElbowRot: -0.82,
        rightElbowRot: -0.65 - slam * 0.45,
        leftKneeRot: 0.18,
        rightKneeRot: 0.18,
      };
    }

    case 'pushAwayTrophy': {
      // Proud Sigma refusal: sweeping right arm decisively outward to reject fake desk-trophy!
      const sweep = easeOutBack(clamp01(t * 1.6));
      return {
        torsoPosOffset: [0, 0.03, 0],
        torsoRot: [-0.06, -0.18 * sweep, 0],
        neckRot: [0.04, 0.18 * sweep, 0],
        leftShoulderRot: [-0.25, 0.14, 0.18],
        rightShoulderRot: [-1.42, -0.55 + sweep * 0.95, -0.22 + sweep * 0.38],
        leftHipRot: [-0.04, 0, 0.08],
        rightHipRot: [0.04, 0, -0.08],
        leftElbowRot: -0.52,
        rightElbowRot: -0.25,
        leftKneeRot: 0.06,
        rightKneeRot: 0.06,
      };
    }

    case 'braceDoorHold': {
      // Bracing tightly against the shaking front door from inside: forward lean, both palms pressed hard against door, staggered stance!
      const impact = Math.pow(Math.abs(Math.sin(t * 14.0)), 3.0);
      return {
        torsoPosOffset: [0, -0.06, -impact * 0.08],
        torsoRot: [0.34 - impact * 0.07, 0.12, 0],
        neckRot: [-0.24, -0.1, 0],
        leftShoulderRot: [-1.42, 0.2, 0.14],
        rightShoulderRot: [-1.42, -0.2, -0.14],
        leftHipRot: [-0.36, 0, 0.08],
        rightHipRot: [0.44, 0, -0.08],
        leftElbowRot: -0.58 + impact * 0.18,
        rightElbowRot: -0.58 + impact * 0.18,
        leftKneeRot: 0.35,
        rightKneeRot: 0.14,
      };
    }

    case 'pushDoorCrowd': {
      // Excited town girls pushing & pounding on the front door from outside!
      const pound = Math.pow(Math.abs(Math.sin(t * 13.0)), 1.8);
      const lean = Math.sin(t * 6.5) * 0.08;
      return {
        torsoPosOffset: [0, pound * 0.06, pound * 0.09],
        torsoRot: [0.28 + pound * 0.1, lean, 0],
        neckRot: [-0.18, -lean, 0],
        leftShoulderRot: [-1.52 - pound * 0.32, 0.24, 0.16],
        rightShoulderRot: [-1.52 + pound * 0.24, -0.24, -0.16],
        leftHipRot: [-0.26, 0, 0.06],
        rightHipRot: [0.32, 0, -0.06],
        leftElbowRot: -0.45 - pound * 0.35,
        rightElbowRot: -0.45 + pound * 0.2,
        leftKneeRot: 0.22,
        rightKneeRot: 0.12,
      };
    }

    case 'heartFaintSwoon': {
      // Happy swooning bounce offering flowers/gifts
      const hop = Math.abs(Math.sin(t * 8.5)) * 0.18;
      const sway = Math.sin(t * 4.25) * 0.14;
      return {
        torsoPosOffset: [sway * 0.2, hop, 0],
        torsoRot: [-0.05, sway, sway * 0.4],
        neckRot: [0.06, -sway * 0.5, sway * 0.6],
        leftShoulderRot: [-1.35 + hop * 0.6, 0.32, 0.22],
        rightShoulderRot: [-1.45 - hop * 0.5, -0.28, -0.22],
        leftHipRot: [-0.18 * (hop / 0.18), 0, 0.08],
        rightHipRot: [-0.18 * (hop / 0.18), 0, -0.08],
        leftElbowRot: -0.85,
        rightElbowRot: -0.92,
        leftKneeRot: 0.12 + hop * 0.9,
        rightKneeRot: 0.12 + hop * 0.9,
      };
    }

    case 'hussFlexShowoff': {
      // 3-Stage Triple-HUSS Sigma Muscle Flex (cycles cleanly every 0.6s per beat: Double Bicep -> Side Chest -> Giga Lat Spread!)
      const stage = Math.floor((t * 1.66) % 3);
      const pump = Math.abs(Math.sin(t * 10.5)) * 0.06;
      if (stage === 0) {
        // Stage 1: Classic Front Double Bicep!
        return {
          torsoPosOffset: [0, 0.04 + pump, 0],
          torsoRot: [-0.1, 0, 0],
          neckRot: [0.06, 0, 0],
          leftShoulderRot: [-1.52, -0.1, 1.38],
          rightShoulderRot: [-1.52, 0.1, -1.38],
          leftHipRot: [-0.06, 0.08, 0.12],
          rightHipRot: [-0.06, -0.08, -0.12],
          leftElbowRot: -1.85,
          rightElbowRot: -1.85,
          leftKneeRot: 0.12,
          rightKneeRot: 0.12,
        };
      }
      if (stage === 1) {
        // Stage 2: Heroic Side-Chest / Arnold Flex!
        return {
          torsoPosOffset: [0, 0.06 + pump, 0],
          torsoRot: [-0.08, 0.35, -0.06],
          neckRot: [0.04, -0.32, 0],
          leftShoulderRot: [-1.18, 0.62, 0.24],
          rightShoulderRot: [-1.36, -0.45, -0.78],
          leftHipRot: [-0.14, 0.12, 0.1],
          rightHipRot: [0.12, -0.12, -0.1],
          leftElbowRot: -1.48,
          rightElbowRot: -1.65,
          leftKneeRot: 0.18,
          rightKneeRot: 0.08,
        };
      }
      // Stage 3: Maximum Sigma Power Most-Muscular Flex!
      return {
        torsoPosOffset: [0, 0.08 + pump, 0],
        torsoRot: [0.14, 0, 0],
        neckRot: [-0.1, 0, 0],
        leftShoulderRot: [-1.12, 0.45, 0.72],
        rightShoulderRot: [-1.12, -0.45, -0.72],
        leftHipRot: [-0.18, 0.1, 0.14],
        rightHipRot: [-0.18, -0.1, -0.14],
        leftElbowRot: -1.45,
        rightElbowRot: -1.45,
        leftKneeRot: 0.24,
        rightKneeRot: 0.24,
      };
    }

    case 'gothImpressedBlush': {
      // Goth Girl Mira melting from cool indifference into wide-eyed impressed awe!
      const p = easeOutBack(clamp01(t * 1.4));
      const bounce = Math.sin(t * 7.5) * 0.04;
      return {
        torsoPosOffset: [0, bounce + p * 0.06, 0],
        torsoRot: [-0.08 * p, Math.sin(t * 2.5) * 0.08, 0],
        neckRot: [-0.06 * p, 0, 0.08 * p],
        leftShoulderRot: [-1.25 * p - 0.15, 0.32 * p, 0.25],
        rightShoulderRot: [-1.35 * p - 0.15, -0.32 * p, -0.25],
        leftHipRot: [-0.06, 0, 0.06],
        rightHipRot: [0.06, 0, -0.06],
        leftElbowRot: -1.35 * p - 0.2,
        rightElbowRot: -1.35 * p - 0.2,
        leftKneeRot: 0.08,
        rightKneeRot: 0.08,
      };
    }

    case 'gothShyBlush': {
      // Goth Girl Mira bashfully blushing: hands raised shyly near cheeks, slight head tilt & adorable sway!
      const sway = Math.sin(t * 4.5);
      const p = easeOutCubic(clamp01(t * 2.2));
      return {
        torsoPosOffset: [sway * 0.04, Math.abs(sway) * 0.03, 0],
        torsoRot: [0.05 * p, -0.14 + sway * 0.06, sway * 0.04],
        neckRot: [0.12 * p, 0.14, 0.16 * p + sway * 0.05],
        leftShoulderRot: [-1.18 * p - 0.1, 0.42 * p, 0.24],
        rightShoulderRot: [-1.18 * p - 0.1, -0.42 * p, -0.24],
        leftHipRot: [-0.04, 0.08, 0.05],
        rightHipRot: [0.04, -0.08, -0.05],
        leftElbowRot: -1.65 * p - 0.2,
        rightElbowRot: -1.65 * p - 0.2,
        leftKneeRot: 0.08,
        rightKneeRot: 0.08,
      };
    }

    case 'bumpRecoil': {
      // Realistic shoulder/chest bump recoil when two characters collide (zero clipping, snappy recovery!)
      const p = clamp01(t * 2.4);
      const kick = Math.sin(p * Math.PI);
      return {
        torsoPosOffset: [0, kick * 0.14, -kick * 0.24],
        torsoRot: [-0.34 * kick, 0.22 * kick, -0.14 * kick],
        neckRot: [0.24 * kick, -0.15 * kick, 0],
        leftShoulderRot: [-1.15 * kick - 0.15, 0.18 * kick, 0.58 * kick + 0.1],
        rightShoulderRot: [-1.15 * kick - 0.15, -0.18 * kick, -0.58 * kick - 0.1],
        leftHipRot: [-0.28 * kick, 0, 0.1],
        rightHipRot: [0.34 * kick, 0, -0.1],
        leftElbowRot: -0.65 * kick - 0.2,
        rightElbowRot: -0.65 * kick - 0.2,
        leftKneeRot: 0.32 * kick,
        rightKneeRot: 0.18 * kick,
      };
    }

    case 'leftFootFreeKick': {
      // Authentic left-footed curling free kick: windup -> snap strike -> follow-through
      const p = clamp01(t * 2.1);
      if (p < 0.38) {
        const w = p / 0.38;
        return {
          torsoPosOffset: [0, -w * 0.08, 0],
          torsoRot: [0.14 * w, -0.25 * w, -0.18 * w],
          neckRot: [-0.08 * w, 0.22 * w, 0.08 * w],
          leftShoulderRot: [0.55 * w, 0, 0.32 * w],
          rightShoulderRot: [-0.95 * w, 0, -0.72 * w],
          leftHipRot: [0.95 * w, 0, 0.22 * w],
          rightHipRot: [-0.28 * w, 0, -0.06],
          leftElbowRot: -0.45 * w,
          rightElbowRot: -0.35 * w,
          leftKneeRot: 1.15 * w,
          rightKneeRot: 0.25 * w,
        };
      }
      const s = clamp01((p - 0.38) / 0.62);
      const ease = 1 - Math.pow(1 - s, 3);
      return {
        torsoPosOffset: [0, -0.08 + ease * 0.14, ease * 0.12],
        torsoRot: [0.14 - ease * 0.42, -0.25 + ease * 0.72, -0.18 - ease * 0.14],
        neckRot: [-0.08 + ease * 0.18, 0.22 - ease * 0.48, 0.08 + ease * 0.1],
        leftShoulderRot: [0.55 - ease * 1.45, 0, 0.32 + ease * 0.25],
        rightShoulderRot: [-0.95 + ease * 0.4, 0, -0.72 - ease * 0.2],
        leftHipRot: [0.95 - ease * 2.25, -0.25 * ease, 0.22 + ease * 0.18],
        rightHipRot: [-0.28 + ease * 0.32, 0, -0.06],
        leftElbowRot: -0.45 - ease * 0.35,
        rightElbowRot: -0.35 + ease * 0.15,
        leftKneeRot: 1.15 - ease * 0.95,
        rightKneeRot: 0.25 - ease * 0.1,
      };
    }

    case 'sergenHandsPocket': {
      // Relaxed, cocky Sergen coach stance with hands near pockets and slight head nod
      const nod = Math.sin(t * 2.8);
      return {
        torsoPosOffset: [0, Math.abs(nod) * 0.02, 0],
        torsoRot: [-0.05, Math.sin(t * 1.2) * 0.06, 0.04],
        neckRot: [0.06 + nod * 0.05, Math.sin(t * 1.4) * 0.1, -0.03],
        leftShoulderRot: [0.18, 0.22, -0.18],
        rightShoulderRot: [0.18, -0.22, 0.18],
        leftHipRot: [-0.04, 0, 0.05],
        rightHipRot: [0.04, 0, -0.05],
        leftElbowRot: -0.58,
        rightElbowRot: -0.58,
        leftKneeRot: 0.05,
        rightKneeRot: 0.05,
      };
    }

    case 'hamstringPull': {
      // Hilarious hamstring/calf pull: grabs back of left thigh with both hands, hops & winces in pain!
      const hop = Math.abs(Math.sin(t * 7.5));
      const wince = Math.sin(t * 14) * 0.08;
      return {
        torsoPosOffset: [0, -0.28 + hop * 0.16, 0],
        torsoRot: [0.46 + wince * 0.4, -0.28, -0.18 + wince],
        neckRot: [-0.24 + wince, 0.22, 0.16 * Math.sin(t * 9)],
        leftShoulderRot: [0.55, 0.25, -0.22],
        rightShoulderRot: [0.68, -0.45, 0.35],
        leftHipRot: [0.42, 0.12, 0.15],
        rightHipRot: [-0.26, 0, -0.06],
        leftElbowRot: -0.95,
        rightElbowRot: -1.1,
        leftKneeRot: 1.38 + hop * 0.22,
        rightKneeRot: 0.38 - hop * 0.16,
      };
    }

    case 'wallJump': {
      // Football free-kick wall jumping straight up with arms crossed tightly across chest!
      const p = clamp01(t * 2.2);
      const lift = Math.sin(p * Math.PI) * 1.15;
      return {
        torsoPosOffset: [0, lift, 0],
        torsoRot: [-0.08 * lift, 0, 0],
        neckRot: [-0.14 * lift, 0, 0],
        leftShoulderRot: [-0.92, 0.55, -0.45],
        rightShoulderRot: [-0.92, -0.55, 0.45],
        leftHipRot: [-0.18 * lift, 0, 0.04],
        rightHipRot: [-0.18 * lift, 0, -0.04],
        leftElbowRot: -1.15,
        rightElbowRot: -1.15,
        leftKneeRot: 0.25 * lift,
        rightKneeRot: 0.25 * lift,
      };
    }

    case 'floorWrithingDive': {
      // Lying flat on the ground writhing dramatically, clutching knee and waving hand to referee!
      const writhe = Math.sin(t * 11.5);
      const kick = Math.cos(t * 9.5);
      return {
        torsoPosOffset: [0, 0, 0],
        torsoRot: [0.18 + writhe * 0.14, 0, writhe * 0.24],
        neckRot: [0.42, writhe * 0.25, 0],
        leftShoulderRot: [-1.45 + writhe * 0.28, 0.3, -0.35],
        rightShoulderRot: [-2.45 + kick * 0.35, -0.2, 0.45],
        leftHipRot: [-1.25 + kick * 0.22, 0, 0.15],
        rightHipRot: [-0.35 - kick * 0.28, 0, -0.15],
        leftElbowRot: -0.95,
        rightElbowRot: -0.35,
        leftKneeRot: 1.45,
        rightKneeRot: 0.42 + Math.abs(kick) * 0.45,
      };
    }

    case 'podcastChinTouch': {
      // Exact T8coYOM4qVE Merih Demiral opening pose: seated, right hand thoughtfully touching cheek/chin!
      const breath = Math.sin(t * 2.4);
      const talkNod = Math.sin(t * 5.2) * 0.05;
      return {
        torsoPosOffset: [0, -0.62, 0],
        torsoRot: [0.06, -0.18, 0],
        neckRot: [talkNod, -0.24, Math.sin(t * 1.9) * 0.04],
        leftShoulderRot: [-0.45, 0.22, 0.14],
        rightShoulderRot: [-1.32 + breath * 0.04, 0.32, 0.28],
        leftHipRot: [-1.42, 0, 0.08],
        rightHipRot: [-1.42, 0, -0.08],
        leftElbowRot: -0.95,
        rightElbowRot: -1.78,
        leftKneeRot: 1.42,
        rightKneeRot: 1.42,
      };
    }

    case 'podcastDeadpanSit': {
      // Exact T8coYOM4qVE İrfan Can Kahveci seated pose: calm deadpan forward lean toward broadcast mic!
      const breath = Math.sin(t * 2.1);
      return {
        torsoPosOffset: [0, -0.62, 0],
        torsoRot: [0.08, 0.16, 0],
        neckRot: [0.02 + breath * 0.02, 0.14, 0],
        leftShoulderRot: [-0.52, 0.26, 0.12],
        rightShoulderRot: [-0.52, -0.26, -0.12],
        leftHipRot: [-1.42, 0, 0.06],
        rightHipRot: [-1.42, 0, -0.06],
        leftElbowRot: -1.12,
        rightElbowRot: -1.12,
        leftKneeRot: 1.42,
        rightKneeRot: 1.42,
      };
    }

    case 'bicycleKickRovesata': {
      // Full gravity-defying overhead bicycle kick (röveşata) — leap -> inverted scissor strike -> landing!
      const p = clamp01(t * 1.35);
      const airArc = Math.sin(p * Math.PI);
      const strike = easeOutCubic(clamp01((p - 0.18) / 0.38));
      const follow = clamp01((p - 0.56) / 0.44);
      const pitchBack = lerp(0, -2.35, strike) * (1 - follow * 0.35);
      return {
        torsoPosOffset: [0, airArc * 2.25, -airArc * 0.45],
        torsoRot: [pitchBack, lerp(0, 0.22, strike), lerp(0, -0.28, strike)],
        neckRot: [0.45 * airArc, 0, 0],
        leftShoulderRot: [-0.65 * airArc, 0.3, 0.95 * airArc],
        rightShoulderRot: [-0.55 * airArc, -0.3, -0.95 * airArc],
        // Iconic scissor-kick strike: left leg whips high overhead, right leg pumps opposite!
        leftHipRot: [lerp(0.55, -1.75, strike), 0, 0.12],
        rightHipRot: [lerp(-0.85, 0.92, strike), 0, -0.12],
        leftElbowRot: -0.55,
        rightElbowRot: -0.55,
        leftKneeRot: lerp(0.85, 0.12, strike),
        rightKneeRot: lerp(0.35, 1.25, strike),
      };
    }

    case 'irfanCoolWave': {
      // Exact ST7oJUS-pxc signature derby gesture: casual confident stance + right hand raised out at shoulder height waving smoothly!
      const wave = Math.sin(t * 10.5);
      const swagger = Math.sin(t * 2.6) * 0.04;
      return {
        torsoPosOffset: [0, Math.abs(swagger) * 0.25, 0],
        torsoRot: [-0.04, -0.14 + swagger, 0.04],
        neckRot: [-0.05, 0.14, wave * 0.03],
        leftShoulderRot: [0.14, 0.18, 0.28],
        // Right arm raised cleanly to the side at shoulder height (matching ST7oJUS-pxc exact gesture!)
        rightShoulderRot: [-1.18 + wave * 0.12, 0.42 + wave * 0.24, -0.78 - wave * 0.2],
        leftHipRot: [-0.06, 0, 0.08],
        rightHipRot: [0.06, 0, -0.08],
        leftElbowRot: -0.42,
        rightElbowRot: -1.08 + wave * 0.26,
        leftKneeRot: 0.08,
        rightKneeRot: 0.06,
      };
    }

    case 'coffeeSipCelebration': {
      // Iconic İrfan Can Kahveci Turkish Coffee Sip Celebration: calm sip from steaming porcelain cup!
      const sipCycle = clamp01(t * 1.45);
      const lift = easeInOutCubic(Math.min(1, sipCycle * 1.6));
      const tiltSip = Math.sin(clamp01((t - 0.35) * 2.2) * Math.PI);
      return {
        torsoPosOffset: [0, 0, 0],
        torsoRot: [-0.04 - tiltSip * 0.06, -0.12, 0.03],
        neckRot: [-0.08 - tiltSip * 0.14, 0.1, 0],
        leftShoulderRot: [0.22, 0.24, 0.44],
        rightShoulderRot: [lerp(-0.55, -1.28, lift) - tiltSip * 0.12, lerp(0.1, 0.36, lift), lerp(-0.1, 0.18, lift)],
        leftHipRot: [-0.04, 0, 0.06],
        rightHipRot: [0.04, 0, -0.06],
        leftElbowRot: -0.92,
        rightElbowRot: lerp(-0.75, -1.48, lift),
        leftKneeRot: 0.06,
        rightKneeRot: 0.06,
      };
    }

    case 'armInArmLeft': {
      // Viewer-left buddy (#9 Kerem): inner rightShoulder (+X) wraps cleanly behind İrfan's shoulder (true kol kola!), outer leftShoulder (-X) celebrates!
      const sway = Math.sin(t * 4.2);
      const pump = Math.sin(t * 7.5);
      return {
        torsoPosOffset: [0, Math.abs(sway) * 0.08, 0],
        torsoRot: [0, 0.08, sway * 0.04],
        neckRot: [-0.04, -0.05, sway * 0.03],
        // Outer arm (viewer-left, -X): happy celebration pump
        leftShoulderRot: [-1.15 + pump * 0.14, 0.2, 0.58],
        leftElbowRot: -1.05 + pump * 0.16,
        // Inner arm (viewer-right, +X): wraps cleanly behind partner's shoulder!
        rightShoulderRot: [0.46, 0.35, -1.52],
        rightElbowRot: -0.22,
        leftHipRot: [0, 0, 0.05],
        rightHipRot: [0, 0, -0.05],
      };
    }

    case 'armInArmRight': {
      // Viewer-right buddy (#17 İrfan Can): inner leftShoulder (-X) wraps cleanly behind Kerem's shoulder (true kol kola!), outer rightShoulder (+X) gives cool wave!
      const sway = Math.sin(t * 4.2);
      const wave = Math.sin(t * 8.5);
      return {
        torsoPosOffset: [0, Math.abs(sway) * 0.08, 0],
        torsoRot: [0, -0.08, sway * 0.04],
        neckRot: [-0.04, 0.05, sway * 0.03],
        // Inner arm (viewer-left, -X): wraps cleanly behind partner's shoulder!
        leftShoulderRot: [0.46, -0.35, 1.52],
        leftElbowRot: -0.22,
        // Outer arm (viewer-right, +X): casual cool wave!
        rightShoulderRot: [-1.22 + wave * 0.14, -0.22, -0.62 - wave * 0.12],
        rightElbowRot: -1.05 + wave * 0.2,
        leftHipRot: [0, 0, 0.05],
        rightHipRot: [0, 0, -0.05],
      };
    }

    case 'siuuuLand': {
      // Iconic CR7 "SIIIUUU!!" Wide-Arm Power Landing: feet planted wide, chest forward, BOTH arms slammed wide out & down!
      const vibe = Math.sin(t * 14) * 0.03;
      return {
        torsoPosOffset: [0, -0.06, 0],
        torsoRot: [0.14, 0, 0],
        neckRot: [-0.12, 0, 0],
        leftShoulderRot: [0.34, 0, -0.88 + vibe],
        rightShoulderRot: [0.34, 0, 0.88 - vibe],
        leftHipRot: [-0.08, 0, -0.24],
        rightHipRot: [-0.08, 0, 0.24],
        leftElbowRot: -0.06,
        rightElbowRot: -0.06,
        leftKneeRot: 0.14,
        rightKneeRot: 0.14,
      };
    }

    case 'boxingCombo': {
      // Engine V16.6 Grounded 1-2 Boxing Jab & Power Cross — feet firmly planted on ground (ZERO floating!)
      const w = t * 8.2;
      const jab = Math.max(0, Math.sin(w));
      const cross = Math.max(0, -Math.sin(w));
      const twist = (jab - cross) * 0.34;
      return {
        torsoPosOffset: [0, -0.08 + Math.abs(Math.sin(w)) * 0.03, (jab + cross) * 0.06],
        torsoRot: [0.16, twist, (cross - jab) * 0.06],
        neckRot: [-0.12, -twist * 0.72, 0],
        leftShoulderRot: [-0.95 - jab * 0.72, 0.16 - jab * 0.12, 0.22 - jab * 0.14],
        rightShoulderRot: [-0.95 - cross * 0.78, -0.16 + cross * 0.12, -0.22 + cross * 0.14],
        leftElbowRot: -1.48 + jab * 1.32,
        rightElbowRot: -1.48 + cross * 1.36,
        leftHipRot: [-0.24 + cross * 0.08, 0, 0.09],
        rightHipRot: [0.22 - jab * 0.08, 0, -0.09],
        leftKneeRot: 0.26,
        rightKneeRot: 0.28,
      };
    }

    case 'trophySwingFight': {
      // Engine V16.6 Grounded Continuous Trophy / Flag Swing Brawl — feet planted wide, rhythmic full swing!
      const w = t * 7.4;
      const swing = Math.sin(w); // -1 windup overhead -> +1 forward strike
      const rShoulderX = -1.75 + swing * 0.92; // -2.67 overhead cock -> -0.83 forward smash!
      const twist = -0.32 + swing * 0.62;
      return {
        torsoPosOffset: [0, -0.06, Math.max(0, swing) * 0.08],
        torsoRot: [0.12 + Math.max(0, swing) * 0.14, twist, -swing * 0.06],
        neckRot: [-0.1, -twist * 0.65, 0],
        leftShoulderRot: [-1.02, 0.28, 0.28],
        rightShoulderRot: [rShoulderX, -0.18 + swing * 0.26, -0.18 - Math.max(0, -swing) * 0.16],
        leftElbowRot: -1.15,
        rightElbowRot: -0.78 + Math.max(0, swing) * 0.56,
        leftHipRot: [-0.22, 0, 0.11],
        rightHipRot: [0.22, 0, -0.11],
        leftKneeRot: 0.24,
        rightKneeRot: 0.26,
      };
    }

    case 'shovePushFight': {
      // Engine V16.6 Grounded Aggressive Two-Handed Shove / Football Pitch Confrontation — feet locked on floor!
      const shove = 0.5 - 0.5 * Math.cos(t * 7.2);
      return {
        torsoPosOffset: [0, -0.07, shove * 0.12],
        torsoRot: [0.12 + shove * 0.18, Math.sin(t * 3.6) * 0.12, 0],
        neckRot: [-0.12, -Math.sin(t * 3.6) * 0.08, 0],
        leftShoulderRot: [-0.82 - shove * 0.78, 0.18, 0.16],
        rightShoulderRot: [-0.82 - shove * 0.78, -0.18, -0.16],
        leftElbowRot: -1.35 + shove * 1.18,
        rightElbowRot: -1.35 + shove * 1.18,
        leftHipRot: [-0.28 - shove * 0.1, 0, 0.1],
        rightHipRot: [0.26 + shove * 0.1, 0, -0.1],
        leftKneeRot: 0.28,
        rightKneeRot: 0.24,
      };
    }

    case 'hitStaggerGrounded': {
      // Engine V16.6 Grounded Punch-Impact Recoil & Guard — leans back from hit while feet stay firmly planted!
      const flinch = Math.abs(Math.sin(t * 8.0));
      return {
        torsoPosOffset: [0, -0.05, -0.08 - flinch * 0.08],
        torsoRot: [-0.22 - flinch * 0.14, Math.sin(t * 9.0) * 0.14, Math.sin(t * 8.0) * 0.08],
        neckRot: [0.18 + flinch * 0.12, 0, 0],
        leftShoulderRot: [-1.18, 0.34, 0.24],
        rightShoulderRot: [-1.18, -0.34, -0.24],
        leftElbowRot: -1.55,
        rightElbowRot: -1.55,
        leftHipRot: [0.16, 0, 0.09],
        rightHipRot: [-0.12, 0, -0.09],
        leftKneeRot: 0.22,
        rightKneeRot: 0.22,
      };
    }

    case 'rapidPunchLeft': {
      // Engine V17 Explosive Grounded Left Jab/Hook Snap (1:1 synced to HUSS #1 & HUSS #3!)
      return {
        torsoPosOffset: [0, -0.08, 0.14],
        torsoRot: [0.18, -0.44, -0.06],
        neckRot: [-0.14, 0.36, 0],
        leftShoulderRot: [-1.62, 0.24, 0.08],
        rightShoulderRot: [-0.82, -0.28, -0.22],
        leftElbowRot: -0.08,
        rightElbowRot: -1.55,
        leftHipRot: [-0.28, 0, 0.1],
        rightHipRot: [0.28, 0, -0.1],
        leftKneeRot: 0.28,
        rightKneeRot: 0.28,
      };
    }

    case 'rapidPunchRight': {
      // Engine V17 Explosive Grounded Right Power Cross Snap (1:1 synced to HUSS #2!)
      return {
        torsoPosOffset: [0, -0.08, 0.16],
        torsoRot: [0.2, 0.46, 0.06],
        neckRot: [-0.14, -0.38, 0],
        leftShoulderRot: [-0.82, 0.28, 0.22],
        rightShoulderRot: [-1.68, -0.24, -0.08],
        leftElbowRot: -1.55,
        rightElbowRot: -0.06,
        leftHipRot: [0.26, 0, 0.1],
        rightHipRot: [-0.28, 0, -0.1],
        leftKneeRot: 0.28,
        rightKneeRot: 0.28,
      };
    }

    case 'heavyBackhandSlap': {
      // Engine V17 Devastating Wide-Arc Heavy Open-Hand Slap (Mike Tyson 1-Hit KO!)
      return {
        torsoPosOffset: [0, -0.06, 0.18],
        torsoRot: [0.14, -0.62, 0.1],
        neckRot: [-0.1, 0.48, 0],
        leftShoulderRot: [-0.55, 0.25, 0.32],
        rightShoulderRot: [-1.52, 0.72, -0.48],
        leftElbowRot: -0.95,
        rightElbowRot: -0.12,
        leftHipRot: [-0.24, 0, 0.12],
        rightHipRot: [0.26, 0, -0.12],
        leftKneeRot: 0.24,
        rightKneeRot: 0.26,
      };
    }

    case 'bridalCarryWalk': {
      // Engine V17 Grounded Walk Holding Someone Cleanly In Both Arms (Mike Tyson Carrying Girlfriend!)
      const w = t * 6.0;
      const swing = Math.sin(w);
      const pass = Math.cos(w);
      return {
        torsoPosOffset: [0, Math.abs(pass) * 0.08, 0],
        torsoRot: [-0.06, swing * 0.05, swing * 0.02],
        neckRot: [0.04, -swing * 0.04, 0],
        leftShoulderRot: [-1.22, 0.14, 0.14],
        rightShoulderRot: [-1.22, -0.14, -0.14],
        leftElbowRot: -0.82,
        rightElbowRot: -0.82,
        leftHipRot: [swing * 0.56, 0, 0.06],
        rightHipRot: [-swing * 0.56, 0, -0.06],
        leftKneeRot: Math.max(0.06, (0.5 - 0.5 * pass) * 0.58),
        rightKneeRot: Math.max(0.06, (0.5 + 0.5 * pass) * 0.58),
      };
    }

    case 'mcgregorStrut': {
      // Engine V17 Iconic Conor McGregor "Billionaire Strut" — Cocky Lean-Back + Huge Loose Arm Swings!
      const w = t * 6.8;
      const swing = Math.sin(w);
      const pass = Math.cos(w);
      return {
        torsoPosOffset: [swing * 0.12, Math.abs(pass) * 0.14, 0],
        torsoRot: [-0.14, swing * 0.28, -swing * 0.16],
        neckRot: [0.1, -swing * 0.18, swing * 0.12],
        leftShoulderRot: [-swing * 0.95 - 0.15, 0.15, 0.52 + Math.abs(swing) * 0.34],
        rightShoulderRot: [swing * 0.95 - 0.15, -0.15, -0.52 - Math.abs(swing) * 0.34],
        leftElbowRot: -0.22,
        rightElbowRot: -0.22,
        leftHipRot: [swing * 0.72, 0, 0.12],
        rightHipRot: [-swing * 0.72, 0, -0.12],
        leftKneeRot: Math.max(0.06, (0.5 - 0.5 * pass) * 0.72),
        rightKneeRot: Math.max(0.06, (0.5 + 0.5 * pass) * 0.72),
      };
    }

    case 'cradledCarried': {
      // Engine V17 Carried Bridal-Style Posture (Girlfriend Scooped Up In Mike Tyson's Arms!)
      const bob = Math.sin(t * 6.0) * 0.05;
      return {
        torsoPosOffset: [0, 0, 0],
        torsoRot: [-0.08, 0, 0],
        neckRot: [0.06, 0.35 + bob, 0],
        leftShoulderRot: [-1.15, 0.38, 0.24],
        rightShoulderRot: [-1.15, -0.38, -0.24],
        leftElbowRot: -1.15,
        rightElbowRot: -1.15,
        leftHipRot: [-0.72, 0, 0.08],
        rightHipRot: [-0.72, 0, -0.08],
        leftKneeRot: 0.75,
        rightKneeRot: 0.75,
      };
    }

    case 'lowAssSlap': {
      // Engine V17.2 Low Hip-Level Backside Slap (Arm swings LOW across y ≈ 1.65 hip/ass height — NOT head height!)
      return {
        torsoPosOffset: [0, -0.14, 0.1],
        torsoRot: [0.24, -0.42, 0.06],
        neckRot: [-0.14, 0.32, 0],
        leftShoulderRot: [-0.25, 0.12, 0.22],
        rightShoulderRot: [-0.56, 0.68, -0.34],
        leftElbowRot: -0.45,
        rightElbowRot: -0.22,
        leftHipRot: [-0.22, 0, 0.09],
        rightHipRot: [0.22, 0, -0.09],
        leftKneeRot: 0.28,
        rightKneeRot: 0.28,
      };
    }

    case 'heavyPunchWindup': {
      // Engine V17.2 Menacing Cocked-Back Right Fist Windup Right Before 1-Hit KO Slap/Punch!
      return {
        torsoPosOffset: [0, -0.08, -0.1],
        torsoRot: [0.08, 0.56, -0.06],
        neckRot: [-0.06, -0.48, 0],
        leftShoulderRot: [-1.05, 0.22, 0.25],
        rightShoulderRot: [-0.95, -0.82, -0.68],
        leftElbowRot: -1.25,
        rightElbowRot: -0.65,
        leftHipRot: [-0.22, 0, 0.1],
        rightHipRot: [0.24, 0, -0.1],
        leftKneeRot: 0.24,
        rightKneeRot: 0.26,
      };
    }

    case 'griddyDance': {
      // Engine V20 Viral Griddy Dance: alternating heel-tap bounce + rhythmic eye-goggles & arm swings!
      const w = t * 8.4;
      const step = Math.sin(w);
      const bounce = Math.abs(Math.cos(w));
      return {
        torsoPosOffset: [step * 0.14, bounce * 0.22 - 0.06, 0],
        torsoRot: [0.16, step * 0.22, -step * 0.1],
        neckRot: [-0.12, -step * 0.16, step * 0.08],
        leftShoulderRot: [-1.18 + Math.max(0, step) * 0.45, 0.28, 0.42 + bounce * 0.24],
        rightShoulderRot: [-1.18 + Math.max(0, -step) * 0.45, -0.28, -0.42 - bounce * 0.24],
        leftElbowRot: -1.15,
        rightElbowRot: -1.15,
        leftHipRot: [-Math.max(0, step) * 0.58, 0, 0.08],
        rightHipRot: [-Math.max(0, -step) * 0.58, 0, -0.08],
        leftKneeRot: 0.2 + Math.max(0, step) * 0.48,
        rightKneeRot: 0.2 + Math.max(0, -step) * 0.48,
      };
    }

    case 'flossDance': {
      // Engine V20 Classic Floss Dance: opposite hip sway + rapid front/back straight-arm whips!
      const w = t * 9.2;
      const hip = Math.sin(w);
      const frontBack = Math.cos(w * 2);
      return {
        torsoPosOffset: [hip * 0.26, Math.abs(Math.sin(w * 2)) * 0.08, 0],
        torsoRot: [0.06, -hip * 0.2, hip * 0.16],
        neckRot: [-0.04, hip * 0.18, -hip * 0.12],
        leftShoulderRot: [frontBack * 0.48, 0, -hip * 0.72 + 0.16],
        rightShoulderRot: [frontBack * 0.48, 0, -hip * 0.72 - 0.16],
        leftElbowRot: -0.14,
        rightElbowRot: -0.14,
        leftHipRot: [0, 0, -hip * 0.24 + 0.08],
        rightHipRot: [0, 0, -hip * 0.24 - 0.08],
        leftKneeRot: 0.16,
        rightKneeRot: 0.16,
      };
    }

    case 'hitTheWoah': {
      // Engine V20 Hit The Woah: crisp rhythmic circular wind-up into sharp freeze-lock snap!
      const cycle = (t * 1.8) % 1;
      const locked = cycle > 0.48;
      const wind = locked ? 1 : Math.sin((cycle / 0.48) * Math.PI * 0.5);
      const snap = locked ? Math.exp(-(cycle - 0.48) * 14) * 0.18 : 0;
      return {
        torsoPosOffset: [locked ? 0.12 : -0.08 * wind, locked ? -0.16 + snap : 0.06, 0],
        torsoRot: [locked ? 0.18 : -0.06, locked ? -0.34 : 0.28 * wind, locked ? -0.12 : 0.08],
        neckRot: [locked ? -0.1 : 0.05, locked ? 0.28 : -0.18, locked ? 0.08 : 0],
        leftShoulderRot: [locked ? -1.35 : -0.85 - wind * 0.4, 0.35, locked ? 0.55 : 0.25],
        rightShoulderRot: [locked ? -1.48 : -0.95 + wind * 0.3, -0.45, locked ? -0.62 : -0.25],
        leftElbowRot: locked ? -1.35 : -0.75,
        rightElbowRot: locked ? -1.45 : -0.75,
        leftHipRot: [-0.28, 0, 0.12],
        rightHipRot: [-0.28, 0, -0.12],
        leftKneeRot: locked ? 0.48 : 0.18,
        rightKneeRot: locked ? 0.48 : 0.18,
      };
    }

    case 'orangeJustice': {
      // Engine V20 Orange Justice: deep rhythmic knee bounce + huge alternating double-arm swings!
      const w = t * 7.8;
      const swing = Math.sin(w);
      const dip = Math.abs(Math.sin(w));
      return {
        torsoPosOffset: [swing * 0.18, -dip * 0.26 + 0.08, 0],
        torsoRot: [0.14 + dip * 0.12, swing * 0.26, -swing * 0.18],
        neckRot: [-0.1, -swing * 0.16, swing * 0.12],
        leftShoulderRot: [-0.95 + swing * 0.85, 0.2, 0.65 + dip * 0.45],
        rightShoulderRot: [-0.95 - swing * 0.85, -0.2, -0.65 - dip * 0.45],
        leftElbowRot: -0.65 - dip * 0.5,
        rightElbowRot: -0.65 - dip * 0.5,
        leftHipRot: [-dip * 0.45, 0, 0.16],
        rightHipRot: [-dip * 0.45, 0, -0.16],
        leftKneeRot: 0.2 + dip * 0.62,
        rightKneeRot: 0.2 + dip * 0.62,
      };
    }

    case 'dramaticGasp': {
      // Engine V20 Home-Alone Style Dramatic Gasp: both hands fly up to cheeks + sharp torso recoil!
      const tremble = Math.sin(t * 28) * 0.025;
      return {
        torsoPosOffset: [0, 0.06, -0.14],
        torsoRot: [-0.18, tremble, tremble],
        neckRot: [0.1, -tremble, 0],
        leftShoulderRot: [-1.85, 0.42, 0.48],
        rightShoulderRot: [-1.85, -0.42, -0.48],
        leftElbowRot: -1.65,
        rightElbowRot: -1.65,
        leftHipRot: [0.1, 0, 0.1],
        rightHipRot: [0.1, 0, -0.1],
        leftKneeRot: 0.14,
        rightKneeRot: 0.14,
      };
    }

    case 'chefKiss': {
      // Engine V20 Iconic Chef's Kiss: right hand touches lips then flares gracefully outward!
      const p = (t * 1.2) % 1;
      const kissOut = p > 0.45 ? Math.min(1, (p - 0.45) / 0.25) : 0;
      return {
        torsoPosOffset: [0, Math.sin(t * 2.5) * 0.03, 0],
        torsoRot: [-0.06 * kissOut, -0.12 + kissOut * 0.18, 0.05 * kissOut],
        neckRot: [0.06 - kissOut * 0.14, 0.12, -0.12 + kissOut * 0.18],
        leftShoulderRot: [-0.25, 0.15, 0.28],
        rightShoulderRot: [-1.72 + kissOut * 0.42, -0.35 - kissOut * 0.35, -0.25 - kissOut * 0.65],
        leftElbowRot: -0.75,
        rightElbowRot: -1.68 + kissOut * 1.15,
        leftHipRot: [0, 0, 0.05],
        rightHipRot: [0, 0, -0.05],
        leftKneeRot: 0.06,
        rightKneeRot: 0.06,
      };
    }

    case 'villainLaugh': {
      // Engine V20 Cinematic Villain Laugh: head thrown back, shoulders heaving, arms spread menacingly!
      const heave = Math.sin(t * 14);
      return {
        torsoPosOffset: [0, heave * 0.08, 0],
        torsoRot: [-0.28 + heave * 0.08, Math.sin(t * 2.4) * 0.12, 0],
        neckRot: [-0.36 + heave * 0.1, 0, Math.sin(t * 7) * 0.06],
        leftShoulderRot: [-0.75 + heave * 0.12, 0.2, 0.95 + heave * 0.14],
        rightShoulderRot: [-0.75 + heave * 0.12, -0.2, -0.95 - heave * 0.14],
        leftElbowRot: -0.68,
        rightElbowRot: -0.68,
        leftHipRot: [0.12, 0, 0.12],
        rightHipRot: [0.12, 0, -0.12],
        leftKneeRot: 0.12,
        rightKneeRot: 0.12,
      };
    }

    case 'micCheckGroove': {
      // Engine V20 Cool Confident Beat-Nod + Hip Sway Groove
      const beat = Math.sin(t * 6.8);
      const sub = Math.sin(t * 3.4);
      return {
        torsoPosOffset: [sub * 0.1, Math.abs(beat) * 0.1, 0],
        torsoRot: [0.06, sub * 0.16, -sub * 0.08],
        neckRot: [beat * 0.16, -sub * 0.12, sub * 0.06],
        leftShoulderRot: [-0.55 + beat * 0.24, 0.18, 0.34],
        rightShoulderRot: [-1.05 - beat * 0.18, -0.24, -0.28],
        leftElbowRot: -0.78,
        rightElbowRot: -1.18,
        leftHipRot: [-Math.max(0, beat) * 0.16, 0, 0.08],
        rightHipRot: [-Math.max(0, -beat) * 0.16, 0, -0.08],
        leftKneeRot: 0.16 + Math.abs(beat) * 0.14,
        rightKneeRot: 0.16 + Math.abs(beat) * 0.14,
      };
    }

    case 'crawlPanic': {
      // Engine V23 Frantic Hands-and-Knees Scramble (grounded low, zero foot-poke!)
      const c = Math.sin(t * 11);
      return {
        torsoPosOffset: [0, -1.18 + Math.abs(c) * 0.08, 0.25],
        torsoRot: [1.18, c * 0.14, c * 0.08],
        neckRot: [-0.95, c * 0.16, 0],
        leftShoulderRot: [-1.45 + c * 0.45, 0.12, 0.18],
        rightShoulderRot: [-1.45 - c * 0.45, -0.12, -0.18],
        leftElbowRot: -0.35,
        rightElbowRot: -0.35,
        leftHipRot: [-1.15 - c * 0.35, 0, 0.1],
        rightHipRot: [-1.15 + c * 0.35, 0, -0.1],
        leftKneeRot: 1.55,
        rightKneeRot: 1.55,
      };
    }

    case 'giantPeerOver': {
      // Engine V23 Hunched Giant Peering Closely Down Over a Tabletop Miniature Town (@goopie_yt 10M!)
      const sway = Math.sin(t * 2.2);
      return {
        torsoPosOffset: [0, -0.18, 0.38],
        torsoRot: [0.58, sway * 0.08, sway * 0.04],
        neckRot: [0.34, -sway * 0.1, 0],
        leftShoulderRot: [-0.62, 0.2, 0.42],
        rightShoulderRot: [-0.88, -0.25, -0.32],
        leftElbowRot: -0.55,
        rightElbowRot: -0.92,
        leftHipRot: [-0.28, 0, 0.12],
        rightHipRot: [-0.28, 0, -0.12],
        leftKneeRot: 0.35,
        rightKneeRot: 0.35,
      };
    }

    case 'stairSprint': {
      // Engine V23 High-Energy Forward-Leaning Staircase Sprint
      const s = Math.sin(t * 15);
      return {
        torsoPosOffset: [0, Math.abs(s) * 0.22, 0],
        torsoRot: [0.34, s * 0.16, s * 0.06],
        neckRot: [-0.18, -s * 0.08, 0],
        leftShoulderRot: [s * 1.15 - 0.25, 0, 0.22],
        rightShoulderRot: [-s * 1.15 - 0.25, 0, -0.22],
        leftElbowRot: -1.35,
        rightElbowRot: -1.35,
        leftHipRot: [-s * 1.05, 0, 0.05],
        rightHipRot: [s * 1.05, 0, -0.05],
        leftKneeRot: Math.max(0.15, s * 1.15),
        rightKneeRot: Math.max(0.15, -s * 1.15),
      };
    }

    case 'boomMicInterrupt': {
      // Engine V23 Exasperated 4th-Wall "STOP / CUT!" Pose (hands raised in "I'm done!" gesture)
      const pulse = Math.sin(t * 5.2);
      return {
        torsoPosOffset: [0, pulse * 0.04, 0],
        torsoRot: [-0.08, 0.14, -0.05],
        neckRot: [-0.12, -0.12, 0.08],
        leftShoulderRot: [-1.25 + pulse * 0.1, 0.28, 0.62],
        rightShoulderRot: [-1.32 - pulse * 0.1, -0.28, -0.62],
        leftElbowRot: -0.82,
        rightElbowRot: -0.88,
        leftHipRot: [0.05, 0, 0.08],
        rightHipRot: [-0.05, 0, -0.08],
        leftKneeRot: 0.08,
        rightKneeRot: 0.08,
      };
    }

    case 'dramaticFreeze': {
      // Engine V23 Sudden Comedic Shock Freeze-Frame (arms locked wide, slight recoil tilt)
      return {
        torsoPosOffset: [0, 0.08, -0.16],
        torsoRot: [-0.18, 0.08, -0.06],
        neckRot: [0.06, -0.08, 0.08],
        leftShoulderRot: [-1.45, 0.22, 0.72],
        rightShoulderRot: [-1.45, -0.22, -0.72],
        leftElbowRot: -0.95,
        rightElbowRot: -0.95,
        leftHipRot: [-0.12, 0, 0.12],
        rightHipRot: [0.08, 0, -0.12],
        leftKneeRot: 0.16,
        rightKneeRot: 0.12,
      };
    }

    case 'whisperSecret': {
      // Engine V23 Conspiracy Lean-In Whisper (one hand cupped by mouth, body angled slyly)
      const w = Math.sin(t * 4.5);
      return {
        torsoPosOffset: [0, -0.05, 0.14],
        torsoRot: [0.22, -0.28, 0.08],
        neckRot: [-0.08, 0.26 + w * 0.05, -0.06],
        leftShoulderRot: [-0.35, 0.15, 0.25],
        rightShoulderRot: [-1.62, -0.45, -0.22],
        leftElbowRot: -0.65,
        rightElbowRot: -1.68,
        leftHipRot: [-0.1, 0, 0.08],
        rightHipRot: [-0.1, 0, -0.08],
        leftKneeRot: 0.18,
        rightKneeRot: 0.18,
      };
    }

    case 'kneelDespair': {
      // Engine V23 Grounded Clean Kneeling Despair (both feet tucked cleanly behind at y=0 — ZERO foot-poke toward camera!)
      const sob = Math.sin(t * 8.5);
      return {
        torsoPosOffset: [0, -0.92 + Math.abs(sob) * 0.04, 0],
        torsoRot: [0.22 + sob * 0.04, 0, sob * 0.03],
        neckRot: [-0.14 + sob * 0.05, 0, 0],
        leftShoulderRot: [-1.35 + sob * 0.08, 0.35, 0.25],
        rightShoulderRot: [-1.35 - sob * 0.08, -0.35, -0.25],
        leftElbowRot: -1.45,
        rightElbowRot: -1.45,
        leftHipRot: [0.15, 0, 0.12],
        rightHipRot: [0.15, 0, -0.12],
        leftKneeRot: 1.52,
        rightKneeRot: 1.52,
      };
    }

    case 'footballPlaceBall': {
      // Clean upright-athletic slight bend behind the ball — ZERO folding over or clipping!
      const steady = Math.sin(t * 3.0) * 0.02;
      return {
        torsoPosOffset: [0, -0.18 + steady, 0.14],
        torsoRot: [0.32, 0, 0],
        neckRot: [0.18, 0, 0],
        leftShoulderRot: [-0.95, 0.12, 0.16],
        rightShoulderRot: [-0.95, -0.12, -0.16],
        leftElbowRot: -0.22,
        rightElbowRot: -0.22,
        leftHipRot: [-0.14, 0, -0.08],
        rightHipRot: [-0.14, 0, 0.08],
        leftKneeRot: 0.24,
        rightKneeRot: 0.24,
      };
    }

    case 'footballPenaltyStance': {
      // Iconic CR7/Striker wide-legged deep-breath penalty stance: clean upright posture, chest rises visibly on inhale!
      const inhale = Math.sin(t * 2.8) * 0.5 + 0.5;
      return {
        torsoPosOffset: [0, 0.02 + inhale * 0.05, 0],
        torsoRot: [-0.04 - inhale * 0.04, 0, 0],
        neckRot: [0.04, 0, 0],
        leftShoulderRot: [0.12, 0, 0.34 + inhale * 0.05],
        rightShoulderRot: [0.12, 0, -0.34 - inhale * 0.05],
        leftElbowRot: -0.3,
        rightElbowRot: -0.3,
        leftHipRot: [0, 0, -0.14],
        rightHipRot: [0, 0, 0.14],
        leftKneeRot: 0.05,
        rightKneeRot: 0.05,
      };
    }

    case 'footballKickWindup': {
      // Athletic penalty strike wind-up: planted left leg, right leg cocked far back cleanly!
      return {
        torsoPosOffset: [0, -0.04, -0.04],
        torsoRot: [-0.1, -0.22, 0.08],
        neckRot: [0.1, 0.18, -0.05],
        leftShoulderRot: [-0.45, 0.18, 0.82],
        rightShoulderRot: [0.36, -0.12, -0.32],
        leftElbowRot: -0.28,
        rightElbowRot: -0.45,
        leftHipRot: [-0.08, 0, -0.06],
        rightHipRot: [0.88, 0, 0.06],
        leftKneeRot: 0.15,
        rightKneeRot: 0.78,
      };
    }

    case 'footballStrikeFollow': {
      // Explosive power-shot follow-through: right leg whipped cleanly forward, torso upright & athletic!
      return {
        torsoPosOffset: [0, 0.04, 0.08],
        torsoRot: [-0.14, 0.32, -0.1],
        neckRot: [0.1, -0.28, 0.08],
        leftShoulderRot: [0.45, 0.15, 0.52],
        rightShoulderRot: [-0.82, -0.2, -0.45],
        leftElbowRot: -0.35,
        rightElbowRot: -0.42,
        leftHipRot: [0.12, 0, -0.06],
        rightHipRot: [-0.95, 0.1, 0.06],
        leftKneeRot: 0.1,
        rightKneeRot: 0.14,
      };
    }

    case 'gkReadyCrouch': {
      // Clean athletic upright goalkeeper stance — ZERO folded-in-half squatting!
      const sway = Math.sin(t * 4.6);
      return {
        torsoPosOffset: [sway * 0.08, -0.06, 0.04],
        torsoRot: [0.08, sway * 0.05, sway * 0.03],
        neckRot: [-0.06, -sway * 0.05, 0],
        leftShoulderRot: [-0.72, 0.18, 0.42],
        rightShoulderRot: [-0.72, -0.18, -0.42],
        leftElbowRot: -0.68,
        rightElbowRot: -0.68,
        leftHipRot: [-0.08, 0, -0.14],
        rightHipRot: [-0.08, 0, 0.14],
        leftKneeRot: 0.16,
        rightKneeRot: 0.16,
      };
    }

    case 'gkDiveReach': {
      // Full-body aligned goalkeeper dive extension (whole actor rotates horizontally via root rotation.z — ZERO broken waist!)
      return {
        torsoPosOffset: [0, 0, 0],
        torsoRot: [0, 0, 0],
        neckRot: [-0.18, 0, 0],
        leftShoulderRot: [-2.92, 0.08, 0.12],
        rightShoulderRot: [-2.96, -0.08, -0.12],
        leftElbowRot: -0.06,
        rightElbowRot: -0.06,
        leftHipRot: [0.14, 0, -0.08],
        rightHipRot: [-0.06, 0, 0.08],
        leftKneeRot: 0.12,
        rightKneeRot: 0.18,
      };
    }

    case 'footballKneeSlide': {
      // Clean proud knee-slide celebration: upright leaning chest, arms wide open, knees bent cleanly behind!
      const vibe = Math.sin(t * 9) * 0.03;
      return {
        torsoPosOffset: [0, -0.48 + vibe, 0.08],
        torsoRot: [-0.16, 0, vibe * 0.5],
        neckRot: [-0.1, 0, 0],
        leftShoulderRot: [-0.32, 0.18, 1.32],
        rightShoulderRot: [-0.32, -0.18, -1.32],
        leftElbowRot: -0.28,
        rightElbowRot: -0.28,
        leftHipRot: [0.22, 0, -0.1],
        rightHipRot: [0.22, 0, 0.1],
        leftKneeRot: 1.38,
        rightKneeRot: 1.38,
      };
    }

    case 'footballDribbleLean': {
      // Dynamic forward football sprint with crisp knee drive
      const s = Math.sin(t * 11.5);
      return {
        torsoPosOffset: [0, Math.abs(s) * 0.12, 0.08],
        torsoRot: [0.16, s * 0.14, -s * 0.05],
        neckRot: [-0.1, -s * 0.08, 0],
        leftShoulderRot: [s * 0.8, 0, 0.24],
        rightShoulderRot: [-s * 0.8, 0, -0.24],
        leftElbowRot: -0.85,
        rightElbowRot: -0.85,
        leftHipRot: [-s * 0.85, 0, -0.05],
        rightHipRot: [s * 0.85, 0, 0.05],
        leftKneeRot: Math.max(0.1, s * 0.72),
        rightKneeRot: Math.max(0.1, -s * 0.72),
      };
    }

    case 'refereeWhistleBlow': {
      // Authentic referee blowing whistle: right hand raised right to his silver whistle at mouth, left arm signaling penalty spot!
      const blow = Math.sin(t * 14) * 0.03;
      return {
        torsoPosOffset: [0, blow, 0],
        torsoRot: [-0.04, 0, 0],
        neckRot: [0.06, 0, 0],
        leftShoulderRot: [-1.18, 0.15, 0.35],
        rightShoulderRot: [-1.58, -0.42, -0.16],
        leftElbowRot: -0.18,
        rightElbowRot: -1.48,
        leftHipRot: [0, 0, -0.08],
        rightHipRot: [0, 0, 0.08],
        leftKneeRot: 0.04,
        rightKneeRot: 0.04,
      };
    }

    // ==================== ENGINE V29: SERIES ACTING, SITCOM DIALOGUE & MASTER FOOTBALL PACK ====================
    case 'sitTalkPassionate': {
      // 100% SEATED on sofa/chair/bed while gesturing expressively with both hands & torso lean!
      const g1 = Math.sin(t * 5.8);
      const g2 = Math.cos(t * 4.4);
      const emphasis = Math.sin(t * 2.9);
      return {
        torsoPosOffset: [0, -0.42 + Math.abs(emphasis) * 0.03, 0.06],
        torsoRot: [0.08 + emphasis * 0.04, g2 * 0.09, g1 * 0.03],
        neckRot: [-0.05 + g1 * 0.06, -g2 * 0.11, g1 * 0.05],
        leftShoulderRot: [-0.72 + g1 * 0.38, 0.14, 0.24 + Math.max(0, g1) * 0.18],
        rightShoulderRot: [-0.78 + g2 * 0.42, -0.16, -0.24 - Math.max(0, g2) * 0.18],
        leftElbowRot: -0.92 - Math.max(0, g1) * 0.28,
        rightElbowRot: -0.96 - Math.max(0, g2) * 0.28,
        leftHipRot: [-1.42, 0, -0.06],
        rightHipRot: [-1.42, 0, 0.06],
        leftKneeRot: 1.38,
        rightKneeRot: 1.38,
      };
    }

    case 'sitLaughHard': {
      // 100% SEATED joyful belly-laugh (NEVER stands on sofa cushions!): leaning back, slapping knee & waving!
      const laugh = Math.sin(t * 14.5);
      const rock = Math.sin(t * 4.2);
      return {
        torsoPosOffset: [0, -0.44 + Math.abs(laugh) * 0.04, -0.06],
        torsoRot: [-0.14 + rock * 0.08, Math.sin(t * 2.6) * 0.08, rock * 0.05],
        neckRot: [-0.16 + laugh * 0.08, Math.sin(t * 3.1) * 0.09, laugh * 0.04],
        leftShoulderRot: [-0.58 + laugh * 0.22, 0.1, 0.22],
        rightShoulderRot: [-1.18 + laugh * 0.32, -0.15, -0.34],
        leftElbowRot: -0.88,
        rightElbowRot: -0.95 + laugh * 0.2,
        leftHipRot: [-1.42, 0, -0.08],
        rightHipRot: [-1.42, 0, 0.08],
        leftKneeRot: 1.38,
        rightKneeRot: 1.38,
      };
    }

    case 'sitSchemeThink': {
      // Mastermind seated pose: one hand stroking chin, other resting on knee, subtle plotting head tilt!
      const breathe = Math.sin(t * 2.4);
      return {
        torsoPosOffset: [0, -0.42 + breathe * 0.02, 0.08],
        torsoRot: [0.12, Math.sin(t * 1.1) * 0.07, 0.03],
        neckRot: [0.06 + breathe * 0.03, Math.sin(t * 1.4) * 0.1, -0.07],
        leftShoulderRot: [-0.52, 0.12, 0.14],
        rightShoulderRot: [-1.22, -0.42, -0.12],
        leftElbowRot: -0.75,
        rightElbowRot: -1.62 + breathe * 0.06,
        leftHipRot: [-1.42, 0, -0.06],
        rightHipRot: [-1.42, 0, 0.06],
        leftKneeRot: 1.38,
        rightKneeRot: 1.38,
      };
    }

    case 'backpedalSprint': {
      // Authentic frantic backward defensive sprint: rapid churning backpedal legs + leaning chest + balancing arms!
      const w = t * 13.5;
      const swing = Math.sin(w);
      const pass = Math.cos(w);
      return {
        torsoPosOffset: [Math.sin(w * 0.5) * 0.08, Math.abs(pass) * 0.15, -0.04],
        torsoRot: [-0.14, -swing * 0.14, swing * 0.06],
        neckRot: [0.14, swing * 0.09, -swing * 0.04],
        leftShoulderRot: [-0.45 + swing * 0.65, 0.12, 0.42 + Math.abs(swing) * 0.16],
        rightShoulderRot: [-0.45 - swing * 0.65, -0.12, -0.42 - Math.abs(swing) * 0.16],
        leftElbowRot: -0.82,
        rightElbowRot: -0.82,
        leftHipRot: [-swing * 0.78 - 0.18, 0, -0.06],
        rightHipRot: [swing * 0.78 - 0.18, 0, 0.06],
        leftKneeRot: Math.max(0.14, (0.5 + 0.5 * pass) * 1.05),
        rightKneeRot: Math.max(0.14, (0.5 - 0.5 * pass) * 1.05),
      };
    }

    case 'footballStepoverFeint': {
      // Iconic Sergen Yalçın / Ronaldinho "Ayak Değiştirme" stepover dribble: dramatic hip drop, rapid alternating feints!
      const f = t * 10.5;
      const sway = Math.sin(f);
      const quick = Math.sin(f * 2.0);
      return {
        torsoPosOffset: [sway * 0.18, -0.14 + Math.abs(quick) * 0.09, 0.1],
        torsoRot: [0.22, sway * 0.28, -sway * 0.18],
        neckRot: [-0.14, -sway * 0.22, sway * 0.1],
        leftShoulderRot: [-0.35 + sway * 0.45, 0.15, 0.48 + Math.max(0, sway) * 0.28],
        rightShoulderRot: [-0.35 - sway * 0.45, -0.15, -0.48 - Math.max(0, -sway) * 0.28],
        leftElbowRot: -0.68,
        rightElbowRot: -0.68,
        leftHipRot: [-0.42 - Math.max(0, sway) * 0.62, sway * 0.24, -0.14],
        rightHipRot: [-0.42 - Math.max(0, -sway) * 0.62, sway * 0.24, 0.14],
        leftKneeRot: 0.35 + Math.max(0, sway) * 0.65,
        rightKneeRot: 0.35 + Math.max(0, -sway) * 0.65,
      };
    }

    case 'footballLeftStrike': {
      // Lethal LEFT-FOOTED thunderbolt strike follow-through (Sergen Yalçın / Messi / Arda Güler)!
      return {
        torsoPosOffset: [0, 0.06, 0.1],
        torsoRot: [-0.16, -0.34, 0.12],
        neckRot: [0.12, 0.28, -0.08],
        leftShoulderRot: [-0.88, 0.22, 0.48],
        rightShoulderRot: [0.48, -0.18, -0.56],
        leftElbowRot: -0.44,
        rightElbowRot: -0.32,
        leftHipRot: [-1.02, -0.12, -0.08],
        rightHipRot: [0.16, 0, 0.06],
        leftKneeRot: 0.12,
        rightKneeRot: 0.14,
      };
    }

    case 'dramaticStareDown': {
      // Intense Turkish TV drama (Kurtlar Vadisi / Ezel) confrontation stance: slow heavy chest breath, locked jaw!
      const br = Math.sin(t * 2.1);
      return {
        torsoPosOffset: [0, br * 0.025, 0.04],
        torsoRot: [0.05, 0.12, 0],
        neckRot: [-0.04 + br * 0.02, -0.12, 0.03],
        leftShoulderRot: [0.06, 0.05, 0.14 + br * 0.02],
        rightShoulderRot: [0.06, -0.05, -0.14 - br * 0.02],
        leftElbowRot: -0.22,
        rightElbowRot: -0.22,
        leftHipRot: [-0.05, 0, -0.08],
        rightHipRot: [0.08, 0, 0.08],
        leftKneeRot: 0.06,
        rightKneeRot: 0.06,
      };
    }

    case 'argumentPointHand': {
      // Expressive Turkish sitcom/series heated dialogue: leaning in, jabbing right hand, open left palm!
      const jab = Math.sin(t * 7.8);
      const bob = Math.cos(t * 3.9);
      return {
        torsoPosOffset: [0, Math.abs(jab) * 0.04, 0.08],
        torsoRot: [0.1 + bob * 0.04, -0.14 + jab * 0.08, jab * 0.04],
        neckRot: [-0.06 + jab * 0.06, 0.12 - jab * 0.05, jab * 0.04],
        leftShoulderRot: [-0.62 + bob * 0.25, 0.22, 0.36],
        rightShoulderRot: [-1.25 + jab * 0.32, -0.18, -0.16],
        leftElbowRot: -0.85,
        rightElbowRot: -0.35 - Math.max(0, -jab) * 0.45,
        leftHipRot: [-0.08, 0, -0.07],
        rightHipRot: [0.1, 0, 0.07],
        leftKneeRot: 0.08,
        rightKneeRot: 0.08,
      };
    }

    case 'shoulderTapTurn': {
      // Classic series beat: head & upper torso whip smoothly over shoulder ("Sen ne dedin az önce?!")
      const turn = Math.min(1, t * 2.4);
      const s = turn * turn * (3 - 2 * turn);
      return {
        torsoPosOffset: [0, 0, 0],
        torsoRot: [0, s * 0.42, 0],
        neckRot: [0.02, s * 0.52, -s * 0.06],
        leftShoulderRot: [0.08, 0, 0.1],
        rightShoulderRot: [-0.22 * s, 0, -0.14],
        leftElbowRot: -0.18,
        rightElbowRot: -0.36 * s,
        leftHipRot: [0, 0, -0.05],
        rightHipRot: [0, 0, 0.05],
      };
    }

    case 'walkCasualSwagger': {
      // Relaxed natural series walk with subtle shoulder counter-rotation & grounded hip sway!
      const w = t * 5.6;
      const swing = Math.sin(w);
      const pass = Math.cos(w);
      return {
        torsoPosOffset: [swing * 0.04, Math.abs(pass) * 0.08, 0],
        torsoRot: [0.04, swing * 0.11, -swing * 0.04],
        neckRot: [-0.02, -swing * 0.08, swing * 0.02],
        leftShoulderRot: [-swing * 0.52, 0, 0.09],
        rightShoulderRot: [swing * 0.52, 0, -0.09],
        leftElbowRot: -0.26 - Math.max(0, -swing) * 0.16,
        rightElbowRot: -0.26 - Math.max(0, swing) * 0.16,
        leftHipRot: [swing * 0.58, 0, -0.03],
        rightHipRot: [-swing * 0.58, 0, 0.03],
        leftKneeRot: Math.max(0.05, (0.5 - 0.5 * pass + Math.max(0, swing) * 0.35) * 0.62),
        rightKneeRot: Math.max(0.05, (0.5 + 0.5 * pass + Math.max(0, -swing) * 0.35) * 0.62),
      };
    }

    case 'phoneCallWalk': {
      // Walking naturally while holding phone to right ear & gesturing casually with left hand!
      const w = t * 5.8;
      const swing = Math.sin(w);
      const pass = Math.cos(w);
      return {
        torsoPosOffset: [0, Math.abs(pass) * 0.07, 0],
        torsoRot: [0.04, swing * 0.08, -0.03],
        neckRot: [0.02, -0.08, -0.1],
        leftShoulderRot: [-0.45 + Math.sin(t * 4.5) * 0.25, 0.1, 0.22],
        rightShoulderRot: [-1.42, -0.35, -0.18],
        leftElbowRot: -0.68,
        rightElbowRot: -1.68,
        leftHipRot: [swing * 0.55, 0, 0],
        rightHipRot: [-swing * 0.55, 0, 0],
        leftKneeRot: Math.max(0.05, (0.5 - 0.5 * pass) * 0.58),
        rightKneeRot: Math.max(0.05, (0.5 + 0.5 * pass) * 0.58),
      };
    }

    case 'slamTableAngry': {
      // Dramatic series confrontation: leaning over table & slamming both fists down with impact shake!
      const slam = Math.min(1, t * 4.5);
      const s = slam * slam * (3 - 2 * slam);
      const tremble = slam >= 1 ? Math.sin(t * 36) * 0.025 : 0;
      return {
        torsoPosOffset: [tremble, -0.18 * s, 0.22 * s],
        torsoRot: [0.34 * s, 0, tremble],
        neckRot: [-0.24 * s, 0, 0],
        leftShoulderRot: [-1.25 * s - 0.2, 0.18, 0.26],
        rightShoulderRot: [-1.25 * s - 0.2, -0.18, -0.26],
        leftElbowRot: -0.25,
        rightElbowRot: -0.25,
        leftHipRot: [-0.15 * s, 0, -0.08],
        rightHipRot: [-0.15 * s, 0, 0.08],
        leftKneeRot: 0.18 * s,
        rightKneeRot: 0.18 * s,
      };
    }

    case 'broHugCelebrate': {
      // Warm joyful open-arms embrace/celebration bounce!
      const b = Math.abs(Math.sin(t * 7.2));
      return {
        torsoPosOffset: [0, b * 0.16, 0.06],
        torsoRot: [-0.08, Math.sin(t * 3.6) * 0.12, 0],
        neckRot: [0.04, 0, Math.sin(t * 4) * 0.06],
        leftShoulderRot: [-1.12, 0.45, 0.62 + b * 0.18],
        rightShoulderRot: [-1.12, -0.45, -0.62 - b * 0.18],
        leftElbowRot: -0.55,
        rightElbowRot: -0.55,
        leftHipRot: [-0.06, 0, -0.08],
        rightHipRot: [-0.06, 0, 0.08],
        leftKneeRot: 0.14 * (1 - b),
        rightKneeRot: 0.14 * (1 - b),
      };
    }

    case 'leanAgainstWallCool': {
      // Effortless cool series character leaning slightly back with crossed arms & relaxed knee bend!
      const br = Math.sin(t * 2.0);
      return {
        torsoPosOffset: [0, -0.06 + br * 0.02, -0.08],
        torsoRot: [-0.1, 0.18, -0.05],
        neckRot: [0.08, -0.18, 0.06],
        leftShoulderRot: [-0.52, 0.65, 0.18],
        rightShoulderRot: [-0.56, -0.65, -0.18],
        leftElbowRot: -1.35,
        rightElbowRot: -1.35,
        leftHipRot: [-0.14, 0, -0.06],
        rightHipRot: [-0.28, -0.18, 0.12],
        leftKneeRot: 0.08,
        rightKneeRot: 0.46,
      };
    }

    case 'coachTacticsBoard': {
      // Energetic touchline coach shouting & pointing tactical orders!
      const shout = Math.sin(t * 8.5);
      return {
        torsoPosOffset: [0, Math.abs(shout) * 0.05, 0.08],
        torsoRot: [0.12, Math.sin(t * 3.2) * 0.18, 0],
        neckRot: [-0.08, -Math.sin(t * 3.2) * 0.1, 0],
        leftShoulderRot: [-0.75 + shout * 0.25, 0.2, 0.28],
        rightShoulderRot: [-1.45 + shout * 0.35, -0.12, -0.22],
        leftElbowRot: -0.95,
        rightElbowRot: -0.22,
        leftHipRot: [-0.1, 0, -0.08],
        rightHipRot: [0.12, 0, 0.08],
        leftKneeRot: 0.12,
        rightKneeRot: 0.1,
      };
    }

    case 'idle':
    default: {
      const breath = Math.sin(t * 2.2);
      return {
        torsoPosOffset: [0, breath * 0.03, 0],
        torsoRot: [0, Math.sin(t * 0.9) * 0.04, 0],
        neckRot: [breath * 0.03, Math.sin(t * 1.1) * 0.12, Math.sin(t * 0.7) * 0.03],
        leftShoulderRot: [Math.sin(t * 1.8) * 0.06, 0, 0.06 + breath * 0.02],
        rightShoulderRot: [-Math.sin(t * 1.8) * 0.06, 0, -0.06 - breath * 0.02],
        leftHipRot: [0, 0, 0],
        rightHipRot: [0, 0, 0],
      };
    }
  }
}
