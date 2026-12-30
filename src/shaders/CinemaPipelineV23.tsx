import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {BokehPass} from 'three/examples/jsm/postprocessing/BokehPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * Engine V23 Custom GLSL Cinema Color Grading, Clarity & Optical Chromatic Shader:
 * - 4-tap local unsharp mask (razor-sharp Blender Cycles/Eevee edge & eye clarity)
 * - Radial edge chromatic aberration (subtle cinema optics + impact-reactive surge)
 * - Vibrant Roblox-Pixar saturation, S-curve contrast, warm sunlight highlights & cool shadow depth
 * - Clean optical vignette
 */
const CinemaGradeShaderV23 = {
  uniforms: {
    tDiffuse: {value: null},
    uResolution: {value: new THREE.Vector2(1080, 1920)},
    uSaturation: {value: 1.16},
    uContrast: {value: 1.07},
    uBrightness: {value: 0.008},
    uSharpen: {value: 0.24},
    uVignette: {value: 0.16},
    uWarmth: {value: 0.032},
    uChromatic: {value: 0.0012},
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
    uniform float uChromatic;
    varying vec2 vUv;

    void main() {
      vec2 texel = 1.0 / uResolution;
      vec2 centered = vUv - 0.5;
      float dist = dot(centered, centered);

      // 1. Subtle edge-weighted optical chromatic aberration (zero blur at center!)
      vec4 base = texture2D(tDiffuse, vUv);
      vec3 c = base.rgb;
      if (uChromatic > 0.0001) {
        vec2 caOffset = centered * dist * uChromatic * 4.0;
        float r = texture2D(tDiffuse, vUv + caOffset).r;
        float b = texture2D(tDiffuse, vUv - caOffset).b;
        c = vec3(r, c.g, b);
      }

      // 2. 4-tap unsharp mask for razor-crisp Blender clarity
      if (uSharpen > 0.001) {
        vec3 n = texture2D(tDiffuse, vUv + vec2(0.0, texel.y)).rgb;
        vec3 s = texture2D(tDiffuse, vUv - vec2(0.0, texel.y)).rgb;
        vec3 e = texture2D(tDiffuse, vUv + vec2(texel.x, 0.0)).rgb;
        vec3 w = texture2D(tDiffuse, vUv - vec2(texel.x, 0.0)).rgb;
        vec3 blur = (n + s + e + w) * 0.25;
        c = c + (c - blur) * uSharpen;
      }

      // 3. Vibrant viral saturation boost
      float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(luma), c, uSaturation);

      // 4. Clean filmic S-curve contrast + warm highlight / cool shadow split-tone
      c = (c - 0.5) * uContrast + 0.5 + uBrightness;
      float hiMask = smoothstep(0.46, 1.0, luma);
      float loMask = 1.0 - smoothstep(0.0, 0.42, luma);
      c += vec3(uWarmth, uWarmth * 0.45, -uWarmth * 0.3) * hiMask;
      c += vec3(-uWarmth * 0.25, -uWarmth * 0.05, uWarmth * 0.35) * loMask;

      // 5. Delicate optical framing vignette
      c *= 1.0 - smoothstep(0.18, 0.78, dist) * uVignette;

      gl_FragColor = vec4(clamp(c, 0.0, 1.0), base.a);
    }
  `,
};

export interface CinemaPipelineV23Props {
  /** Enable real GPU Screen-Space Ground-Truth Ambient Occlusion (GTAOPass) for Blender contact shadows */
  enableAO?: boolean;
  /** GTAO blend strength (0.25..0.60 recommended so shadows ground furniture/feet cleanly) */
  aoIntensity?: number;
  /** GTAO world sample radius */
  aoRadius?: number;
  /** Enable real GPU Depth-of-Field BokehPass for foreground/background shallow cinema focus */
  enableDoF?: boolean;
  /** Focal distance in world units from camera (e.g. 9.5 for hero at distance 9.5) */
  dofFocus?: number;
  /** Aperture intensity (0.00018..0.00045 for subtle cinematic foreground/background blur) */
  dofAperture?: number;
  /** Max blur cap (0.0035..0.008 keeps hero crisp while softly blurring edges) */
  dofMaxBlur?: number;
  /** HDR UnrealBloomPass strength */
  bloomStrength?: number;
  /** HDR bloom threshold (1.04..1.08 keeps bright walls crisp while glowing windows/emissives bloom!) */
  bloomThreshold?: number;
  bloomRadius?: number;
  saturation?: number;
  contrast?: number;
  sharpen?: number;
  vignette?: number;
  warmth?: number;
  /** Subtle edge chromatic aberration (0.0008 normal, up to 0.006 on impact shock frames) */
  chromatic?: number;
}

/**
 * Engine V23 Full GPU Cinema Post-Processing Pipeline:
 * 4x MSAA HDR RenderTarget -> RenderPass -> Optional GTAOPass (Contact AO) ->
 * UnrealBloomPass -> Optional BokehPass (Shallow DoF) -> OutputPass (ACES->sRGB) ->
 * CinemaGradeShaderV23 (Clarity + Filmic Split-Tone + Chromatic Optics)
 */
export const CinemaPipelineV23: React.FC<CinemaPipelineV23Props> = ({
  enableAO = true,
  aoIntensity = 0.42,
  aoRadius = 0.38,
  enableDoF = false,
  dofFocus = 10.0,
  dofAperture = 0.00024,
  dofMaxBlur = 0.0055,
  bloomStrength = 0.25,
  bloomThreshold = 1.06,
  bloomRadius = 0.48,
  saturation = 1.16,
  contrast = 1.07,
  sharpen = 0.24,
  vignette = 0.15,
  warmth = 0.032,
  chromatic = 0.001,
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
    composer.setPixelRatio(gl.getPixelRatio());
    composer.setSize(w, h);

    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    let gtaoPass: GTAOPass | null = null;
    if (enableAO) {
      gtaoPass = new GTAOPass(scene, camera, w, h);
      gtaoPass.output = GTAOPass.OUTPUT.Default;
      gtaoPass.blendIntensity = aoIntensity;
      gtaoPass.updateGtaoMaterial({
        radius: aoRadius,
        distanceExponent: 1.4,
        thickness: 1.0,
        scale: 1.05,
        samples: 12,
        distanceFallOff: 0.9,
      });
      gtaoPass.updatePdMaterial({
        lumaPhi: 8,
        depthPhi: 2,
        normalPhi: 3,
        radius: 3,
        rings: 2,
        samples: 12,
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

    let bokehPass: BokehPass | null = null;
    if (enableDoF) {
      bokehPass = new BokehPass(scene, camera, {
        focus: dofFocus,
        aperture: dofAperture,
        maxblur: dofMaxBlur,
      });
      composer.addPass(bokehPass);
    }

    const outputPass = new OutputPass();
    composer.addPass(outputPass);

    const gradePass = new ShaderPass(CinemaGradeShaderV23);
    gradePass.uniforms.uResolution.value.set(w, h);
    gradePass.uniforms.uSaturation.value = saturation;
    gradePass.uniforms.uContrast.value = contrast;
    gradePass.uniforms.uSharpen.value = sharpen;
    gradePass.uniforms.uVignette.value = vignette;
    gradePass.uniforms.uWarmth.value = warmth;
    gradePass.uniforms.uChromatic.value = chromatic;
    composer.addPass(gradePass);

    return {composer, gtaoPass, bloomPass, bokehPass, gradePass};
  }, [gl, scene, camera, size.width, size.height, enableAO, enableDoF]);

  useEffect(() => {
    if (pipeline.gtaoPass) {
      pipeline.gtaoPass.blendIntensity = aoIntensity;
      pipeline.gtaoPass.updateGtaoMaterial({radius: aoRadius});
    }
    pipeline.bloomPass.strength = bloomStrength;
    pipeline.bloomPass.threshold = bloomThreshold;
    pipeline.bloomPass.radius = bloomRadius;
    if (pipeline.bokehPass) {
      const u = pipeline.bokehPass.uniforms as Record<string, {value: number}>;
      u.focus.value = dofFocus;
      u.aperture.value = dofAperture;
      u.maxblur.value = dofMaxBlur;
    }
    pipeline.gradePass.uniforms.uSaturation.value = saturation;
    pipeline.gradePass.uniforms.uContrast.value = contrast;
    pipeline.gradePass.uniforms.uSharpen.value = sharpen;
    pipeline.gradePass.uniforms.uVignette.value = vignette;
    pipeline.gradePass.uniforms.uWarmth.value = warmth;
    pipeline.gradePass.uniforms.uChromatic.value = chromatic;
  }, [
    pipeline,
    aoIntensity,
    aoRadius,
    bloomStrength,
    bloomThreshold,
    bloomRadius,
    dofFocus,
    dofAperture,
    dofMaxBlur,
    saturation,
    contrast,
    sharpen,
    vignette,
    warmth,
    chromatic,
  ]);

  useEffect(() => {
    return () => {
      pipeline.gtaoPass?.dispose();
      pipeline.bokehPass?.dispose();
      pipeline.composer.dispose();
    };
  }, [pipeline]);

  useFrame(() => {
    pipeline.composer.render();
  }, 1);

  return null;
};
