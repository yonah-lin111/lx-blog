import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type DitherGrainSize = 2 | 4 | 8;
export type DitherPaletteMode = 'neon' | 'ice' | 'magenta';

export interface NormalizedPoint {
  x: number;
  y: number;
}

export interface ShockSignal {
  x: number;
  y: number;
  seq: number;
}

export interface DitherStageCanvasProps {
  grain: DitherGrainSize;
  palette: DitherPaletteMode;
  paused: boolean;
  warpActive: boolean;
  focusPoint: NormalizedPoint | null;
  shockSignal: ShockSignal | null;
  onFallback: () => void;
}

interface PaletteStops {
  index: 0 | 1 | 2;
  bg: string;
  mid: string;
  pink: string;
  cyan: string;
}

const PALETTE_MAP: Record<DitherPaletteMode, PaletteStops> = {
  neon: {
    index: 0,
    bg: '#080712',
    mid: '#271c3a',
    pink: '#e8a6c4',
    cyan: '#7cc4fa',
  },
  ice: {
    index: 1,
    bg: '#060b14',
    mid: '#162a42',
    pink: '#8fc7e8',
    cyan: '#d4f1ff',
  },
  magenta: {
    index: 2,
    bg: '#100612',
    mid: '#3a1534',
    pink: '#b85a8a',
    cyan: '#f4b8d4',
  },
};

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// 8x8 Ordered Bayer dithering over 4-octave FBM domain-warped fluid field
const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform float uDpr;
  uniform float uGrain;
  uniform float uPalette;
  uniform vec2 uPointer;
  uniform vec2 uFocus;
  uniform float uFocusStrength;
  uniform float uWarp;
  uniform float uShockTime;
  uniform vec2 uShockOrigin;
  uniform vec3 uColorBg;
  uniform vec3 uColorMid;
  uniform vec3 uColorPink;
  uniform vec3 uColorCyan;

  float bayer4(vec2 p) {
    vec2 m = mod(floor(p), 4.0);
    int idx = int(m.x) + int(m.y) * 4;
    if (idx == 0) return 0.0 / 16.0;
    if (idx == 1) return 8.0 / 16.0;
    if (idx == 2) return 2.0 / 16.0;
    if (idx == 3) return 10.0 / 16.0;
    if (idx == 4) return 12.0 / 16.0;
    if (idx == 5) return 4.0 / 16.0;
    if (idx == 6) return 14.0 / 16.0;
    if (idx == 7) return 6.0 / 16.0;
    if (idx == 8) return 3.0 / 16.0;
    if (idx == 9) return 11.0 / 16.0;
    if (idx == 10) return 1.0 / 16.0;
    if (idx == 11) return 9.0 / 16.0;
    if (idx == 12) return 15.0 / 16.0;
    if (idx == 13) return 7.0 / 16.0;
    if (idx == 14) return 13.0 / 16.0;
    return 5.0 / 16.0;
  }

  // Recursive 8x8 Ordered Bayer threshold (WebGL1/2 safe, no dynamic indexing)
  float bayer8(vec2 p) {
    vec2 p2 = mod(floor(p), 8.0);
    return (bayer4(floor(p2 * 0.5)) * 4.0 + bayer4(p2 * 2.0)) * 0.25;
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float stepPx = max(uGrain * uDpr, 1.0);
    vec2 cell = floor(gl_FragCoord.xy / stepPx);
    vec2 uv = (cell * stepPx) / max(uResolution, vec2(1.0));
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 st = (uv - 0.5) * vec2(aspect, 1.0);

    // Smooth cursor fluid vortex
    vec2 ptr = (uPointer - 0.5) * vec2(aspect, 1.0);
    vec2 toPtr = st - ptr;
    float dPtr = length(toPtr);
    float vortex = exp(-dPtr * (4.2 - uWarp * 1.4));
    vec2 swirl = vec2(-toPtr.y, toPtr.x) * vortex * (0.45 + uWarp * 0.55);

    // Click shockwave ring
    vec2 shk = (uShockOrigin - 0.5) * vec2(aspect, 1.0);
    float shockDist = length(st - shk);
    float shockWave =
      exp(-pow((shockDist - uShockTime * 1.35) * 9.0, 2.0)) *
      exp(-uShockTime * 2.2);

    // Card-hover gravitational attraction field
    vec2 foc = (uFocus - 0.5) * vec2(aspect, 1.0);
    float focusGlow = exp(-length(st - foc) * 3.8) * uFocusStrength;

    // 4-octave Domain-Warped FBM fluid field
    float t = uTime * (0.28 + uWarp * 0.65);
    vec2 warpedSt = st + swirl;
    vec2 q = vec2(
      fbm(warpedSt * 2.1 + vec2(t, -t * 0.6)),
      fbm(warpedSt * 2.1 + vec2(-t * 0.5, t))
    );
    float field = fbm(warpedSt * 2.4 + q * (1.8 + uWarp * 0.9) + vortex * 0.85);
    float paletteBias = uPalette > 1.5 ? 0.03 : (uPalette > 0.5 ? -0.02 : 0.0);
    float energy = clamp(
      field * 0.72 +
        vortex * 0.55 +
        shockWave * 0.65 +
        focusGlow * 0.44 +
        uWarp * 0.14 +
        paletteBias,
      0.0,
      1.0
    );

    // 8x8 Ordered Bayer 4-stop quantization
    float threshold = bayer8(cell);
    float bands = energy * 3.0;
    float bandIndex = floor(bands) + step(threshold, fract(bands));

    vec3 col = uColorBg;
    if (bandIndex >= 2.5) {
      col = uColorCyan;
    } else if (bandIndex >= 1.5) {
      col = uColorPink;
    } else if (bandIndex >= 0.5) {
      col = uColorMid;
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function DitherStageCanvas({
  grain,
  palette,
  paused,
  warpActive,
  focusPoint,
  shockSignal,
  onFallback,
}: DitherStageCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({
    grain,
    palette,
    paused,
    warpActive,
    focusPoint,
  });
  propsRef.current = { grain, palette, paused, warpActive, focusPoint };

  const controlsRef = useRef<{
    triggerShock: (x: number, y: number) => void;
    syncAndWake: (snapPalette: boolean) => void;
  } | null>(null);

  const lastShockSeqRef = useRef<number>(0);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = reducedMotionQuery.matches;
    let renderer: THREE.WebGLRenderer | null = null;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      onFallback();
      return;
    }

    const glContext = renderer.getContext();
    if (!glContext) {
      renderer.dispose();
      onFallback();
      return;
    }

    const initialPalette = PALETTE_MAP[propsRef.current.palette];
    const initialDpr = Math.min(window.devicePixelRatio || 1, 2);
    const initialWidth = Math.max(host.clientWidth, 1);
    const initialHeight = Math.max(host.clientHeight, 1);

    renderer.setPixelRatio(initialDpr);
    renderer.setSize(initialWidth, initialHeight);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);

    const uniforms = {
      uTime: { value: prefersReduced ? 4.2 : 0 },
      uResolution: {
        value: new THREE.Vector2(initialWidth * initialDpr, initialHeight * initialDpr),
      },
      uDpr: { value: initialDpr },
      uGrain: { value: propsRef.current.grain },
      uPalette: { value: initialPalette.index },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uFocus: { value: new THREE.Vector2(0.5, 0.5) },
      uFocusStrength: { value: 0 },
      uWarp: { value: 0 },
      uShockTime: { value: 10 },
      uShockOrigin: { value: new THREE.Vector2(0.5, 0.5) },
      uColorBg: { value: new THREE.Color(initialPalette.bg) },
      uColorMid: { value: new THREE.Color(initialPalette.mid) },
      uColorPink: { value: new THREE.Color(initialPalette.pink) },
      uColorCyan: { value: new THREE.Color(initialPalette.cyan) },
    };

    const targetBg = new THREE.Color(initialPalette.bg);
    const targetMid = new THREE.Color(initialPalette.mid);
    const targetPink = new THREE.Color(initialPalette.pink);
    const targetCyan = new THREE.Color(initialPalette.cyan);

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });

    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    const pointerTarget = new THREE.Vector2(0.5, 0.5);
    let rafId = 0;
    let isRunning = false;
    let lastTimestamp = 0;
    let disposed = false;

    const applyTargetPalette = (mode: DitherPaletteMode, snap: boolean) => {
      const stops = PALETTE_MAP[mode];
      uniforms.uPalette.value = stops.index;
      targetBg.set(stops.bg);
      targetMid.set(stops.mid);
      targetPink.set(stops.pink);
      targetCyan.set(stops.cyan);
      if (snap) {
        uniforms.uColorBg.value.copy(targetBg);
        uniforms.uColorMid.value.copy(targetMid);
        uniforms.uColorPink.value.copy(targetPink);
        uniforms.uColorCyan.value.copy(targetCyan);
      }
    };

    const renderSingleFrame = () => {
      if (disposed || !renderer) return;
      uniforms.uGrain.value = propsRef.current.grain;
      applyTargetPalette(propsRef.current.palette, true);
      renderer.render(scene, camera);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      isRunning = false;
    };

    const tick = (now: number) => {
      if (disposed || !renderer) return;
      if (prefersReduced || propsRef.current.paused || document.hidden) {
        isRunning = false;
        rafId = 0;
        return;
      }

      const rawDt = lastTimestamp === 0 ? 1 / 60 : (now - lastTimestamp) * 0.001;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      lastTimestamp = now;

      const current = propsRef.current;
      const warpTarget = current.warpActive ? 1 : 0;
      uniforms.uWarp.value += (warpTarget - uniforms.uWarp.value) * 0.12;
      uniforms.uTime.value += dt * (1.0 + uniforms.uWarp.value * 1.85);
      uniforms.uGrain.value = current.grain;

      // Smooth pointer vortex tracking
      uniforms.uPointer.value.lerp(pointerTarget, 0.14);

      // Click shockwave progression
      if (uniforms.uShockTime.value < 10) {
        uniforms.uShockTime.value = Math.min(uniforms.uShockTime.value + dt, 10);
      }

      // Card hover attraction field
      if (current.focusPoint) {
        uniforms.uFocus.value.x += (current.focusPoint.x - uniforms.uFocus.value.x) * 0.16;
        uniforms.uFocus.value.y += (current.focusPoint.y - uniforms.uFocus.value.y) * 0.16;
        uniforms.uFocusStrength.value += (1.0 - uniforms.uFocusStrength.value) * 0.14;
      } else {
        uniforms.uFocusStrength.value += (0.0 - uniforms.uFocusStrength.value) * 0.1;
      }

      // Smooth palette color transitions
      applyTargetPalette(current.palette, false);
      uniforms.uColorBg.value.lerp(targetBg, 0.1);
      uniforms.uColorMid.value.lerp(targetMid, 0.1);
      uniforms.uColorPink.value.lerp(targetPink, 0.1);
      uniforms.uColorCyan.value.lerp(targetCyan, 0.1);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (disposed || prefersReduced || propsRef.current.paused || document.hidden) return;
      if (isRunning) return;
      isRunning = true;
      lastTimestamp = 0;
      rafId = requestAnimationFrame(tick);
    };

    controlsRef.current = {
      triggerShock: (x: number, y: number) => {
        uniforms.uShockOrigin.value.set(x, y);
        uniforms.uShockTime.value = 0;
        if (prefersReduced || propsRef.current.paused) {
          uniforms.uShockTime.value = 0.28;
          renderSingleFrame();
        }
      },
      syncAndWake: (snapPalette: boolean) => {
        uniforms.uGrain.value = propsRef.current.grain;
        if (prefersReduced || propsRef.current.paused) {
          stopLoop();
          applyTargetPalette(propsRef.current.palette, snapPalette);
          renderSingleFrame();
        } else {
          applyTargetPalette(propsRef.current.palette, false);
          startLoop();
        }
      },
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
      const ny = Math.min(Math.max(1 - (event.clientY - rect.top) / rect.height, 0), 1);
      pointerTarget.set(nx, ny);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleReducedMotionChange = (event: MediaQueryListEvent) => {
      prefersReduced = event.matches;
      if (prefersReduced) {
        stopLoop();
        uniforms.uTime.value = 4.2;
        renderSingleFrame();
      } else {
        startLoop();
      }
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      stopLoop();
      onFallback();
    };

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed || !renderer) return;
      const entry = entries[0];
      if (!entry) return;
      const width = Math.max(Math.round(entry.contentRect.width), 1);
      const height = Math.max(Math.round(entry.contentRect.height), 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height);
      uniforms.uDpr.value = dpr;
      uniforms.uResolution.value.set(width * dpr, height * dpr);
      if (!isRunning) {
        renderSingleFrame();
      }
    });

    resizeObserver.observe(host);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    // Render deterministic initial frame immediately
    renderSingleFrame();
    if (!prefersReduced && !propsRef.current.paused) {
      startLoop();
    }

    return () => {
      disposed = true;
      controlsRef.current = null;
      stopLoop();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
      if (renderer) {
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      }
      geometry.dispose();
      material.dispose();
      renderer?.dispose();
      renderer?.domElement.remove();
    };
  }, [onFallback]);

  useEffect(() => {
    controlsRef.current?.syncAndWake(paused);
  }, [grain, palette, paused]);

  useEffect(() => {
    if (!shockSignal || shockSignal.seq === lastShockSeqRef.current) return;
    lastShockSeqRef.current = shockSignal.seq;
    controlsRef.current?.triggerShock(shockSignal.x, shockSignal.y);
  }, [shockSignal]);

  return <div ref={hostRef} className="dither-canvas-host" aria-hidden="true" />;
}
