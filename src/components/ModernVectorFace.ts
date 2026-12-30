import * as THREE from 'three';

export type ModernFaceMood =
  | 'chill'
  | 'happy'
  | 'laugh'
  | 'derpy'
  | 'smug'
  | 'shocked'
  | 'angry'
  | 'sad'
  | 'neutral'
  | 'deadpan'
  // Engine V11 Viral Meme Faces
  | 'thousandYardStare'
  | 'sigmaMewing'
  | 'cursedSmile'
  | 'brainLoading'
  // Engine V19 Realistic Expressive Mimics
  | 'crying'
  | 'worried'
  | 'terrified'
  | 'disgusted'
  | 'screaming'
  | 'sideEye'
  | 'scheming'
  | 'exhausted'
  // Engine V20 Ultra-Sharp Pixar & Viral Meme Mimics
  | 'hype'
  | 'heartEyes'
  | 'sus'
  | 'fireRage'
  // Engine V21 Human Micro-Expression Mimics
  | 'curious'
  | 'embarrassed'
  | 'proud'
  | 'panicked'
  | 'mischievous'
  // Engine V27 @lowkey_turkish Fever-Dream Mimics
  | 'lowkeyStoned'
  | 'lowkeyManic';

export interface ModernFaceState {
  mood: ModernFaceMood;
  eyeX: number;
  eyeY: number;
  blink: number;
  mouthOpen: number;
  winkRight?: boolean;
  /** Engine V14.5: Feminine eyelashes, warm rosy blush, delicate brows & soft lip tint */
  feminine?: boolean;
  /** Engine V17: Iconic fighter face tattoos & beard styles */
  faceTattoo?: 'mikeTyson';
  beardStyle?: 'gingerFull' | 'chimaevChinstrap';
  /** Engine V19: Continuous deterministic seconds for trembling, tear shimmer & phoneme cycling */
  faceTime?: number;
  /** Engine V19: Continuous speech phoneme phase (cycles naturally between A/O/E shapes when speaking!) */
  speechPhase?: number;
  /** Engine V19: Optional rich iris tint (default warm espresso-charcoal) */
  irisColor?: string;
}

export interface ModernFaceRigHandle {
  mesh: THREE.Mesh;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
}

/**
 * Draws a tapered, organic 3D-feel eyebrow with soft shadow depth (replaces blunt flat lines).
 */
