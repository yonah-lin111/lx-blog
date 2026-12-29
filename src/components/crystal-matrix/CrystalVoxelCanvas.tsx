import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  getLxVoxelCells,
  LX_GRID_COLS,
  LX_GRID_ROWS,
  type LxVoxelCell,
} from '../../config/lxMatrix';

export type VoxelPhysicsMode =
  | 'monolith'
  | 'helix'
  | 'orbit'
  | 'wave'
  | 'vortex'
  | 'zero-g';

export interface CrystalVoxelCanvasProps {
  mode: VoxelPhysicsMode;
  onToggleMode: () => void;
  motionEnabled?: boolean;
  ariaLabel?: string;
}

interface VoxelBody {
  home: THREE.Vector3;
  scatter: THREE.Vector3;
  helixAngle: number;
  helixY: number;
  orbitRadius: number;
  orbitAngle: number;
  orbitTilt: number;
  vortexZ: number;
  pos: THREE.Vector3;
  rot: THREE.Euler;
  spin: THREE.Vector3;
  phase: number;
}

function getFallbackVoxelTransform(
  cell: LxVoxelCell,
  idx: number,
  mode: VoxelPhysicsMode,
): string {
  if (mode === 'zero-g') {
    const angle = (idx * 2.39996) % (Math.PI * 2);
    const dx = Math.round(Math.cos(angle) * (18 + (idx % 5) * 9));
    const dy = Math.round(Math.sin(angle) * (12 + (idx % 4) * 7));
    const dz = ((idx % 7) - 3) * 14;
    const rot = ((idx % 9) - 4) * 9;
    return `translate3d(${dx}px, ${dy}px, ${dz}px) rotateZ(${rot}deg)`;
  }

  if (mode === 'wave') {
    const waveZ = Math.round(Math.cos(cell.x * 0.45 + cell.y * 0.35) * 20);
    const waveY = Math.round(Math.sin(cell.x * 0.45 + cell.y * 0.35) * 5);
    return `translate3d(0px, ${waveY}px, ${waveZ}px)`;
  }

  const baseZ = cell.slot === 'k' ? -4 : 8;
  return `translate3d(0px, 0px, ${baseZ}px)`;
}

