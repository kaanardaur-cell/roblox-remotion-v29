import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * Engine V24 Custom GLSL Cinema Optics, Whip-Pan Motion Blur & Crash-Zoom Shader:
 * - Real 9-tap Directional Whip-Pan Motion Blur (for seamless Zack D. Films / viral Blender transitions!)
 * - Real 9-tap Radial Crash-Zoom Speed Blur (for punch-ins, macro reveals & heavy impact hits!)
 * - 4-tap local Unsharp Clarity (razor-crisp eyes, edges & jerseys on mobile 9:16 screens)
 * - Radial edge chromatic aberration (subtle lens optics + impact surge)
 * - Filmic warm-highlight / cool-shadow split-tone & clean vignette
 */
const CinemaOpticsShaderV24 = {
  uniforms: {
    tDiffuse: {value: null},
    uResolution: {value: new THREE.Vector2(1080, 1920)},
    uMotionBlur: {value: new THREE.Vector2(0, 0)},
    uZoomBlur: {value: 0.0},
    uSaturation: {value: 1.15},
    uContrast: {value: 1.06},
    uBrightness: {value: 0.005},
    uSharpen: {value: 0.24},
    uVignette: {value: 0.15},
    uWarmth: {value: 0.026},
    uChromatic: {value: 0.0009},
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
    uniform vec2 uMotionBlur;
    uniform float uZoomBlur;
    uniform float uSaturation;
    uniform float uContrast;
    uniform float uBrightness;
    uniform float uSharpen;
    uniform float uVignette;
    uniform float uWarmth;
    uniform float uChromatic;
    varying vec2 vUv;

    void main() {
      vec2 texel = 1.0 / uResolution;
      vec2 centered = vUv - 0.5;
      float dist = dot(centered, centered);

      vec4 base = texture2D(tDiffuse, vUv);
      vec3 c = base.rgb;

      // 1. Real 9-tap Directional Whip-Pan Motion Blur + Radial Crash-Zoom Blur!
      float mbLen = length(uMotionBlur);
      if (mbLen > 0.0005 || uZoomBlur > 0.0005) {
        vec2 blurDir = uMotionBlur + centered * uZoomBlur;
        vec3 acc = vec3(0.0);
        float wSum = 0.0;
        for (int i = -4; i <= 4; i++) {
          float fi = float(i) / 4.0;
          float w = 1.0 - abs(fi) * 0.55;
          vec2 sampleUv = clamp(vUv + blurDir * fi, vec2(0.001), vec2(0.999));
          acc += texture2D(tDiffuse, sampleUv).rgb * w;
          wSum += w;
        }
        c = acc / wSum;
      } else {
        // 2. Subtle edge-weighted optical chromatic aberration (zero center blur!)
        if (uChromatic > 0.0001) {
          vec2 caOffset = centered * dist * uChromatic * 4.0;
          float r = texture2D(tDiffuse, clamp(vUv + caOffset, 0.0, 1.0)).r;
          float b = texture2D(tDiffuse, clamp(vUv - caOffset, 0.0, 1.0)).b;
          c = vec3(r, c.g, b);
        }

        // 3. 4-tap unsharp mask for razor-crisp Pixar/Blender clarity
        if (uSharpen > 0.001) {
          vec3 n = texture2D(tDiffuse, vUv + vec2(0.0, texel.y)).rgb;
          vec3 s = texture2D(tDiffuse, vUv - vec2(0.0, texel.y)).rgb;
          vec3 e = texture2D(tDiffuse, vUv + vec2(texel.x, 0.0)).rgb;
          vec3 w = texture2D(tDiffuse, vUv - vec2(texel.x, 0.0)).rgb;
          vec3 blur = (n + s + e + w) * 0.25;
          c = c + (c - blur) * uSharpen;
        }
      }

      // 4. Vibrant viral saturation boost
      float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(luma), c, uSaturation);

      // 5. Clean filmic S-curve contrast + warm highlight / cool shadow split-tone
      c = (c - 0.5) * uContrast + 0.5 + uBrightness;
      float hiMask = smoothstep(0.46, 1.0, luma);
      float loMask = 1.0 - smoothstep(0.0, 0.42, luma);
      c += vec3(uWarmth, uWarmth * 0.45, -uWarmth * 0.28) * hiMask;
      c += vec3(-uWarmth * 0.22, -uWarmth * 0.04, uWarmth * 0.34) * loMask;

      // 6. Delicate optical framing vignette
      c *= 1.0 - smoothstep(0.18, 0.78, dist) * uVignette;

      gl_FragColor = vec4(clamp(c, 0.0, 1.0), base.a);
    }
  `,
};

export interface CinemaPipelineV24Props {
  /** Real GPU Contact Ambient Occlusion (GTAOPass) */
  enableAO?: boolean;
  aoIntensity?: number;
  aoRadius?: number;
  /** Controlled HDR Bloom (default threshold 1.20 prevents blown-out white floors!) */
  bloomStrength?: number;
  bloomThreshold?: number;
  bloomRadius?: number;
  /** Real-time directional whip-pan motion blur vector (driven automatically by CinemaDirectorV24!) */
  motionBlur?: [number, number];
  /** Real-time radial crash-zoom speed blur (0..0.14, driven by CinemaDirectorV24 & impact hits!) */
  zoomBlur?: number;
  saturation?: number;
  contrast?: number;
  sharpen?: number;
  vignette?: number;
  warmth?: number;
  chromatic?: number;
}

/**
 * Engine V24 GPU Cinema Post-Processing & Transition Optics Pipeline:
 * 4x MSAA HDR RenderTarget -> RenderPass -> Optional GTAOPass -> Safe UnrealBloomPass ->
 * OutputPass -> CinemaOpticsShaderV24 (Whip-Pan Blur + Crash-Zoom Blur + Unsharp Clarity + Split-Tone)
 */
export const CinemaPipelineV24: React.FC<CinemaPipelineV24Props> = ({
  enableAO = true,
  aoIntensity = 0.36,
  aoRadius = 0.4,
  bloomStrength = 0.2,
  bloomThreshold = 1.2,
  bloomRadius = 0.42,
  motionBlur = [0, 0],
  zoomBlur = 0,
  saturation = 1.15,
  contrast = 1.06,
  sharpen = 0.24,
  vignette = 0.15,
  warmth = 0.026,
  chromatic = 0.0009,
}) => {
  const {gl, scene, camera, size} = useThree();

  const pipeline = useMemo(() => {
    const w = Math.max(1, size.width);
    const h = Math.max(1, size.height);
    const rt = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.HalfFloatType,
      samples: 4,
    });
    const composer = new EffectComposer(gl, rt);
    composer.setSize(w, h);
    composer.setPixelRatio(1);

    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    let gtaoPass: GTAOPass | null = null;
    if (enableAO) {
      gtaoPass = new GTAOPass(scene, camera, w, h);
      gtaoPass.output = GTAOPass.OUTPUT.Default;
      gtaoPass.blendIntensity = aoIntensity;
      gtaoPass.updateGtaoMaterial({
        radius: aoRadius,
        distanceExponent: 1.8,
        thickness: 1.0,
        scale: 1.0,
        samples: 12,
        distanceFallOff: 1.0,
      });
      composer.addPass(gtaoPass);
    }

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(w, h),
      bloomStrength,
      bloomRadius,
      bloomThreshold,
    );
    composer.addPass(bloomPass);

    const outputPass = new OutputPass();
    composer.addPass(outputPass);

    const opticsPass = new ShaderPass(CinemaOpticsShaderV24);
    opticsPass.uniforms.uResolution.value.set(w, h);
    composer.addPass(opticsPass);

    return {composer, rt, gtaoPass, bloomPass, opticsPass};
  }, [gl, scene, camera, size.width, size.height, enableAO]);

  useEffect(() => {
    const {gtaoPass, bloomPass, opticsPass} = pipeline;
    if (gtaoPass) {
      gtaoPass.blendIntensity = aoIntensity;
    }
    bloomPass.strength = bloomStrength;
    bloomPass.threshold = bloomThreshold;
    bloomPass.radius = bloomRadius;

    opticsPass.uniforms.uMotionBlur.value.set(motionBlur[0], motionBlur[1]);
    opticsPass.uniforms.uZoomBlur.value = zoomBlur;
    opticsPass.uniforms.uSaturation.value = saturation;
    opticsPass.uniforms.uContrast.value = contrast;
    opticsPass.uniforms.uSharpen.value = sharpen;
    opticsPass.uniforms.uVignette.value = vignette;
    opticsPass.uniforms.uWarmth.value = warmth;
    opticsPass.uniforms.uChromatic.value = chromatic;
  }, [
    pipeline,
    aoIntensity,
    bloomStrength,
    bloomThreshold,
    bloomRadius,
    motionBlur,
    zoomBlur,
    saturation,
    contrast,
    sharpen,
    vignette,
    warmth,
    chromatic,
  ]);

  useEffect(() => {
    return () => {
      pipeline.rt.dispose();
      pipeline.gtaoPass?.dispose();
      pipeline.bloomPass.dispose();
      pipeline.composer.dispose();
    };
  }, [pipeline]);

  useFrame(() => {
    pipeline.composer.render();
  }, 1);

  return null;
};
