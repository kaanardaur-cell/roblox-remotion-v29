import * as THREE from 'three';

export type LiveFaceMood = 'happy' | 'angry' | 'shocked' | 'smug' | 'sad' | 'neutral';

export interface LiveFaceState {
  mood: LiveFaceMood;
  /** Eye look offset X (-1 left .. +1 right) */
  eyeX: number;
  /** Eye look offset Y (-1 down .. +1 up) */
  eyeY: number;
  /** Smooth eyelid closure (0 open .. 1 fully closed) */
  blink: number;
  /** Audio-driven mouth openness (0 closed .. 1 wide open) */
  mouthOpen: number;
  /** Optional single right-eye wink */
  winkRight?: boolean;
}

/**
 * Draws a crisp 512x512 stylized animated Roblox face onto a Canvas2D context:
 * moving pupils with glossy white eye-glints, smooth curved eyelids, expressive
 * eyebrows, blush cheeks, and phoneme-shaped talking mouths.
 */
export function drawProceduralLiveFace(ctx: CanvasRenderingContext2D, st: LiveFaceState): void {
  const W = 512;
  const H = 512;
  ctx.clearRect(0, 0, W, H);

  const eyeYBase = 212;
  const leftEyeX = 176;
  const rightEyeX = 336;
  const eyeRx = 34;
  const eyeRy = st.mood === 'shocked' ? 48 : st.mood === 'angry' ? 32 : 40;

  const lookDx = Math.max(-1, Math.min(1, st.eyeX)) * 12;
  const lookDy = Math.max(-1, Math.min(1, st.eyeY)) * -10;

  // Soft blush cheeks on happy / sad / shocked
  if (st.mood === 'happy' || st.mood === 'sad' || st.mood === 'shocked') {
    ctx.fillStyle = 'rgba(244, 114, 182, 0.28)';
    ctx.beginPath();
    ctx.ellipse(128, 286, 36, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(384, 286, 36, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw Left & Right Eyes
  const drawEye = (cx: number, isRight: boolean) => {
    const closedAmt = isRight && st.winkRight ? 1 : Math.max(0, Math.min(1, st.blink));
    if (closedAmt > 0.85) {
      // Crisp curved closed eyelid / wink
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (st.mood === 'happy') {
        ctx.arc(cx, eyeYBase + 8, 28, Math.PI * 1.12, Math.PI * 1.88);
      } else {
        ctx.moveTo(cx - 28, eyeYBase + 4);
        ctx.quadraticCurveTo(cx, eyeYBase + 16, cx + 28, eyeYBase + 4);
      }
      ctx.stroke();
      return;
    }

    const openRy = Math.max(6, eyeRy * (1 - closedAmt * 0.85));

    // White sclera
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(cx, eyeYBase, eyeRx, openRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pupil tracking lookDx / lookDy
    const pRx = st.mood === 'shocked' ? 11 : 17;
    const pRy = st.mood === 'shocked' ? 14 : Math.min(openRy * 0.72, 22);
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.ellipse(cx + lookDx, eyeYBase + lookDy, pRx, pRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glossy specular eye highlight (gives huge Pixar/alive spark!)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + lookDx - 6, eyeYBase + lookDy - 8, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + lookDx + 6, eyeYBase + lookDy + 7, 3.2, 0, Math.PI * 2);
    ctx.fill();
  };

  drawEye(leftEyeX, false);
  drawEye(rightEyeX, true);

  // Expressive Eyebrows
  ctx.strokeStyle = '#1e1b18';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  const drawBrow = (cx: number, isRight: boolean) => {
    const sign = isRight ? 1 : -1;
    let yOuter = 148;
    let yInner = 148;
    if (st.mood === 'angry') {
      yOuter = 136;
      yInner = 166;
    } else if (st.mood === 'shocked') {
      yOuter = 122;
      yInner = 114;
    } else if (st.mood === 'sad') {
      yOuter = 166;
      yInner = 136;
    } else if (st.mood === 'smug') {
      yOuter = isRight ? 126 : 156;
      yInner = isRight ? 142 : 152;
    } else if (st.mood === 'happy') {
      yOuter = 142;
      yInner = 134;
    }
    ctx.beginPath();
    ctx.moveTo(cx - sign * 30, yInner);
    ctx.quadraticCurveTo(cx, Math.min(yInner, yOuter) - 8, cx + sign * 34, yOuter);
    ctx.stroke();
  };
  drawBrow(leftEyeX, false);
  drawBrow(rightEyeX, true);

  // Phoneme-shaped Talking Mouth OR Mood Mouth
  const mouthY = 336;
  const open = Math.max(0, Math.min(1, st.mouthOpen));

  if (open > 0.05) {
    const mw = 44 + open * 38;
    const mh = 18 + open * 54;
    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(256, mouthY, mw, mh, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Upper teeth strip
    if (open > 0.25) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.rect(256 - mw * 0.65, mouthY - mh + 4, mw * 1.3, Math.min(16, mh * 0.4));
      ctx.fill();
    }
    // Red tongue
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(256, mouthY + mh * 0.45, mw * 0.58, mh * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (st.mood === 'happy') {
      ctx.moveTo(206, mouthY - 8);
      ctx.quadraticCurveTo(256, mouthY + 42, 306, mouthY - 8);
    } else if (st.mood === 'smug') {
      ctx.moveTo(214, mouthY + 4);
      ctx.quadraticCurveTo(266, mouthY + 18, 308, mouthY - 14);
    } else if (st.mood === 'angry' || st.mood === 'sad') {
      ctx.moveTo(214, mouthY + 18);
      ctx.quadraticCurveTo(256, mouthY - 18, 298, mouthY + 18);
    } else if (st.mood === 'shocked') {
      ctx.fillStyle = '#18181b';
      ctx.ellipse(256, mouthY + 4, 24, 34, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.moveTo(222, mouthY);
      ctx.lineTo(290, mouthY);
    }
    ctx.stroke();
  }
}

export interface LiveFaceRigHandle {
  mesh: THREE.Mesh;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
}

/**
 * Creates a reusable 512x512 CanvasTexture face plane mounted onto FaceMount.
 */
export function buildProceduralLiveFaceMesh(): LiveFaceRigHandle {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.94, 0.94),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      alphaTest: 0.02,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    }),
  );
  mesh.name = 'ProceduralLiveFaceMesh';
  mesh.position.set(0, 0, 0.028);
  mesh.renderOrder = 11;

  return {mesh, canvas, ctx, texture};
}