function drawTaperedBrow(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  thickInner: number,
  thickOuter: number,
  color: string,
): void {
  ctx.save();
  // Soft subtle brow-bone drop shadow for 3D depth
  ctx.strokeStyle = 'rgba(85, 45, 25, 0.14)';
  ctx.lineWidth = thickInner * 1.15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0 + 5);
  ctx.quadraticCurveTo(cx, cy + 5, x1, y1 + 5);
  ctx.stroke();

  // Main tapered organic brow silhouette
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const h0 = thickInner * 0.52;
  const hm = (thickInner * 0.62 + thickOuter * 0.38) * 0.52;
  const h1 = thickOuter * 0.5;

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x0 + nx * h0, y0 + ny * h0);
  ctx.quadraticCurveTo(cx + nx * hm, cy + ny * hm, x1 + nx * h1, y1 + ny * h1);
  ctx.quadraticCurveTo(x1 + (dx / len) * 4, y1 + (dy / len) * 4, x1 - nx * h1, y1 - ny * h1);
  ctx.quadraticCurveTo(cx - nx * hm, cy - ny * hm, x0 - nx * h0, y0 - ny * h0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Engine V19 Hyper-Expressive Realistic 1024x1024 Roblox Mimics Renderer:
 * Renders in crisp 2x retina space (logical 512x512 scaled 2x onto 1024x1024 canvas):
 * - 3D-shaded eyes: off-white sclera + upper-lid cast shadow + radial-gradient iris + dual specular catchlights
 * - Anatomical upper eyelid crease + Duchenne smile cheek lift + expressive lower-lid bags/tear meniscus
 * - Tapered organic eyebrows + glabellar frown furrows + forehead surprise arcs + temple sweat drops
 * - Phoneme-varied realistic speaking mouths (A/O/E shapes) with upper teeth, 3D throat gradient, sculpted tongue & chin shadow!
 */
export function drawModernVectorFace(ctx: CanvasRenderingContext2D, st: ModernFaceState): void {
  const W = 512;
  const t = st.faceTime ?? 0;
  const sp = st.speechPhase ?? t * 14;
  const open = Math.max(0, Math.min(1, st.mouthOpen));

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const scaleFactor = ctx.canvas.width / W;
  // Engine V19.1: Scale facial features 1.24x bolder & warmly centered on the Roblox head (zero tiny-face syndrome!)
  const faceZoom = 1.24;
  ctx.scale(scaleFactor, scaleFactor);
  ctx.translate(W * 0.5, 266);
  ctx.scale(faceZoom, faceZoom);
  ctx.translate(-W * 0.5, -250);

  const eyeY = 204;
  const leftX = 174;
  const rightX = 338;
  const sideBias = st.mood === 'sideEye' ? 1.0 : 0;
  const lookDx = Math.max(-1.15, Math.min(1.15, st.eyeX + sideBias)) * 16;
  const lookDy = Math.max(-1, Math.min(1, st.eyeY)) * -11;
  const browColor = st.feminine ? '#271a14' : '#141820';
  const irisTint = st.irisColor ?? '#3b2618';

  // Micro-tremble on terrified / crying / screaming / panicked for believable live emotion
  const trembleX =
    st.mood === 'terrified' || st.mood === 'crying' || st.mood === 'screaming' || st.mood === 'panicked'
      ? Math.sin(t * 48) * (st.mood === 'panicked' ? 2.1 : 1.4)
      : 0;
  const trembleY =
    st.mood === 'terrified' || st.mood === 'crying' || st.mood === 'panicked'
      ? Math.cos(t * 41) * (st.mood === 'panicked' ? 1.8 : 1.2)
      : 0;

  // Engine V21 Soft Upper-Forehead Hair Ambient Occlusion Shadow (blends 2D face seamlessly under 3D bangs!)
  const foreheadAO = ctx.createLinearGradient(256, 78, 256, 150);
  foreheadAO.addColorStop(0, 'rgba(65, 34, 18, 0.13)');
  foreheadAO.addColorStop(1, 'rgba(65, 34, 18, 0)');
  ctx.fillStyle = foreheadAO;
  ctx.fillRect(88, 78, 336, 72);

  // Engine V17: Iconic Mike Tyson Left-Eye Polynesian Tribal Face Tattoo
  if (st.faceTattoo === 'mikeTyson') {
    ctx.save();
    ctx.strokeStyle = '#090d16';
    ctx.fillStyle = '#090d16';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(302, 134);
    ctx.quadraticCurveTo(384, 128, 412, 188);
    ctx.quadraticCurveTo(422, 248, 368, 286);
    ctx.quadraticCurveTo(334, 304, 304, 286);
    ctx.stroke();
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(316, 152);
    ctx.quadraticCurveTo(366, 150, 386, 194);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(396, 224);
    ctx.quadraticCurveTo(382, 266, 336, 274);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(404, 174);
    ctx.lineTo(440, 152);
    ctx.lineTo(416, 196);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Engine V17: Fighter Beard Styles
  if (st.beardStyle === 'gingerFull') {
    ctx.save();
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(108, 288);
    ctx.quadraticCurveTo(116, 444, 256, 466);
    ctx.quadraticCurveTo(396, 444, 404, 288);
    ctx.quadraticCurveTo(372, 330, 334, 344);
    ctx.quadraticCurveTo(256, 368, 178, 344);
    ctx.quadraticCurveTo(140, 330, 108, 288);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c2410c';
    ctx.beginPath();
    ctx.ellipse(256, 304, 72, 18, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (st.beardStyle === 'chimaevChinstrap') {
    ctx.save();
    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(96, 264);
    ctx.quadraticCurveTo(106, 456, 256, 476);
    ctx.quadraticCurveTo(406, 456, 416, 264);
    ctx.quadraticCurveTo(382, 336, 340, 364);
    ctx.quadraticCurveTo(256, 404, 172, 364);
    ctx.quadraticCurveTo(130, 336, 96, 264);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Engine V19: Subtle 3D Face Contouring (warm cheek flush + delicate nose-bridge highlight/shadow cue)
  const warmCheekMoods: ModernFaceMood[] = [
    'happy',
    'laugh',
    'sad',
    'crying',
    'derpy',
    'chill',
    'worried',
    'angry',
    'screaming',
    'embarrassed',
    'proud',
    'curious',
    'hype',
    'heartEyes',
  ];
  if (st.feminine || warmCheekMoods.includes(st.mood)) {
    const blushColor =
      st.mood === 'angry' || st.mood === 'screaming'
        ? '239, 68, 68'
        : st.mood === 'embarrassed'
          ? '244, 63, 94'
          : st.mood === 'crying'
            ? '244, 100, 128'
            : '244, 114, 152';
    const blushAlpha =
      st.mood === 'embarrassed'
        ? 0.48
        : st.feminine
          ? 0.34
          : st.mood === 'crying' || st.mood === 'laugh' || st.mood === 'heartEyes'
            ? 0.32
            : st.mood === 'chill' || st.mood === 'curious'
              ? 0.14
              : 0.24;
    for (const bx of [120, 392]) {
      const grad = ctx.createRadialGradient(bx, 268, 4, bx, 268, st.mood === 'embarrassed' ? 56 : st.feminine ? 48 : 42);
      grad.addColorStop(0, `rgba(${blushColor}, ${blushAlpha})`);
      grad.addColorStop(1, `rgba(${blushColor}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(bx, 268, st.mood === 'embarrassed' ? 54 : st.feminine ? 48 : 42, st.mood === 'embarrassed' ? 30 : st.feminine ? 28 : 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Delicate warm blush diagonal strokes on embarrassed mood!
    if (st.mood === 'embarrassed') {
      ctx.save();
      ctx.strokeStyle = 'rgba(225, 29, 72, 0.34)';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      for (const cxB of [120, 392]) {
        for (const off of [-16, 0, 16]) {
          ctx.beginPath();
          ctx.moveTo(cxB + off - 4, 274);
          ctx.lineTo(cxB + off + 5, 258);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  // Subtle nose-bridge soft light/shadow hint (tiny stylized 3D form cue — keeps Roblox charm!)
  const noseGrad = ctx.createRadialGradient(256, 250, 2, 256, 254, 18);
  noseGrad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
  noseGrad.addColorStop(0.55, 'rgba(130, 75, 45, 0.08)');
  noseGrad.addColorStop(1, 'rgba(130, 75, 45, 0)');
  ctx.fillStyle = noseGrad;
  ctx.beginPath();
  ctx.ellipse(256, 254, 16, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle smile cheek laugh-line dimples only on big belly laugh!
  if (st.mood === 'laugh') {
    ctx.strokeStyle = 'rgba(120, 62, 36, 0.16)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(178, 294, 24, Math.PI * 0.76, Math.PI * 1.14);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(334, 294, 24, -Math.PI * 0.14, Math.PI * 0.24);
    ctx.stroke();
  }

  // Helper for crisp winged feminine eyelashes
  const drawFeminineLashes = (cx: number, isRight: boolean, yBase: number, rOut = 24) => {
    if (!st.feminine) return;
    const dir = isRight ? 1 : -1;
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + dir * (rOut - 4), yBase - 14);
    ctx.quadraticCurveTo(cx + dir * (rOut + 12), yBase - 18, cx + dir * (rOut + 22), yBase - 30);
    ctx.stroke();
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(cx + dir * rOut, yBase - 4);
    ctx.quadraticCurveTo(cx + dir * (rOut + 12), yBase - 6, cx + dir * (rOut + 22), yBase - 14);
    ctx.stroke();
  };

  /**
   * Engine V19 Realistic Expressive Eye Renderer (clipped sclera + 3D socket shadow + shaded iris + dual catchlights!)
   */
  const drawRealisticEye = (
    cx: number,
    isRight: boolean,
    opts: {
      rx: number;
      ry: number;
      irisR: number;
      pupilR: number;
      topLidCut?: number; // 0..1 fraction cut from top
      topLidTilt?: number; // radians tilt of upper eyelid
      bottomLidLift?: number; // 0..1 Duchenne cheek lift from bottom
      watery?: boolean;
      tiredBag?: boolean;
      stressRing?: boolean;
      pxOffset?: number;
      pyOffset?: number;
    },
  ) => {
    const {
      rx,
      ry,
      irisR,
      pupilR,
      topLidCut = 0,
      topLidTilt = 0,
      bottomLidLift = 0,
      watery = false,
      tiredBag = false,
      stressRing = false,
      pxOffset = 0,
      pyOffset = 0,
    } = opts;
    const ex = cx + trembleX;
    const ey = eyeY + trembleY;

    // 1. Subtle anatomical upper-eyelid crease arc above eye
    ctx.save();
    ctx.strokeStyle = 'rgba(110, 58, 32, 0.24)';
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(ex, ey - 8, rx * 1.05, ry * 0.92, 0, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // 2. Under-eye emotional shadow / tired bag / stress ring
    if (tiredBag || stressRing) {
      ctx.strokeStyle = stressRing ? 'rgba(30, 41, 59, 0.45)' : 'rgba(92, 68, 108, 0.32)';
      ctx.lineWidth = stressRing ? 5.5 : 7.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, ey + 10, rx * 1.08, Math.PI * 0.18, Math.PI * 0.82);
      ctx.stroke();
    }

    // 3. Build eye aperture clip shape (smooth organic almond/oval with top lid & bottom Duchenne cheek cut)
    ctx.beginPath();
    ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
    ctx.save();
    ctx.clip();

    // Soft 3D sclera gradient (bright center, cool subtle socket shadow under upper lid!)
    const sclGrad = ctx.createLinearGradient(ex, ey - ry, ex, ey + ry);
    sclGrad.addColorStop(0, '#c8d2e0');
    sclGrad.addColorStop(0.26, '#f6f8fb');
    sclGrad.addColorStop(0.85, '#ffffff');
    sclGrad.addColorStop(1, '#e6ecf5');
    ctx.fillStyle = sclGrad;
    ctx.fillRect(ex - rx - 4, ey - ry - 4, rx * 2 + 8, ry * 2 + 8);

    // Iris + Pupil tracking gaze smoothly
    const ix = ex + lookDx * 0.85 + pxOffset;
    const iy = ey + lookDy * 0.78 + pyOffset;

    // Rich Engine V20 Pixar radial-gradient iris (outer limbal dark ring -> glowing inner ring + radial iris fibers)
    const irisGrad = ctx.createRadialGradient(ix, iy + irisR * 0.16, irisR * 0.18, ix, iy, irisR);
    irisGrad.addColorStop(0, '#090d16');
    irisGrad.addColorStop(0.38, irisTint);
    irisGrad.addColorStop(0.76, '#1f1c29');
    irisGrad.addColorStop(0.92, '#0b0f19');
    irisGrad.addColorStop(1, '#05070d');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
    ctx.fill();

    // Engine V20: Subtle radial iris texture fibers for close-up clarity!
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 232, 200, 0.14)';
    ctx.lineWidth = 1.6;
    for (let f = 0; f < 16; f++) {
      const ang = (f / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(ix + Math.cos(ang) * (pupilR * 1.06), iy + Math.sin(ang) * (pupilR * 1.06));
      ctx.lineTo(ix + Math.cos(ang) * (irisR * 0.88), iy + Math.sin(ang) * (irisR * 0.88));
      ctx.stroke();
    }
    ctx.restore();

    // Crisp deep black pupil with subtle organic V21 dilation micro-life
    const livePupilR = pupilR * (1 + Math.sin(t * 2.1 + (isRight ? 0.3 : 0)) * 0.045 + open * 0.05);
    ctx.fillStyle = '#04060c';
    ctx.beginPath();
    ctx.arc(ix, iy, livePupilR, 0, Math.PI * 2);
    ctx.fill();

    // Luminous lower iris bounced caustic crescent (makes eyes gleam with Pixar life!)
    const bounceGrad = ctx.createRadialGradient(ix, iy + irisR * 0.56, 1, ix, iy + irisR * 0.45, irisR * 0.65);
    bounceGrad.addColorStop(0, 'rgba(224, 242, 254, 0.42)');
    bounceGrad.addColorStop(1, 'rgba(186, 214, 245, 0)');
    ctx.fillStyle = bounceGrad;
    ctx.beginPath();
    ctx.ellipse(ix, iy + irisR * 0.44, irisR * 0.62, irisR * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Primary upper-left crisp Pixar studio-window catchlight + secondary lower-right rim glint
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(
      ix - irisR * 0.34,
      iy - irisR * 0.36,
      Math.max(4.6, irisR * 0.33),
      Math.max(3.9, irisR * 0.26),
      -0.38,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.beginPath();
    ctx.arc(ix + irisR * 0.35, iy + irisR * 0.28, Math.max(2.5, irisR * 0.145), 0, Math.PI * 2);
    ctx.fill();

    // Glistening tear meniscus along lower eye rim on crying / sad / worried!
    if (watery) {
      const shimmer = 0.72 + Math.sin(t * 7.5 + (isRight ? 1.2 : 0)) * 0.2;
      const tearGrad = ctx.createLinearGradient(ex, ey + ry * 0.35, ex, ey + ry);
      tearGrad.addColorStop(0, 'rgba(186, 230, 253, 0)');
      tearGrad.addColorStop(0.55, `rgba(186, 230, 253, ${0.65 * shimmer})`);
      tearGrad.addColorStop(1, `rgba(224, 242, 254, ${0.92 * shimmer})`);
      ctx.fillStyle = tearGrad;
      ctx.fillRect(ex - rx, ey + ry * 0.3, rx * 2, ry * 0.8);

      // Sparkling tear highlight bead near inner/outer lower corner
      ctx.fillStyle = `rgba(255, 255, 255, ${0.92 * shimmer})`;
      ctx.beginPath();
      ctx.ellipse(ex + (isRight ? -rx * 0.45 : rx * 0.45), ey + ry * 0.62, 6.5, 4.2, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Upper eyelid cast shadow inside eye (soft realism!)
    const lidTopY = ey - ry + topLidCut * (ry * 1.9);
    ctx.save();
    ctx.translate(ex, lidTopY);
    ctx.rotate(topLidTilt);
    const lidShadow = ctx.createLinearGradient(0, 0, 0, 18);
    lidShadow.addColorStop(0, 'rgba(15, 23, 42, 0.36)');
    lidShadow.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = lidShadow;
    ctx.fillRect(-rx - 20, 0, rx * 2 + 40, 18);

    // Cut away upper eyelid region cleanly (erase back to skin underneath using destination-out!)
    if (topLidCut > 0.02) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000000';
      ctx.fillRect(-rx - 24, -ry * 2.5, rx * 2 + 48, ry * 2.5);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();

    // Duchenne lower-eyelid cheek lift (curves bottom lid gently upward when smiling!)
    if (bottomLidLift > 0.02) {
      const liftY = ey + ry - bottomLidLift * ry * 0.95;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.ellipse(ex, liftY + ry * 0.92, rx * 1.35, ry * 0.96, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }

    ctx.restore(); // end eye clip

    // 4. Crisp upper eyelash rim & subtle lower eye outline
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = st.feminine ? 7.5 : 6.2;
    ctx.lineCap = 'round';
    if (topLidCut > 0.02) {
      // Bold expressive straight/angled upper lid line
      ctx.save();
      ctx.translate(ex, lidTopY);
      ctx.rotate(topLidTilt);
      ctx.beginPath();
      ctx.moveTo(-rx - 3, 1);
      ctx.quadraticCurveTo(0, -4, rx + 3, 1);
      ctx.stroke();
      ctx.restore();
    } else {
      // Full crisp upper lash curve
      ctx.beginPath();
      ctx.ellipse(ex, ey, rx, ry, 0, Math.PI * 1.04, Math.PI * 1.96);
      ctx.stroke();
    }
    // Delicate lower rim line (so eyes pop cleanly without heavy cartoon rings)
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.lineWidth = 3.2;
    if (bottomLidLift > 0.02) {
      const liftY = ey + ry - bottomLidLift * ry * 0.95;
      ctx.beginPath();
      ctx.moveTo(ex - rx * 0.82, liftY + 2);
      ctx.quadraticCurveTo(ex, liftY - 6, ex + rx * 0.82, liftY + 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(ex, ey, rx, ry, 0, Math.PI * 0.14, Math.PI * 0.86);
      ctx.stroke();
    }

    drawFeminineLashes(ex, isRight, ey, rx);
    ctx.restore();
  };

  const drawEye = (cx: number, isRight: boolean) => {
    const closedAmt = isRight && st.winkRight ? 1 : Math.max(0, Math.min(1, st.blink));

    // Joyful `^ ^` laugh eyes with subtle cheek-push crease!
    if (st.mood === 'laugh' && !(isRight && st.winkRight)) {
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 34, eyeY + 12);
      ctx.quadraticCurveTo(cx, eyeY - 26, cx + 34, eyeY + 12);
      ctx.stroke();
      // Subtle lower joy-squint cheek arc
      ctx.strokeStyle = 'rgba(120, 62, 36, 0.25)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 24, eyeY + 24);
      ctx.quadraticCurveTo(cx, eyeY + 14, cx + 24, eyeY + 24);
      ctx.stroke();
      drawFeminineLashes(cx, isRight, eyeY + 10, 26);
      return;
    }

    // Smooth closed blink / wink arc
    if (closedAmt > 0.8) {
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (st.mood === 'happy' || st.winkRight) {
        ctx.arc(cx, eyeY + 10, 28, Math.PI * 1.12, Math.PI * 1.88);
      } else {
        ctx.moveTo(cx - 28, eyeY + 4);
        ctx.quadraticCurveTo(cx, eyeY + 15, cx + 28, eyeY + 4);
      }
      ctx.stroke();
      drawFeminineLashes(cx, isRight, eyeY + 8, 24);
      return;
    }

    // Specialized Meme & Expressive Eyes
    if (st.mood === 'derpy') {
      const rx = isRight ? 26 : 36;
      const ry = Math.max(8, (isRight ? 28 : 42) * (1 - closedAmt * 0.85));
      drawRealisticEye(cx, isRight, {
        rx,
        ry,
        irisR: isRight ? 12 : 14,
        pupilR: isRight ? 7 : 8.5,
        pxOffset: isRight ? 8 : -11,
        pyOffset: isRight ? 7 : -8,
      });
      return;
    }

    if (st.mood === 'thousandYardStare') {
      drawRealisticEye(cx, isRight, {
        rx: 34,
        ry: 40,
        irisR: 11,
        pupilR: 6.5,
        stressRing: true,
      });
      return;
    }

    if (st.mood === 'terrified') {
      drawRealisticEye(cx, isRight, {
        rx: 35,
        ry: 43,
        irisR: 12,
        pupilR: 6.2,
        watery: true,
        stressRing: true,
      });
      return;
    }

    if (st.mood === 'shocked') {
      drawRealisticEye(cx, isRight, {
        rx: 33,
        ry: Math.max(8, 41 * (1 - closedAmt * 0.85)),
        irisR: 15,
        pupilR: 8.5,
      });
      return;
    }

    if (st.mood === 'screaming') {
      drawRealisticEye(cx, isRight, {
        rx: 32,
        ry: 37,
        irisR: 13,
        pupilR: 7,
        topLidCut: 0.18,
        topLidTilt: isRight ? -0.24 : 0.24,
      });
      return;
    }

    if (st.mood === 'cursedSmile') {
      drawRealisticEye(cx, isRight, {
        rx: 30,
        ry: 32,
        irisR: 9.5,
        pupilR: 5.5,
        pxOffset: isRight ? -5 : 5,
      });
      return;
    }

    if (st.mood === 'sigmaMewing') {
      drawRealisticEye(cx, isRight, {
        rx: 30,
        ry: 24,
        irisR: 16,
        pupilR: 9,
        topLidCut: 0.42,
        topLidTilt: isRight ? -0.14 : 0.14,
        bottomLidLift: 0.26,
      });
      return;
    }

    if (st.mood === 'brainLoading') {
      drawRealisticEye(cx, isRight, {
        rx: 28,
        ry: 25,
        irisR: 12,
        pupilR: 7,
        topLidCut: 0.36,
        pxOffset: isRight ? 10 : -10,
        pyOffset: 4,
      });
      return;
    }

    if (st.mood === 'sideEye') {
      drawRealisticEye(cx, isRight, {
        rx: 31,
        ry: Math.max(8, 30 * (1 - closedAmt * 0.8)),
        irisR: 17,
        pupilR: 10,
        topLidCut: 0.38,
        topLidTilt: isRight ? -0.05 : 0.05,
        bottomLidLift: 0.12,
      });
      return;
    }

    if (st.mood === 'disgusted') {
      drawRealisticEye(cx, isRight, {
        rx: 28,
        ry: isRight ? 26 : 22,
        irisR: 15,
        pupilR: 8.5,
        topLidCut: isRight ? 0.32 : 0.46,
        topLidTilt: isRight ? -0.18 : 0.22,
        bottomLidLift: 0.28,
      });
      return;
    }

    if (st.mood === 'scheming') {
      drawRealisticEye(cx, isRight, {
        rx: 30,
        ry: 28,
        irisR: 16,
        pupilR: 9.5,
        topLidCut: 0.36,
        topLidTilt: isRight ? -0.26 : 0.26,
        bottomLidLift: 0.22,
      });
      return;
    }

    if (st.mood === 'exhausted') {
      drawRealisticEye(cx, isRight, {
        rx: 29,
        ry: 28,
        irisR: 16,
        pupilR: 9.5,
        topLidCut: 0.52,
        topLidTilt: isRight ? 0.1 : -0.1,
        tiredBag: true,
      });
      return;
    }

    if (st.mood === 'crying' || st.mood === 'sad' || st.mood === 'worried') {
      drawRealisticEye(cx, isRight, {
        rx: 29,
        ry: Math.max(7, (st.mood === 'crying' ? 34 : 32) * (1 - closedAmt * 0.82)),
        irisR: 18,
        pupilR: 10.5,
        topLidCut: st.mood === 'crying' ? 0.16 : 0.22,
        topLidTilt: isRight ? 0.24 : -0.24,
        bottomLidLift: st.mood === 'crying' ? 0.18 : 0.08,
        watery: st.mood === 'crying' || st.mood === 'sad',
      });
      return;
    }

    // Engine V20: 4 Brand-New Viral Expressive Mimics ('hype', 'heartEyes', 'sus', 'fireRage')
    // Engine V27: @lowkey_turkish Signature Heavy-Lidded Pink/Bloodshot Deadpan & Manic Starry Eyes!
    if (st.mood === 'lowkeyStoned' || st.mood === 'lowkeyManic') {
      const isManic = st.mood === 'lowkeyManic';
      const rx = isManic ? 38 : 34;
      const ry = isManic ? 42 : 34;
      const ex = cx + trembleX;
      const ey = eyeY + trembleY;

      // Soft tired purple/mauve under-eye bags
      ctx.save();
      ctx.strokeStyle = 'rgba(136, 19, 55, 0.34)';
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, ey + 12, rx * 1.06, Math.PI * 0.16, Math.PI * 0.84);
      ctx.stroke();

      // Clipped pink-red glazed sclera!
      ctx.beginPath();
      ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
      ctx.save();
      ctx.clip();
      const pinkGrad = ctx.createRadialGradient(ex, ey, 6, ex, ey, rx * 1.1);
      pinkGrad.addColorStop(0, isManic ? '#fff1f2' : '#ffe4e6');
      pinkGrad.addColorStop(0.55, isManic ? '#fda4af' : '#fca5a5');
      pinkGrad.addColorStop(1, '#f43f5e');
      ctx.fillStyle = pinkGrad;
      ctx.fillRect(ex - rx - 4, ey - ry - 4, rx * 2 + 8, ry * 2 + 8);

      // Stylized tiny crimson bloodshot squiggles at outer eye corners
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.55)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ex - rx + 2, ey + 2);
      ctx.lineTo(ex - rx + 12, ey - 3);
      ctx.lineTo(ex - rx + 18, ey + 4);
      ctx.moveTo(ex + rx - 2, ey + 1);
      ctx.lineTo(ex + rx - 13, ey - 4);
      ctx.lineTo(ex + rx - 19, ey + 3);
      ctx.stroke();

      // Giant glossy dilated dark pupils!
      const ix = ex + lookDx * 0.7;
      const iy = ey + lookDy * 0.6 + (isManic ? 0 : 4);
      const pRad = isManic ? 20 : 15;
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(ix, iy, pRad, 0, Math.PI * 2);
      ctx.fill();

      if (isManic) {
        // Giant glowing 4-point manic star + sparkling glints!
        const spScale = 1 + Math.sin(t * 16 + (isRight ? 1.2 : 0)) * 0.2;
        ctx.save();
        ctx.translate(ix, iy);
        ctx.scale(spScale, spScale);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const r = i % 2 === 0 ? 15 : 4.5;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        // Glossy wet catchlights
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        ctx.arc(ix - 5, iy - 5, 4.8, 0, Math.PI * 2);
        ctx.arc(ix + 6, iy + 5, 2.4, 0, Math.PI * 2);
        ctx.fill();
        // Heavy sleepy drooping upper eyelid cutting down 48% over the eye!
        ctx.fillStyle = '#f2cca8';
        ctx.fillRect(ex - rx - 6, ey - ry - 6, rx * 2 + 12, ry * 0.96);
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.moveTo(ex - rx - 4, ey - ry + ry * 0.96);
        ctx.lineTo(ex + rx + 4, ey - ry + ry * 0.96);
        ctx.stroke();
      }
      ctx.restore();

      // Clean eye rim outline
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (st.mood === 'hype') {
      drawRealisticEye(cx, isRight, {
        rx: 31,
        ry: Math.max(7, 36 * (1 - closedAmt * 0.82)),
        irisR: 22,
        pupilR: 13.5,
        bottomLidLift: 0.16,
      });
      // Sparkling 4-point anime hype star glint inside dilated pupil!
      const sx = cx + lookDx * 0.85;
      const sy = eyeY + lookDy * 0.78;
      const starPulse = 1 + Math.sin(t * 14 + (isRight ? 1.5 : 0)) * 0.18;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(starPulse, starPulse);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const r = i % 2 === 0 ? 13 : 4.2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }

    if (st.mood === 'heartEyes') {
      const hx = cx + lookDx * 0.4;
      const hy = eyeY + lookDy * 0.35;
      const pulse = 1 + Math.sin(t * 11 + (isRight ? 0.8 : 0)) * 0.08;
      ctx.save();
      ctx.translate(hx, hy);
      ctx.scale(pulse, pulse);
      const hGrad = ctx.createRadialGradient(-6, -10, 4, 0, 0, 34);
      hGrad.addColorStop(0, '#ff6b9d');
      hGrad.addColorStop(0.55, '#ef4444');
      hGrad.addColorStop(1, '#991b1b');
      ctx.fillStyle = hGrad;
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.bezierCurveTo(-34, 6, -34, -26, -15, -26);
      ctx.bezierCurveTo(-4, -26, 0, -14, 0, -10);
      ctx.bezierCurveTo(0, -14, 4, -26, 15, -26);
      ctx.bezierCurveTo(34, -26, 34, 6, 0, 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glossy specular shine on heart lobe
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.ellipse(-13, -12, 6, 3.6, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (st.mood === 'sus') {
      // Classic Rock-eyebrow asymmetrical squint + intense suspicious gaze!
      drawRealisticEye(cx, isRight, {
        rx: 29,
        ry: Math.max(7, (isRight ? 36 : 24) * (1 - closedAmt * 0.8)),
        irisR: isRight ? 18 : 16,
        pupilR: isRight ? 9.5 : 8.5,
        topLidCut: isRight ? 0.04 : 0.44,
        bottomLidLift: isRight ? 0.06 : 0.24,
        pxOffset: 4,
      });
      return;
    }

    if (st.mood === 'fireRage') {
      drawRealisticEye(cx, isRight, {
        rx: 30,
        ry: Math.max(7, 30 * (1 - closedAmt * 0.8)),
        irisR: 18,
        pupilR: 7.5,
        topLidCut: 0.34,
        topLidTilt: isRight ? -0.32 : 0.32,
        bottomLidLift: 0.18,
      });
      // Glowing fiery amber-red outer iris aura ring!
      const fx = cx + lookDx * 0.85 + trembleX;
      const fy = eyeY + lookDy * 0.78 + trembleY;
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(fx, fy, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (st.mood === 'angry') {
      drawRealisticEye(cx, isRight, {
        rx: 29,
        ry: Math.max(7, 30 * (1 - closedAmt * 0.8)),
        irisR: 17,
        pupilR: 9.5,
        topLidCut: 0.3,
        topLidTilt: isRight ? -0.28 : 0.28,
        bottomLidLift: 0.14,
      });
      return;
    }

    // Engine V21: 5 Human Micro-Expression Eye States ('proud', 'panicked', 'curious', 'embarrassed', 'mischievous')
    if (st.mood === 'proud') {
      // Confident triumphant closed-happy curved eyelids with subtle cheek glow
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 13.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 32, eyeY + 6);
      ctx.quadraticCurveTo(cx, eyeY - 22, cx + 32, eyeY + 6);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(120, 62, 36, 0.22)';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(cx - 22, eyeY + 19);
      ctx.quadraticCurveTo(cx, eyeY + 10, cx + 22, eyeY + 19);
      ctx.stroke();
      drawFeminineLashes(cx, isRight, eyeY + 6, 26);
      return;
    }

    if (st.mood === 'panicked') {
      // Hyper-wide panicked sclera + tiny trembling pinprick pupil + stress ring!
      drawRealisticEye(cx, isRight, {
        rx: 36,
        ry: 44,
        irisR: 10.5,
        pupilR: 5.2,
        watery: true,
        stressRing: true,
      });
      return;
    }

    if (st.mood === 'curious') {
      // Alert intrigued asymmetrical eyes (one slightly wider, engaged gaze!)
      drawRealisticEye(cx, isRight, {
        rx: 30,
        ry: Math.max(7, (isRight ? 38 : 31) * (1 - closedAmt * 0.82)),
        irisR: 20,
        pupilR: 11.5,
        topLidCut: isRight ? 0.02 : 0.18,
        bottomLidLift: 0.08,
      });
      return;
    }

    if (st.mood === 'embarrassed') {
      // Shy glancing eyes with warm raised lower cheek lid!
      drawRealisticEye(cx, isRight, {
        rx: 29,
        ry: Math.max(7, 30 * (1 - closedAmt * 0.82)),
        irisR: 18,
        pupilR: 10.5,
        topLidCut: 0.16,
        topLidTilt: isRight ? 0.14 : -0.14,
        bottomLidLift: 0.28,
        pxOffset: 7,
      });
      return;
    }

    if (st.mood === 'mischievous') {
      // Sly half-lidded asymmetrical playful schemer eyes!
      drawRealisticEye(cx, isRight, {
        rx: 30,
        ry: Math.max(7, 29 * (1 - closedAmt * 0.82)),
        irisR: 17.5,
        pupilR: 10,
        topLidCut: isRight ? 0.28 : 0.4,
        topLidTilt: isRight ? -0.2 : 0.2,
        bottomLidLift: 0.24,
        pxOffset: 5,
      });
      return;
    }

    // Default expressive realistic eyes: happy, chill, smug, deadpan, neutral
    const isHappy = st.mood === 'happy';
    drawRealisticEye(cx, isRight, {
      rx: st.feminine ? 29 : 28,
      ry: Math.max(6, (st.feminine ? 34 : 33) * (1 - closedAmt * 0.85)),
      irisR: st.feminine ? 20 : 19,
      pupilR: st.feminine ? 11.5 : 11,
      topLidCut: st.mood === 'deadpan' ? 0.36 : st.mood === 'smug' ? (isRight ? 0.2 : 0.34) : st.mood === 'chill' ? 0.22 : 0.04,
      topLidTilt: st.mood === 'smug' ? (isRight ? -0.1 : 0.08) : 0,
      bottomLidLift: isHappy ? 0.24 : st.mood === 'smug' ? 0.12 : 0,
    });
  };

  drawEye(leftX, false);
  drawEye(rightX, true);

  // Engine V21: Articulated Tapered Organic Eyebrows with subtle live asymmetry & speech micro-bounce!
  const speakLift = open * 7.5 + Math.sin(sp * 0.7) * open * 3.0;
  const microAsymL = Math.sin(t * 1.7) * 1.4;
  const microAsymR = Math.cos(t * 1.4 + 0.9) * 1.6;
  const drawPairBrows = (
    yInnerL: number,
    yMidL: number,
    yOutL: number,
    yInnerR: number,
    yMidR: number,
    yOutR: number,
    tIn = 14,
    tOut = 7,
  ) => {
    const tf = st.feminine ? 0.68 : 1.0;
    drawTaperedBrow(
      ctx,
      leftX + 34,
      yInnerL - speakLift + microAsymL,
      leftX,
      yMidL - speakLift + microAsymL,
      leftX - 36,
      yOutL - speakLift + microAsymL,
      tIn * tf,
      tOut * tf,
      browColor,
    );
    drawTaperedBrow(
      ctx,
      rightX - 34,
      yInnerR - speakLift + microAsymR,
      rightX,
      yMidR - speakLift + microAsymR,
      rightX + 36,
      yOutR - speakLift + microAsymR,
      tIn * tf,
      tOut * tf,
      browColor,
    );
  };

  if (st.mood === 'angry' || st.mood === 'screaming' || st.mood === 'scheming' || st.mood === 'fireRage') {
    drawPairBrows(170, 152, 138, 170, 152, 138, 16, 8);
    // Glabellar angry vertical furrow creases between eyebrows!
    ctx.strokeStyle = 'rgba(110, 48, 28, 0.42)';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(246, 152);
    ctx.lineTo(249, 176);
    ctx.moveTo(266, 152);
    ctx.lineTo(263, 176);
    ctx.stroke();
  } else if (st.mood === 'sad' || st.mood === 'crying' || st.mood === 'worried') {
    drawPairBrows(134, 150, 168, 134, 150, 168, 13, 7);
    // Worried inner-brow tension crease
    ctx.strokeStyle = 'rgba(110, 58, 36, 0.28)';
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(234, 146);
    ctx.quadraticCurveTo(256, 138, 278, 146);
    ctx.stroke();
  } else if (st.mood === 'shocked' || st.mood === 'terrified' || st.mood === 'panicked') {
    drawPairBrows(124, 110, 132, 124, 110, 132, 13, 7);
    // Forehead surprise/panic tension arcs
    ctx.strokeStyle = 'rgba(110, 58, 36, 0.26)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(202, 98);
    ctx.quadraticCurveTo(256, 88, 310, 98);
    if (st.mood === 'panicked') {
      ctx.moveTo(214, 112);
      ctx.quadraticCurveTo(256, 104, 298, 112);
    }
    ctx.stroke();
  } else if (st.mood === 'curious') {
    // Expressive intrigued single high arch brow!
    drawPairBrows(152, 144, 148, 136, 112, 130, 13, 6.5);
  } else if (st.mood === 'embarrassed') {
    // Up-tilted sheepish worried-cute brows
    drawPairBrows(134, 144, 158, 134, 144, 158, 12, 6);
  } else if (st.mood === 'proud') {
    // High confident celebratory brows
    drawPairBrows(136, 122, 138, 136, 122, 138, 13.5, 7);
  } else if (st.mood === 'mischievous') {
    // Sly asymmetric arched-inner brows
    drawPairBrows(164, 148, 142, 156, 132, 144, 14.5, 7.5);
  } else if (st.mood === 'smug' || st.mood === 'sideEye' || st.mood === 'sus') {
    // Iconic asymmetric cocked skeptic / Rock eyebrow!
    const susBoost = st.mood === 'sus' ? -18 : 0;
    drawPairBrows(160, 154, 156, 142 + susBoost, 122 + susBoost, 138 + susBoost, 15, 8);
  } else if (st.mood === 'disgusted') {
    drawPairBrows(164, 156, 150, 152, 140, 148, 15, 7);
    // Nose-bridge scrunch creases!
    ctx.strokeStyle = 'rgba(110, 52, 32, 0.34)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(240, 232);
    ctx.quadraticCurveTo(256, 224, 272, 232);
    ctx.moveTo(244, 242);
    ctx.quadraticCurveTo(256, 236, 268, 242);
    ctx.stroke();
  } else if (st.mood === 'sigmaMewing') {
    drawPairBrows(170, 162, 156, 170, 162, 156, 16, 9);
  } else if (st.mood === 'exhausted' || st.mood === 'deadpan') {
    drawPairBrows(160, 158, 162, 160, 158, 162, 13, 7);
  } else if (st.mood === 'chill') {
    drawPairBrows(152, 144, 152, 148, 136, 148, 12, 6);
  } else {
    // happy / laugh / neutral / derpy / etc.
    drawPairBrows(146, 134, 148, 146, 134, 148, 12, 6.5);
  }

  // Animated glistening nervous temple sweat drop on worried / terrified / embarrassed / panicked
  if (
    st.mood === 'worried' ||
    st.mood === 'terrified' ||
    st.mood === 'embarrassed' ||
    st.mood === 'panicked'
  ) {
    const dropY = 148 + ((t * 28) % 34);
    const dropAlpha = 1 - ((t * 28) % 34) / 38;
    ctx.save();
    ctx.fillStyle = `rgba(125, 211, 252, ${0.88 * dropAlpha})`;
    ctx.strokeStyle = `rgba(2, 132, 199, ${0.75 * dropAlpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(418, dropY - 18);
    ctx.quadraticCurveTo(432, dropY + 4, 418, dropY + 14);
    ctx.quadraticCurveTo(404, dropY + 4, 418, dropY - 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = `rgba(255,255,255,${0.9 * dropAlpha})`;
    ctx.beginPath();
    ctx.ellipse(414, dropY + 2, 3.2, 5.2, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // =========================================================================
  // Engine V19: Realistic Phoneme-Varied Mouth & 3D Lip / Teeth / Tongue Shading
  // =========================================================================
  const mouthY = 308 + trembleY;

  /** Subtle curved chin shadow beneath lower lip for real 3D face depth */
  const drawChinShadow = (yPos: number, w = 32) => {
    ctx.strokeStyle = 'rgba(115, 58, 34, 0.18)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256 - w * 0.5, yPos);
    ctx.quadraticCurveTo(256, yPos + 7, 256 + w * 0.5, yPos);
    ctx.stroke();
  };

  /** Full 3D-shaded open mouth cavity with upper teeth arc, throat depth & sculpted tongue */
  const drawOpen3DMouth = (
    mw: number,
    mh: number,
    showLowerTeeth = false,
    invertedSad = false,
  ) => {
    ctx.save();
    const mouthPath = new Path2D();
    if (invertedSad) {
      mouthPath.moveTo(256 - mw, mouthY + mh * 0.45);
      mouthPath.quadraticCurveTo(256, mouthY - mh * 0.85, 256 + mw, mouthY + mh * 0.45);
      mouthPath.quadraticCurveTo(256, mouthY + mh * 0.85, 256 - mw, mouthY + mh * 0.45);
    } else {
      mouthPath.moveTo(256 - mw, mouthY - 10);
      mouthPath.quadraticCurveTo(256, mouthY - 16, 256 + mw, mouthY - 10);
      mouthPath.quadraticCurveTo(256 + mw * 0.96, mouthY + mh, 256, mouthY + mh);
      mouthPath.quadraticCurveTo(256 - mw * 0.96, mouthY + mh, 256 - mw, mouthY - 10);
    }
    mouthPath.closePath();

    // Deep 3D oral cavity gradient (dark throat -> rich crimson)
    const cavGrad = ctx.createLinearGradient(256, mouthY - 14, 256, mouthY + mh);
    cavGrad.addColorStop(0, '#3b090e');
    cavGrad.addColorStop(0.45, '#7f1d1d');
    cavGrad.addColorStop(1, '#991b1b');
    ctx.fillStyle = cavGrad;
    ctx.fill(mouthPath);

    ctx.save();
    ctx.clip(mouthPath);

    // Sculpted moist pink tongue with specular highlight
    const tGrad = ctx.createRadialGradient(256, mouthY + mh * 0.62, 4, 256, mouthY + mh * 0.72, mw * 0.68);
    tGrad.addColorStop(0, '#fb7185');
    tGrad.addColorStop(0.7, '#e11d48');
    tGrad.addColorStop(1, '#9f1239');
    ctx.fillStyle = tGrad;
    ctx.beginPath();
    ctx.ellipse(256, mouthY + mh * 0.72, mw * 0.62, Math.max(12, mh * 0.42), 0, 0, Math.PI * 2);
    ctx.fill();
    // Moist highlight on tongue
    ctx.fillStyle = 'rgba(255, 228, 230, 0.36)';
    ctx.beginPath();
    ctx.ellipse(248, mouthY + mh * 0.58, mw * 0.24, Math.max(4, mh * 0.1), -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Crisp upper white teeth row
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(256 - mw * 0.88, mouthY - 18, mw * 1.76, Math.min(20, mh * 0.34 + 6), 6);
    ctx.fill();
    // Subtle gum/tooth shadow line
    ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.fillRect(256 - mw * 0.88, mouthY - 18 + Math.min(18, mh * 0.34 + 4), mw * 1.76, 3);

    if (showLowerTeeth) {
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.roundRect(256 - mw * 0.64, mouthY + mh - 12, mw * 1.28, 14, 5);
      ctx.fill();
    }
    ctx.restore();

    // Clean dark lip rim outline strictly along outer mouthPath!
    ctx.strokeStyle = st.feminine ? '#881337' : '#111827';
    ctx.lineWidth = st.feminine ? 8.5 : 9.5;
    ctx.lineJoin = 'round';
    ctx.stroke(mouthPath);
    ctx.restore();

    drawChinShadow(mouthY + mh + 18, mw * 0.9);
  };

  if (st.mood === 'cursedSmile') {
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(146, mouthY - 10);
    ctx.quadraticCurveTo(256, mouthY + 86, 366, mouthY - 10);
    ctx.quadraticCurveTo(256, mouthY + 14, 146, mouthY - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 6;
    for (const tx of [192, 224, 256, 288, 320]) {
      ctx.beginPath();
      ctx.moveTo(tx, mouthY + 2);
      ctx.lineTo(tx, mouthY + 38);
      ctx.stroke();
    }
  } else if (st.mood === 'screaming') {
    const pulse = Math.sin(t * 36) * 5;
    drawOpen3DMouth(74 + pulse, 72 + open * 16, true, false);
  } else if (st.mood === 'terrified') {
    drawOpen3DMouth(42 + open * 18, 52 + open * 18, true, true);
  } else if (st.mood === 'lowkeyStoned') {
    // Signature @lowkey_turkish ultra-deadpan tiny flat mouth (barely opens when talking!)
    if (open > 0.25) {
      drawOpen3DMouth(22, 14 + open * 12, false, false);
    } else {
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(232, mouthY + 8);
      ctx.lineTo(280, mouthY + 8);
      ctx.stroke();
    }
  } else if (st.mood === 'lowkeyManic') {
    // Wide unhinged manic grin!
    drawOpen3DMouth(48, 36 + open * 12, true, false);
  } else if (st.mood === 'thousandYardStare') {
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(222, mouthY + 10);
    ctx.lineTo(290, mouthY + 10);
    ctx.stroke();
    drawChinShadow(mouthY + 28, 36);
  } else if (st.mood === 'sigmaMewing') {
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 11.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(208, mouthY + 6);
    ctx.quadraticCurveTo(268, mouthY + 16, 314, mouthY - 16);
    ctx.stroke();
    drawChinShadow(mouthY + 26, 40);
  } else if (st.mood === 'brainLoading') {
    drawOpen3DMouth(22, 30, false, false);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(274, mouthY + 46, 6.5, 13, 0.15, 0, Math.PI * 2);
    ctx.fill();
  } else if (st.mood === 'derpy' && open <= 0.18) {
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(192, mouthY + 2);
    ctx.quadraticCurveTo(252, mouthY + 32, 322, mouthY - 8);
    ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.ellipse(294, mouthY + 28, 22, 26, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(291, mouthY + 12);
    ctx.lineTo(297, mouthY + 36);
    ctx.stroke();
  } else if (st.mood === 'laugh' || open > 0.14) {
    // Engine V21 True Multi-Phoneme Viseme Speech Synthesis (cycles naturally across A / O / E / F-V!)
    const isDistress = st.mood === 'crying' || st.mood === 'sad' || st.mood === 'worried' || st.mood === 'panicked';
    const visemeSlot = Math.abs(Math.floor(sp * 0.95)) % 5;

    if (st.mood !== 'laugh' && !isDistress && visemeSlot === 1 && open > 0.22 && open < 0.72) {
      // Viseme O / U: Pursed rounded O-shape lips with soft inner highlight!
      const rX = 18 + open * 16;
      const rY = 20 + open * 22;
      ctx.save();
      const oGrad = ctx.createRadialGradient(256, mouthY + 8, 4, 256, mouthY + 12, rY * 1.1);
      oGrad.addColorStop(0, '#3b090e');
      oGrad.addColorStop(0.7, '#7f1d1d');
      oGrad.addColorStop(1, '#991b1b');
      ctx.fillStyle = oGrad;
      ctx.strokeStyle = st.feminine ? '#881337' : '#111827';
      ctx.lineWidth = 9.5;
      ctx.beginPath();
      ctx.ellipse(256, mouthY + 12, rX, rY, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tiny lower lip specular highlight
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath();
      ctx.ellipse(250, mouthY + 12 + rY + 5, rX * 0.45, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawChinShadow(mouthY + rY + 26, rX * 1.2);
    } else if (st.mood !== 'laugh' && !isDistress && visemeSlot === 3 && open < 0.55) {
      // Viseme F / V: Crisp white upper teeth resting gently on curved lower lip!
      const fw = 34 + open * 18;
      ctx.save();
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = st.feminine ? '#881337' : '#111827';
      ctx.lineWidth = 8;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.roundRect(256 - fw, mouthY - 4, fw * 2, 18, 6);
      ctx.fill();
      ctx.stroke();
      // Gently tucked lower lip curve under teeth
      ctx.strokeStyle = st.feminine ? '#be123c' : '#111827';
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(256 - fw * 0.85, mouthY + 15);
      ctx.quadraticCurveTo(256, mouthY + 26, 256 + fw * 0.85, mouthY + 15);
      ctx.stroke();
      ctx.restore();
      drawChinShadow(mouthY + 34, fw * 0.9);
    } else {
      // Viseme A / E / Laugh: Full 3D oral cavity with dynamic width/height phoneme modulation!
      const isWideE = visemeSlot === 2 && st.mood !== 'laugh';
      const phonemeWave = Math.sin(sp);
      const wideBias = st.mood === 'laugh' ? 1.18 : isWideE ? 1.22 : 0.92 + phonemeWave * 0.18;
      const tallBias = st.mood === 'laugh' ? 1.06 : isWideE ? 0.68 : 0.95 - phonemeWave * 0.14;
      const mw = (st.mood === 'laugh' ? 68 : 34 + open * 34) * wideBias;
      const mh = (st.mood === 'laugh' ? Math.max(52, 46 + open * 24) : 20 + open * 44) * tallBias;
      drawOpen3DMouth(mw, mh, st.mood === 'angry' || isWideE, isDistress);
    }
  } else if (open > 0.05 && open <= 0.14) {
    // Engine V21 Viseme M / B / P: Expressive pressed closed lip-pinch on syllable troughs!
    ctx.strokeStyle = st.feminine ? '#be123c' : '#111827';
    ctx.lineWidth = 11.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(212, mouthY + 8);
    ctx.quadraticCurveTo(256, mouthY + 14, 300, mouthY + 8);
    ctx.stroke();
    drawChinShadow(mouthY + 26, 34);
  } else if (st.mood === 'panicked') {
    drawOpen3DMouth(48, 56, true, true);
  } else if (st.mood === 'curious') {
    // Intrigued slight asymmetric smile
    ctx.strokeStyle = st.feminine ? '#be123c' : '#111827';
    ctx.lineWidth = 10.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(222, mouthY + 10);
    ctx.quadraticCurveTo(260, mouthY + 18, 294, mouthY - 2);
    ctx.stroke();
    drawChinShadow(mouthY + 28, 32);
  } else if (st.mood === 'embarrassed') {
    // Sheepish wavy shy grin
    ctx.strokeStyle = st.feminine ? '#be123c' : '#111827';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(208, mouthY + 8);
    ctx.bezierCurveTo(226, mouthY + 22, 242, mouthY + 2, 256, mouthY + 14);
    ctx.bezierCurveTo(270, mouthY + 24, 286, mouthY + 4, 304, mouthY + 8);
    ctx.stroke();
    drawChinShadow(mouthY + 30, 38);
  } else if (st.mood === 'proud') {
    // Broad beaming triumphant D-smile with gleaming white teeth!
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 8.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(196, mouthY - 4);
    ctx.quadraticCurveTo(256, mouthY + 6, 316, mouthY - 4);
    ctx.quadraticCurveTo(304, mouthY + 44, 256, mouthY + 44);
    ctx.quadraticCurveTo(208, mouthY + 44, 196, mouthY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawChinShadow(mouthY + 56, 44);
  } else if (st.mood === 'mischievous') {
    // Sly sharp corner smirk with subtle playful canine/tooth glint!
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 10.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(202, mouthY + 10);
    ctx.quadraticCurveTo(266, mouthY + 24, 316, mouthY - 12);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(286, mouthY + 2);
    ctx.lineTo(298, mouthY - 4);
    ctx.lineTo(296, mouthY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawChinShadow(mouthY + 30, 38);
  } else if (st.mood === 'crying') {
    // Quivering tragic downturned crying mouth
    const q = Math.sin(t * 28) * 3.5;
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 11.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(206, mouthY + 24 + q);
    ctx.quadraticCurveTo(256, mouthY - 12 - q, 306, mouthY + 24 + q);
    ctx.stroke();
    drawChinShadow(mouthY + 34, 42);
  } else if (st.mood === 'worried') {
    // Nervous wavy tense lip
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 10.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(212, mouthY + 14);
    ctx.bezierCurveTo(232, mouthY + 2, 246, mouthY + 20, 256, mouthY + 10);
    ctx.bezierCurveTo(266, mouthY + 2, 282, mouthY + 20, 300, mouthY + 12);
    ctx.stroke();
    drawChinShadow(mouthY + 30, 38);
  } else if (st.mood === 'disgusted') {
    // Crooked disgusted sneer showing a hint of upper teeth
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 9.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(206, mouthY + 16);
    ctx.quadraticCurveTo(248, mouthY - 14, 304, mouthY + 6);
    ctx.quadraticCurveTo(254, mouthY + 18, 206, mouthY + 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawChinShadow(mouthY + 32, 38);
  } else if (st.mood === 'scheming') {
    // Wicked wide toothy smirk
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(192, mouthY + 8);
    ctx.quadraticCurveTo(264, mouthY + 34, 326, mouthY - 14);
    ctx.quadraticCurveTo(262, mouthY + 8, 192, mouthY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (st.mood === 'sideEye') {
    // Iconic unimpressed off-center flat mouth
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 10.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(222, mouthY + 10);
    ctx.quadraticCurveTo(262, mouthY + 12, 294, mouthY + 4);
    ctx.stroke();
    drawChinShadow(mouthY + 26, 30);
  } else if (st.mood === 'exhausted') {
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(220, mouthY + 12);
    ctx.quadraticCurveTo(256, mouthY + 4, 292, mouthY + 14);
    ctx.stroke();
    drawChinShadow(mouthY + 28, 34);
  } else if (st.mood === 'hype' || st.mood === 'heartEyes') {
    // Ecstatic wide beaming D-grin for hype / heartEyes!
    const grinW = st.mood === 'hype' ? 54 : 44;
    const grinH = st.mood === 'hype' ? 38 : 28;
    ctx.fillStyle = '#3b0a14';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(256 - grinW, mouthY - 4);
    ctx.quadraticCurveTo(256, mouthY + 4, 256 + grinW, mouthY - 4);
    ctx.quadraticCurveTo(256 + grinW * 0.78, mouthY + grinH + 14, 256, mouthY + grinH + 14);
    ctx.quadraticCurveTo(256 - grinW * 0.78, mouthY + grinH + 14, 256 - grinW, mouthY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crisp gleaming white upper teeth bar
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(256 - grinW * 0.76, mouthY - 2, grinW * 1.52, 14, 5);
    ctx.fill();
    // Rosy sculpted tongue
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.ellipse(256, mouthY + grinH + 2, grinW * 0.44, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    drawChinShadow(mouthY + grinH + 26, 40);
  } else if (st.mood === 'fireRage') {
    // Intense gritted-teeth rage grimace!
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.roundRect(204, mouthY - 4, 104, 34, 10);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3.5;
    for (let tx = 224; tx <= 288; tx += 16) {
      ctx.beginPath();
      ctx.moveTo(tx, mouthY - 2);
      ctx.lineTo(tx, mouthY + 28);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(206, mouthY + 13);
    ctx.lineTo(306, mouthY + 13);
    ctx.stroke();
    drawChinShadow(mouthY + 42, 42);
  } else if (st.mood === 'sus') {
    // Tight wry suspicious smirk
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(222, mouthY + 12);
    ctx.quadraticCurveTo(260, mouthY + 14, 294, mouthY + 2);
    ctx.stroke();
    drawChinShadow(mouthY + 28, 32);
  } else if (st.mood === 'happy' || st.mood === 'smug' || st.mood === 'chill') {
    if (st.feminine) {
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.ellipse(256, mouthY + 11, 36, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.48)';
      ctx.beginPath();
      ctx.ellipse(244, mouthY + 7, 11, 3.8, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = st.feminine ? '#be123c' : '#111827';
    ctx.lineWidth = st.feminine ? 9.5 : 11.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (st.mood === 'smug' || st.mood === 'chill') {
      ctx.moveTo(212, mouthY + 6);
      ctx.quadraticCurveTo(264, mouthY + 18, 304, mouthY - 8);
    } else {
      ctx.moveTo(204, mouthY - 4);
      ctx.quadraticCurveTo(256, mouthY + 34, 308, mouthY - 4);
    }
    ctx.stroke();
    drawChinShadow(mouthY + 28, 40);
  } else if (st.mood === 'shocked') {
    drawOpen3DMouth(24, 34, false, false);
  } else if (st.mood === 'sad' || st.mood === 'angry') {
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 11.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(210, mouthY + 20);
    ctx.quadraticCurveTo(256, mouthY - 12, 302, mouthY + 20);
    ctx.stroke();
    drawChinShadow(mouthY + 32, 38);
  } else {
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(218, mouthY + 6);
    ctx.lineTo(294, mouthY + 6);
    ctx.stroke();
    drawChinShadow(mouthY + 24, 34);
  }

  ctx.restore();
}

/**
 * Engine V20 Ultra-Sharp 2048x2048 4x-Retina Curved Face Decal Mesh:
 * Wraps smoothly around the beveled modern Roblox head with 16x anisotropic filtering,
 * trilinear mipmaps, and crisp tone-mapped clarity even in extreme close-ups!
 */
export function buildModernCurvedFaceMesh(): ModernFaceRigHandle {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  // Front cylindrical arc spanning ~106 degrees centered on +Z for generous expressive Roblox face proportions
  const arcAngle = Math.PI * 0.59;
  const geom = new THREE.CylinderGeometry(
    0.638,
    0.638,
    1.04,
    36,
    1,
    true,
    -arcAngle / 2,
    arcAngle,
  );

  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
  });

  const mesh = new THREE.Mesh(geom, mat);
  mesh.name = 'ModernCurvedFaceMesh';
  mesh.renderOrder = 12;

  return {mesh, ctx, texture};
}