export default function CrystalVoxelCanvas({
  mode,
  onToggleMode,
  motionEnabled = true,
  ariaLabel = 'Interactive 3D glass voxel LX mark',
}: CrystalVoxelCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<VoxelPhysicsMode>(mode);
  const motionEnabledRef = useRef<boolean>(motionEnabled);
  const syncMotionRef = useRef<(() => void) | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  modeRef.current = mode;
  motionEnabledRef.current = motionEnabled;

  const fallbackCells = useMemo(() => getLxVoxelCells(), []);

  useEffect(() => {
    syncMotionRef.current?.();
  }, [mode, motionEnabled]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const cells = getLxVoxelCells();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true });
      } catch {
        setWebglFailed(true);
        return;
      }
    }

    const initialWidth = Math.max(mount.clientWidth, 1);
    const initialHeight = Math.max(mount.clientHeight, 1);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(initialWidth, initialHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, initialWidth / initialHeight, 0.1, 100);

    const syncCameraAndViewport = (width: number, height: number) => {
      const safeW = Math.max(width, 1);
      const safeH = Math.max(height, 1);
      const aspect = safeW / safeH;
      camera.aspect = aspect;
      camera.position.z = aspect < 1.3 ? Math.min(38, 25.5 / Math.max(aspect / 1.3, 0.65)) : 25.5;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(safeW, safeH);
    };

    camera.position.set(0, 0.4, 25.5);
    syncCameraAndViewport(initialWidth, initialHeight);

    const ambient = new THREE.AmbientLight('#b8c6ff', 0.9);
    const pinkLight = new THREE.PointLight('#e8a6c4', 48, 42);
    pinkLight.position.set(-10, 6, 12);
    const cyanLight = new THREE.PointLight('#7cc4fa', 54, 42);
    cyanLight.position.set(10, -4, 14);
    const rimLight = new THREE.DirectionalLight('#ffffff', 1.45);
    rimLight.position.set(0, 12, 8);
    scene.add(ambient, pinkLight, cyanLight, rimLight);

    const geometry = new THREE.BoxGeometry(0.84, 0.84, 0.84);
    // Single-pass physical glass material: avoids multi-pass transmission FBO bugs on Windows ANGLE/D3D11
    const material = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      emissive: '#22183c',
      emissiveIntensity: 0.38,
      roughness: 0.1,
      metalness: 0.2,
      reflectivity: 1.0,
      transparent: true,
      opacity: 0.88,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });

    const mesh = new THREE.InstancedMesh(geometry, material, cells.length);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    const slotDepthMap: Record<LxVoxelCell['slot'], number> = {
      k: -3.6,
      n: -1.4,
      p: 0.8,
      b: 2.2,
      c: 3.8,
      w: 4.5,
    };

    const bodies: VoxelBody[] = cells.map((cell, idx) => {
      const hx = (cell.x - (LX_GRID_COLS - 1) / 2) * 0.94;
      const hy = ((LX_GRID_ROWS - 1) / 2 - cell.y) * 0.94;
      const home = new THREE.Vector3(hx, hy, cell.slot === 'k' ? -0.25 : 0.25);

      const angle = (idx * 2.39996) % (Math.PI * 2);
      const radius = 5.5 + (idx % 7) * 1.15;
      const scatter = new THREE.Vector3(
        Math.cos(angle) * radius,
        Math.sin(angle) * (radius * 0.62),
        ((idx % 9) - 4) * 1.45,
      );

      // Helix DNA coordinates
      const tNorm = idx / Math.max(cells.length - 1, 1);
      const strandOffset = (idx % 2) * Math.PI;
      const helixAngle = tNorm * Math.PI * 6 + strandOffset;
      const helixY = (tNorm - 0.5) * 11.4;

      // Concentric 3D orbital rings
      const ringIndex = idx % 3;
      const orbitRadius = 4.2 + ringIndex * 2.4;
      const orbitAngle = (idx / cells.length) * Math.PI * 2 * (ringIndex + 1);
      const orbitTilt = (ringIndex - 1) * 0.42;

      // Stratified depth tunnel by color slot
      const vortexZ = slotDepthMap[cell.slot] ?? 0;

      color.set(cell.slot === 'k' ? '#2c2848' : cell.fallbackHex);
      mesh.setColorAt(idx, color);

      dummy.position.copy(home);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);

      return {
        home,
        scatter,
        helixAngle,
        helixY,
        orbitRadius,
        orbitAngle,
        orbitTilt,
        vortexZ,
        pos: home.clone(),
        rot: new THREE.Euler(0, 0, 0),
        spin: new THREE.Vector3(
          0.012 + (idx % 5) * 0.004,
          0.015 + (idx % 3) * 0.005,
          0.008,
        ),
        phase: cell.x * 0.35 + cell.y * 0.28,
      };
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
    scene.add(mesh);

    const pointer = { x: 0, y: 0, active: false };
    const onPointerMove = (e: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
      pointer.active = false;
    };
    mount.addEventListener('pointermove', onPointerMove);
    mount.addEventListener('pointerleave', onPointerLeave);

    const target = new THREE.Vector3();

    const applyStaticSnapshot = () => {
      const activeMode = modeRef.current;
      for (let i = 0; i < bodies.length; i += 1) {
        const b = bodies[i];
        if (activeMode === 'zero-g') {
          b.pos.copy(b.scatter);
          b.rot.set(b.phase * 0.3, b.phase * 0.45, 0);
        } else if (activeMode === 'helix') {
          b.pos.set(
            Math.cos(b.helixAngle) * 5.2,
            b.helixY,
            Math.sin(b.helixAngle) * 4.4,
          );
          b.rot.set(0.25, b.helixAngle, 0.15);
        } else if (activeMode === 'orbit') {
          const ox = Math.cos(b.orbitAngle) * b.orbitRadius;
          const oz = Math.sin(b.orbitAngle) * b.orbitRadius;
          b.pos.set(ox, Math.sin(b.orbitAngle) * b.orbitRadius * 0.42 + b.orbitTilt * 2.2, oz);
          b.rot.set(b.orbitTilt, b.orbitAngle, 0.2);
        } else if (activeMode === 'vortex') {
          b.pos.set(b.home.x * 1.18, b.home.y * 1.12, b.vortexZ);
          b.rot.set(0.18, -0.24, 0);
        } else if (activeMode === 'wave') {
          b.pos.set(
            b.home.x,
            b.home.y + Math.sin(b.phase) * 0.5,
            b.home.z + Math.cos(b.phase) * 1.8,
          );
          b.rot.set(Math.sin(b.phase) * 0.32, Math.cos(b.phase) * 0.32, 0);
        } else {
          b.pos.copy(b.home);
          b.rot.set(0, 0, 0);
        }
        dummy.position.copy(b.pos);
        dummy.rotation.copy(b.rot);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };

    let rafId = 0;
    let isDisposed = false;

    const animate = (now: number) => {
      if (isDisposed || document.hidden || !motionEnabledRef.current) {
        rafId = 0;
        return;
      }
      const t = now * 0.0018;
      const activeMode = modeRef.current;

      camera.position.x += (pointer.x * 2.4 - camera.position.x) * 0.06;
      camera.position.y += (pointer.y * 1.6 - 0.6 - camera.position.y) * 0.06;
      camera.lookAt(0, -0.6, 0);

      for (let i = 0; i < bodies.length; i += 1) {
        const b = bodies[i];
        if (activeMode === 'zero-g') {
          target.set(
            b.scatter.x + Math.sin(t + b.phase) * 0.65,
            b.scatter.y + Math.cos(t * 0.8 + b.phase) * 0.55,
            b.scatter.z + Math.sin(t * 0.6 + i) * 0.65,
          );
          b.rot.x += b.spin.x;
          b.rot.y += b.spin.y;
          b.rot.z += b.spin.z * 0.5;
        } else if (activeMode === 'helix') {
          const a = b.helixAngle + t * 0.9;
          target.set(
            Math.cos(a) * 5.2,
            b.helixY + Math.sin(t * 1.4 + b.phase) * 0.32,
            Math.sin(a) * 4.6,
          );
          b.rot.x += (0.28 - b.rot.x) * 0.08;
          b.rot.y += b.spin.y * 1.4;
          b.rot.z += (0.14 - b.rot.z) * 0.08;
        } else if (activeMode === 'orbit') {
          const speed = (i % 3 === 1 ? -0.68 : 0.58) * t;
          const a = b.orbitAngle + speed;
          const ox = Math.cos(a) * b.orbitRadius;
          const oz = Math.sin(a) * b.orbitRadius;
          const oy = Math.sin(a + b.orbitTilt) * b.orbitRadius * 0.42 + b.orbitTilt * 2.2;
          target.set(ox, oy, oz);
          b.rot.x += b.spin.x * 0.8;
          b.rot.y += b.spin.y * 1.1;
          b.rot.z += (b.orbitTilt - b.rot.z) * 0.08;
        } else if (activeMode === 'vortex') {
          const pulse = 1.15 + Math.sin(t * 1.4 + b.vortexZ * 0.5) * 0.08;
          target.set(
            b.home.x * pulse + pointer.x * b.vortexZ * 0.35,
            b.home.y * pulse + pointer.y * b.vortexZ * 0.25,
            b.vortexZ + Math.cos(t * 1.3 + b.phase) * 0.55,
          );
          b.rot.x += (pointer.y * 0.35 + 0.16 - b.rot.x) * 0.08;
          b.rot.y += (pointer.x * 0.45 - 0.22 - b.rot.y) * 0.08;
          b.rot.z += (Math.sin(t + b.vortexZ) * 0.1 - b.rot.z) * 0.08;
        } else if (activeMode === 'wave') {
          target.set(
            b.home.x,
            b.home.y + Math.sin(t * 1.8 + b.phase) * 0.5,
            b.home.z + Math.cos(t * 2.1 + b.phase) * 1.85,
          );
          b.rot.x += (Math.sin(t + b.phase) * 0.36 - b.rot.x) * 0.1;
          b.rot.y += (Math.cos(t + b.phase) * 0.36 - b.rot.y) * 0.1;
          b.rot.z += (0 - b.rot.z) * 0.1;
        } else {
          const dx = b.home.x - pointer.x * 10;
          const dy = b.home.y - pointer.y * 6;
          const dist = Math.hypot(dx, dy);
          const lift = pointer.active ? Math.max(0, 1 - dist / 4.2) * 2.4 : 0;
          target.set(b.home.x, b.home.y, b.home.z + lift);
          b.rot.x += (lift * 0.24 - b.rot.x) * 0.12;
          b.rot.y += (lift * 0.3 - b.rot.y) * 0.12;
          b.rot.z += (0 - b.rot.z) * 0.12;
        }

        b.pos.lerp(target, 0.09);
        dummy.position.copy(b.pos);
        dummy.rotation.copy(b.rot);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }

      mesh.instanceMatrix.needsUpdate = true;
      renderer.render(scene, camera);

      if (motionEnabledRef.current) {
        rafId = requestAnimationFrame(animate);
      } else {
        rafId = 0;
      }
    };

    const syncMotionLoop = () => {
      if (isDisposed) return;
      if (!motionEnabledRef.current) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        applyStaticSnapshot();
      } else if (!document.hidden && rafId === 0) {
        rafId = requestAnimationFrame(animate);
      }
    };

    syncMotionRef.current = syncMotionLoop;

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      syncCameraAndViewport(width, height);
      if (!motionEnabledRef.current || document.hidden) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(mount);

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (motionEnabledRef.current && !isDisposed && rafId === 0) {
        rafId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    applyStaticSnapshot();
    if (motionEnabledRef.current && !document.hidden) {
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      isDisposed = true;
      syncMotionRef.current = null;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      mount.removeEventListener('pointermove', onPointerMove);
      mount.removeEventListener('pointerleave', onPointerLeave);
      geometry.dispose();
      material.dispose();
      mesh.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="crystal-voxel-stage"
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      onClick={onToggleMode}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggleMode();
        }
      }}
    >
      {webglFailed && (
        <div className="crystal-fallback-stage" aria-hidden="true">
          <div className="crystal-fallback-grid" data-mode={mode}>
            {fallbackCells.map((cell, idx) => (
              <span
                key={`${cell.x}-${cell.y}`}
                className="crystal-fallback-voxel"
                style={{
                  left: `${(cell.x / LX_GRID_COLS) * 100}%`,
                  top: `${(cell.y / LX_GRID_ROWS) * 100}%`,
                  background:
                    cell.slot === 'k'
                      ? 'rgba(44, 40, 72, 0.85)'
                      : `color-mix(in srgb, ${cell.fallbackHex} 82%, transparent)`,
                  transform: getFallbackVoxelTransform(cell, idx, mode),
                }}
              />
            ))}
          </div>
          <p className="crystal-fallback-note">CSS 3D VOXEL FALLBACK</p>
        </div>
      )}
    </div>
  );
}
