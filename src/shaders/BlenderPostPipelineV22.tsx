import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * Engine V22 Custom GLSL Blender-Grade Color Grading & Crispness Shader:
 * - Subtle local micro-contrast sharpening (removes soft WebGL blur, pops edges like Blender Cycles/Eevee!)
 * - Vibrant cartoon-filmic saturation & clean S-curve contrast (rich shadows, zero milky washout!)
 * - Warm sunlit highlight tint + cool subtle shadow separation + gentle optical framing vignette
 */
const BlenderGradeShaderV22 = {
  uniforms: {
    tDiffuse: {value: null},
    uResolution: {value: new THREE.Vector2(1080, 1920)},
    uSaturation: {value: 1.18},
    uContrast: {value: 1.07},
    uBrightness: {value: 0.01},
    uSharpen: {value: 0.24},
    uVignette: {value: 0.16},
    uWarmth: {value: 0.035},
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uSaturation;
    uniform float uContrast;
    uniform float uBrightness;
    uniform float uSharpen;
    uniform float uVignette;
    uniform float uWarmth;
    varying vec2 vUv;

    void main() {
      vec2 texel = 1.0 / uResolution;
      vec4 base = texture2D(tDiffuse, vUv);
      vec3 c = base.rgb;

      // 1. Subtle 4-tap unsharp mask for razor-crisp Blender-like geometry & eye clarity
      if (uSharpen > 0.001) {
        vec3 n = texture2D(tDiffuse, vUv + vec2(0.0, texel.y)).rgb;
        vec3 s = texture2D(tDiffuse, vUv - vec2(0.0, texel.y)).rgb;
        vec3 e = texture2D(tDiffuse, vUv + vec2(texel.x, 0.0)).rgb;
        vec3 w = texture2D(tDiffuse, vUv - vec2(texel.x, 0.0)).rgb;
        vec3 blur = (n + s + e + w) * 0.25;
        c = c + (c - blur) * uSharpen;
      }

      // 2. Vibrant saturation boost (matches bright saturated Roblox Studio / Blender viral aesthetic)
      float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(luma), c, uSaturation);

      // 3. Clean filmic S-curve contrast & subtle warm sunlight bias in highlights
      c = (c - 0.5) * uContrast + 0.5 + uBrightness;
      float hiMask = smoothstep(0.45, 1.0, luma);
      c += vec3(uWarmth, uWarmth * 0.45, -uWarmth * 0.35) * hiMask;

      // 4. Delicate optical lens vignette
      vec2 centered = vUv - 0.5;
      float dist = dot(centered, centered);
      c *= 1.0 - smoothstep(0.18, 0.78, dist) * uVignette;

      gl_FragColor = vec4(clamp(c, 0.0, 1.0), base.a);
    }
  `,
};

export interface BlenderPostPipelineV22Props {
  /** HDR bloom strength (default 0.30 gives soft sunlit window & lantern glow without halo mud) */
  bloomStrength?: number;
  /** HDR bloom luminance threshold (default 0.86 — only bright sunlit windows/lights/speculars bloom!) */
  bloomThreshold?: number;
  bloomRadius?: number;
  saturation?: number;
  contrast?: number;
  sharpen?: number;
  vignette?: number;
  warmth?: number;
}

/**
 * Engine V22 Real GPU Post-Processing Pipeline for Remotion + Three.js:
 * - Multisampled HDR RenderTarget (samples: 4, HalfFloatType) -> razor-sharp anti-aliased edges!
 * - Real GPU UnrealBloomPass -> sunlit windows, warm house windows, lamps & hair catchlights genuinely glow!
 * - Custom BlenderGradeShaderV22 -> crisp unsharp-mask clarity, vibrant saturation & filmic contrast!
 * - OutputPass -> accurate ACESFilmic -> sRGB display encoding!
 */
export const BlenderPostPipelineV22: React.FC<BlenderPostPipelineV22Props> = ({
  bloomStrength = 0.28,
  bloomThreshold = 0.86,
  bloomRadius = 0.52,
  saturation = 1.18,
  contrast = 1.07,
  sharpen = 0.22,
  vignette = 0.14,
  warmth = 0.032,
}) => {
  const {gl, scene, camera, size} = useThree();

  const {composer, bloomPass, gradePass} = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(Math.max(1, size.width), Math.max(1, size.height), {
      type: THREE.HalfFloatType,
      samples: 4,
    });
    const comp = new EffectComposer(gl, rt);
    comp.setPixelRatio(gl.getPixelRatio());
    comp.setSize(size.width, size.height);

    const renderPass = new RenderPass(scene, camera);
    comp.addPass(renderPass);

    const bloom = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      bloomStrength,
      bloomRadius,
      bloomThreshold,
    );
    comp.addPass(bloom);

    const outputPass = new OutputPass();
    comp.addPass(outputPass);

    const grade = new ShaderPass(BlenderGradeShaderV22);
    grade.uniforms.uResolution.value.set(size.width, size.height);
    grade.uniforms.uSaturation.value = saturation;
    grade.uniforms.uContrast.value = contrast;
    grade.uniforms.uSharpen.value = sharpen;
    grade.uniforms.uVignette.value = vignette;
    grade.uniforms.uWarmth.value = warmth;
    comp.addPass(grade);

    return {composer: comp, bloomPass: bloom, gradePass: grade};
  }, [gl, scene, camera, size.width, size.height]);

  useEffect(() => {
    bloomPass.strength = bloomStrength;
    bloomPass.threshold = bloomThreshold;
    bloomPass.radius = bloomRadius;
    gradePass.uniforms.uSaturation.value = saturation;
    gradePass.uniforms.uContrast.value = contrast;
    gradePass.uniforms.uSharpen.value = sharpen;
    gradePass.uniforms.uVignette.value = vignette;
    gradePass.uniforms.uWarmth.value = warmth;
  }, [
    bloomPass,
    gradePass,
    bloomStrength,
    bloomThreshold,
    bloomRadius,
    saturation,
    contrast,
    sharpen,
    vignette,
    warmth,
  ]);

  useEffect(() => {
    return () => {
      composer.renderTarget1.dispose();
      composer.renderTarget2.dispose();
      composer.dispose();
    };
  }, [composer]);

  // Priority 1 takes over R3F's default render cleanly on every deterministic Remotion frame!
  useFrame(() => {
    composer.render();
  }, 1);

  return null;
};
