import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import {
  motion,
  MotionConfig,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { getLxVoxelCells } from '../../config/lxMatrix';
import type { AccentSlot, ThemeShowcaseBundle } from '../../config/themeShowcase';
import CrystalVoxelCanvas, { type VoxelPhysicsMode } from './CrystalVoxelCanvas';
import {
  normalizeWheelDirection,
  PAGE_COUNT,
  resolveNextPage,
  resolveSwipeDirection,
  WHEEL_LOCK_MS,
  type PageDirection,
} from './pager';

export interface CrystalMatrixIslandProps {
  copy: ThemeShowcaseBundle;
}

/** 1-to-1 mapping between the 6 parallax screens and the 6 3D LX voxel formations. */
const PHYSICS_MODES: readonly VoxelPhysicsMode[] = [
  'monolith',
  'helix',
  'orbit',
  'wave',
  'vortex',
  'zero-g',
];

/** Radial off-screen origins for Screen 03's 4-corner orbital converge animation. */
const ORBIT_ORIGINS: readonly { x: number; y: number }[] = [
  { x: -110, y: -70 },
  { x: 110, y: -70 },
  { x: -110, y: 70 },
  { x: 110, y: 70 },
];

interface PixelBlockTileProps {
  accent?: AccentSlot;
  className?: string;
  motionEnabled?: boolean;
  children: ReactNode;
}

/** Upright 3D extruded solid crystal block card with complete 4-corner transparent wireframe depth. */
function PixelBlockTile({
  accent = 'cyan',
  className = '',
  motionEnabled = true,
  children,
}: PixelBlockTileProps) {
  const tileRef = useRef<HTMLDivElement>(null);
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 26, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 26, mass: 0.6 });

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = tileRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    if (motionEnabled) {
      rawRotateX.set((0.5 - py) * 5);
      rawRotateY.set((px - 0.5) * 6);
    } else {
      rawRotateX.set(0);
      rawRotateY.set(0);
    }

    el.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--glare-opacity', '1');
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    const el = tileRef.current;
    if (el) el.style.setProperty('--glare-opacity', '0');
  };

  return (
    <motion.div
      ref={tileRef}
      className={`px-block-tile ${className}`.trim()}
      data-accent={accent}
      style={{ rotateX, rotateY }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Solid upright 3D oblique crystal extrusion + top-left internal wireframe depth strut */}
      <span className="px-slab-rear" aria-hidden="true" />
      <span className="px-slab-side-right" aria-hidden="true" />
      <span className="px-slab-side-bottom" aria-hidden="true" />
      <span className="px-slab-strut-tl" aria-hidden="true" />

      {/* Specular glare, diagonal optical sheen sweep, & crisp 3D corner pixel studs */}
      <span className="px-tile-glare" aria-hidden="true" />
      <span className="px-tile-sheen" aria-hidden="true" />
      <span className="px-stud px-stud--tl" aria-hidden="true" />
      <span className="px-stud px-stud--tr" aria-hidden="true" />
      <span className="px-stud px-stud--bl" aria-hidden="true" />
      <span className="px-stud px-stud--br" aria-hidden="true" />

      <div className="px-tile-inner">{children}</div>
    </motion.div>
  );
}

/** Real 6-face CSS 3D floating translucent pixel cube (strictly positioned on left/right flanks). */
function PixelCube3D({ variant }: { variant: 'a' | 'b' | 'c' | 'd' | 'e' | 'f' }) {
  return (
    <div className={`px-cube3d px-cube3d--${variant}`} aria-hidden="true">
      <div className="px-cube3d-spin">
        <span className="px-cube-face px-cube-face--front" />
        <span className="px-cube-face px-cube-face--back" />
        <span className="px-cube-face px-cube-face--right" />
        <span className="px-cube-face px-cube-face--left" />
        <span className="px-cube-face px-cube-face--top" />
        <span className="px-cube-face px-cube-face--bottom" />
      </div>
    </div>
  );
}

function PixelGlyph({ glyph, accent }: { glyph: readonly string[]; accent: AccentSlot }) {
  return (
    <span className="px-mini-glyph" data-accent={accent} aria-hidden="true">
      {glyph.flatMap((row, rIdx) =>
        row.split('').map((cell, cIdx) => (
          <span
            key={`${rIdx}-${cIdx}`}
            className={cell === '1' ? 'px-mini-cell px-mini-cell--on' : 'px-mini-cell'}
          />
        )),
      )}
    </span>
  );
}

export default function CrystalMatrixIsland({ copy }: CrystalMatrixIslandProps) {
  const [activePage, setActivePage] = useState(0);
  const [activeMode, setActiveMode] = useState<VoxelPhysicsMode>('monolith');
  const [motionEnabled, setMotionEnabled] = useState(true);

  const activePageRef = useRef(0);
  const motionEnabledRef = useRef(true);
  const lockUntilRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);
  const voxelCount = useMemo(() => getLxVoxelCells().length, []);

  activePageRef.current = activePage;
  motionEnabledRef.current = motionEnabled;

  // Continuous spring page progress driving all 6-page parallax layers
  const rawPage = useMotionValue(0);
  const smoothPage = useSpring(rawPage, {
    stiffness: 118,
    damping: 24,
    mass: 0.85,
  });

  // Subtle global 3D spatial camera orbit responding to pointer position
  const rawCamX = useMotionValue(0);
  const rawCamY = useMotionValue(0);
  const camRotateX = useSpring(rawCamX, { stiffness: 75, damping: 20, mass: 0.9 });
  const camRotateY = useSpring(rawCamY, { stiffness: 75, damping: 20, mass: 0.9 });

  useEffect(() => {
    rawPage.set(activePage);
  }, [activePage, rawPage]);

  // Multi-stratum 3D parallax transforms across 6 full-viewport screens (0..5)
  const bgParallaxY = useTransform(smoothPage, [0, 5], ['0vh', '-24vh']);
  const floorParallaxY = useTransform(smoothPage, [0, 5], ['0vh', '22vh']);
  const clusterFastY = useTransform(smoothPage, [0, 5], ['0vh', '-56vh']);
  const clusterNegY = useTransform(smoothPage, [0, 5], ['-10vh', '38vh']);
  // Full-viewport 3D LX logo: gentle depth parallax without ever clipping top/bottom edges
  const stageParallaxY = useTransform(smoothPage, [0, 1, 2, 3, 4, 5], [
    '0vh',
    '-2vh',
    '0vh',
    '-2vh',
    '-1vh',
    '-2vh',
  ]);
  const stageScale = useTransform(smoothPage, [0, 1, 2, 3, 4, 5], [
    1,
    0.92,
    0.98,
    0.94,
    0.92,
    0.95,
  ]);
  const stageOpacity = useTransform(smoothPage, [0, 1, 2, 3, 4, 5], [
    1,
    0.5,
    0.78,
    0.54,
    0.52,
    0.62,
  ]);
  const deckY = useTransform(smoothPage, (v) => `${-v * 100}dvh`);

  const goToPage = useCallback((nextIndex: number) => {
    const clamped = resolveNextPage(nextIndex, 0, PAGE_COUNT);
    if (clamped === activePageRef.current) return;
    lockUntilRef.current = Date.now() + WHEEL_LOCK_MS;
    activePageRef.current = clamped;
    setActivePage(clamped);
    setActiveMode(PHYSICS_MODES[clamped] ?? 'monolith');
  }, []);

  const stepPage = useCallback((direction: PageDirection) => {
    if (direction === 0) return;
    const now = Date.now();
    if (now < lockUntilRef.current) return;

    const next = resolveNextPage(activePageRef.current, direction, PAGE_COUNT);
    if (next === activePageRef.current) return;
    lockUntilRef.current = now + WHEEL_LOCK_MS;
    activePageRef.current = next;
    setActivePage(next);
    setActiveMode(PHYSICS_MODES[next] ?? 'monolith');
  }, []);

  const cycleMode = useCallback(() => {
    const next = (activePageRef.current + 1) % PAGE_COUNT;
    goToPage(next);
  }, [goToPage]);

  useEffect(() => {
    const canInnerScreenScroll = (target: EventTarget | null, dir: PageDirection): boolean => {
      if (!(target instanceof HTMLElement) || dir === 0) return false;
      const screen = target.closest('.px-screen') as HTMLElement | null;
      if (!screen || screen.scrollHeight <= screen.clientHeight + 2) return false;
      if (dir > 0) {
        return screen.scrollTop + screen.clientHeight < screen.scrollHeight - 2;
      }
      return screen.scrollTop > 2;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!motionEnabledRef.current) {
        rawCamY.set(0);
        rawCamX.set(0);
        return;
      }
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      rawCamY.set(nx * 5);
      rawCamX.set(-ny * 4);
    };

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      const dir = normalizeWheelDirection(e.deltaY, e.deltaMode);
      if (canInnerScreenScroll(e.target, dir)) return;
      e.preventDefault();
      if (dir !== 0) stepPage(dir);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        stepPage(1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        stepPage(-1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToPage(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToPage(PAGE_COUNT - 1);
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) {
        touchStartYRef.current = null;
        return;
      }
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const startY = touchStartYRef.current;
      const endY = e.changedTouches[0]?.clientY ?? null;
      touchStartYRef.current = null;
      if (startY === null || endY === null) return;
      const dir = resolveSwipeDirection(startY, endY);
      if (canInnerScreenScroll(e.target, dir)) return;
      if (dir !== 0) stepPage(dir);
    };

    const handleTouchCancel = () => {
      touchStartYRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchCancel, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchCancel);
    };
  }, [goToPage, rawCamX, rawCamY, stepPage]);

  const modeLabels: Record<VoxelPhysicsMode, string> = {
    monolith: copy.themeUi.crystalMatrix.modeMonolith,
    helix: copy.themeUi.crystalMatrix.modeHelix,
    orbit: copy.themeUi.crystalMatrix.modeOrbit,
    wave: copy.themeUi.crystalMatrix.modeWave,
    vortex: copy.themeUi.crystalMatrix.modeVortex,
    'zero-g': copy.themeUi.crystalMatrix.modeZeroG,
  };

  return (
    <MotionConfig reducedMotion={motionEnabled ? 'never' : 'always'}>
      <div
        className="px-viewport"
        data-active-page={activePage}
        data-motion={motionEnabled ? 'full' : 'reduced'}
      >
        {/* Global 3D spatial camera rig */}
        <motion.div
          className="px-3d-world"
          style={{ rotateX: camRotateX, rotateY: camRotateY }}
        >
          <motion.div
            className="px-parallax-bg"
            style={{ y: bgParallaxY }}
            aria-hidden="true"
          />

          <motion.div
            className="px-3d-floor"
            style={{ y: floorParallaxY }}
            aria-hidden="true"
          />

          <motion.div
            className="px-parallax-cluster px-parallax-cluster--fast"
            style={{ y: clusterFastY }}
            aria-hidden="true"
          >
            <PixelCube3D variant="a" />
            <PixelCube3D variant="b" />
            <PixelCube3D variant="c" />
          </motion.div>

          <motion.div
            className="px-parallax-cluster px-parallax-cluster--neg"
            style={{ y: clusterNegY }}
            aria-hidden="true"
          >
            <PixelCube3D variant="d" />
            <PixelCube3D variant="e" />
            <PixelCube3D variant="f" />
          </motion.div>
        </motion.div>

        {/* Screen-reader live region announcing active page & 3D mode */}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {`${copy.pages[activePage]?.index ?? '01'} ${copy.pages[activePage]?.label ?? ''} — ${modeLabels[activeMode]}`}
        </div>

        {/* Stratum 2: Persistent 3D Glass Voxel LX Monolith backdrop/hero stage */}
        <motion.div
          className="px-voxel-backdrop"
          data-interactive={activePage === 0 ? 'true' : 'false'}
          style={{ y: stageParallaxY, scale: stageScale, opacity: stageOpacity }}
        >
          <CrystalVoxelCanvas
            mode={activeMode}
            motionEnabled={motionEnabled}
            interactive={activePage === 0}
            onToggleMode={cycleMode}
            ariaLabel={`${copy.hero.eyebrow} — ${copy.themeUi.crystalMatrix.clickHint}`}
            fallbackNotice={copy.themeUi.crystalMatrix.fallbackNotice}
          />
        </motion.div>

        {/* Persistent Top Pixel HUD */}
        <header className="px-top-hud">
          <div className="px-hud-brand">
            <span className="px-hud-badge">LX</span>
            <span className="px-hud-title">CRYSTAL://MATRIX</span>
            <span className="px-hud-telemetry">
              <span className="px-hud-dot" aria-hidden="true" />
              <span>{voxelCount}</span>
              <span>{copy.themeUi.crystalMatrix.voxelCountLabel}</span>
            </span>
          </div>

          <div
            className="px-mode-group"
            role="group"
            aria-label={copy.themeUi.crystalMatrix.physicsGroupLabel}
          >
            {PHYSICS_MODES.map((item, idx) => (
              <button
                key={item}
                type="button"
                className="px-mode-btn"
                aria-pressed={activeMode === item}
                onClick={() => {
                  setActiveMode(item);
                  goToPage(idx);
                }}
              >
                {modeLabels[item]}
              </button>
            ))}
            <button
              type="button"
              className="px-mode-btn px-mode-btn--fx"
              aria-label={copy.themeUi.crystalMatrix.fxToggleLabel}
              aria-pressed={motionEnabled}
              onClick={() => setMotionEnabled((prev) => !prev)}
            >
              {motionEnabled
                ? copy.themeUi.crystalMatrix.fxOnShort
                : copy.themeUi.crystalMatrix.fxOffShort}
            </button>
          </div>
        </header>

        {/* Right-edge 6-Page Pixel-Block Pager Rail */}
        <nav className="px-pager-rail" aria-label={copy.themeUi.crystalMatrix.pagerNavLabel}>
          {copy.pages.map((page, idx) => (
            <button
              key={page.index}
              type="button"
              className="px-pager-node"
              aria-current={activePage === idx ? 'page' : undefined}
              onClick={() => goToPage(idx)}
            >
              <span className="px-pager-label">{page.label}</span>
              <span className="px-pager-square">
                <span className="px-pager-num">{page.index}</span>
              </span>
            </button>
          ))}
        </nav>

        {/* Stratum 3: Full-Viewport 6-Screen Snap Deck (6 Distinct Architectural Layouts & Animations) */}
        <motion.main className="px-deck" style={{ y: deckY }}>
          {/* ===============================================================
              SCREEN 01 (MONOLITH): AVANT-GARDE SPATIAL MONOGRAPH COVER
              =============================================================== */}
          <section
            className="px-screen px-screen--hero"
            aria-label={copy.pages[0].label}
            aria-hidden={activePage !== 0}
            inert={activePage !== 0}
          >
            <div className="px-hero-monograph">
              {/* Left full-height vertical Swiss-cybernetic editorial spine */}
              <motion.aside
                className="px-hero-spine"
                initial={false}
                animate={
                  activePage === 0
                    ? { opacity: 1, x: 0 }
                    : { opacity: 0, x: -40 }
                }
                transition={{ type: 'spring', stiffness: 150, damping: 24 }}
                aria-hidden="true"
              >
                <span className="px-spine-line" />
                <span className="px-spine-text">{copy.hero.eyebrow}</span>
                <span className="px-spine-line px-spine-line--short" />
              </motion.aside>

              {/* Top-left compact editorial positioning note */}
              <motion.div
                className="px-hero-intro-tag"
                initial={false}
                animate={
                  activePage === 0
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: -32 }
                }
                transition={{ type: 'spring', stiffness: 155, damping: 24 }}
              >
                <span className="px-eyebrow">{copy.hero.eyebrow}</span>
                <p className="px-hero-intro-sub">{copy.hero.subline}</p>
              </motion.div>

              {/* Right-side interactive hover-to-morph 3D chapter trigger column */}
              <motion.div
                className="px-hero-chapter-deck"
                initial={false}
                animate={
                  activePage === 0
                    ? { opacity: 1, x: 0 }
                    : { opacity: 0, x: 64 }
                }
                transition={{ type: 'spring', stiffness: 145, damping: 22, delay: 0.06 }}
                onMouseLeave={() => {
                  if (activePage === 0) setActiveMode('monolith');
                }}
                onBlur={(e) => {
                  if (
                    activePage === 0 &&
                    !e.currentTarget.contains(e.relatedTarget as Node | null)
                  ) {
                    setActiveMode('monolith');
                  }
                }}
              >
                {copy.pages.slice(1).map((page, offset) => {
                  const targetPage = offset + 1;
                  const targetMode = PHYSICS_MODES[targetPage] ?? 'monolith';
                  const isPreviewing = activeMode === targetMode;
                  return (
                    <button
                      key={page.index}
                      type="button"
                      className="px-chapter-trigger"
                      data-active={isPreviewing ? 'true' : 'false'}
                      onMouseEnter={() => setActiveMode(targetMode)}
                      onFocus={() => setActiveMode(targetMode)}
                      onClick={() => goToPage(targetPage)}
                    >
                      <span className="px-chapter-idx">{page.index}</span>
                      <span className="px-chapter-name">{page.label}</span>
                      <span className="px-chapter-mode">{modeLabels[targetMode]}</span>
                    </button>
                  );
                })}
              </motion.div>

              {/* Bottom full-bleed architectural horizon bar */}
              <motion.div
                className="px-hero-horizon"
                initial={false}
                animate={
                  activePage === 0
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 48 }
                }
                transition={{ type: 'spring', stiffness: 140, damping: 22, delay: 0.04 }}
              >
                <div className="px-horizon-title-cell">
                  <h1 className="px-horizon-headline">{copy.hero.headline}</h1>
                </div>

                <div className="px-horizon-meta-cell">
                  <span className="px-horizon-label">
                    {copy.themeUi.crystalMatrix.activeFormLabel}
                  </span>
                  <strong className="px-horizon-value">{modeLabels[activeMode]}</strong>
                </div>

                <button
                  type="button"
                  className="px-horizon-launch"
                  onClick={() => goToPage(1)}
                >
                  <span className="px-horizon-launch-top">01 -&gt; 02</span>
                  <span className="px-horizon-launch-main">
                    <span>{copy.hero.scrollCue}</span>
                    <span className="px-scroll-arrow" aria-hidden="true">↓</span>
                  </span>
                </button>
              </motion.div>
            </div>
          </section>

          {/* ===============================================================
              SCREEN 02 (HELIX): OPPOSING SPLIT MOSAIC (LEFT FLY-IN vs RIGHT CASCADE)
              =============================================================== */}
          <section
            className="px-screen px-screen--mosaic"
            aria-label={copy.pages[1].label}
            aria-hidden={activePage !== 1}
            inert={activePage !== 1}
          >
            <div className="px-screen-inner">
              <div className="px-mosaic-grid">
                <motion.div
                  className="px-mosaic-lead-wrap"
                  initial={false}
                  animate={
                    activePage === 1
                      ? { opacity: 1, x: 0, scale: 1 }
                      : { opacity: 0, x: -110, scale: 0.95 }
                  }
                  transition={{ type: 'spring', stiffness: 140, damping: 22 }}
                >
                  <PixelBlockTile accent="pink" className="px-mosaic-lead">
                    <p className="px-eyebrow">{copy.about.eyebrow}</p>
                    <h2 className="px-section-title">{copy.about.title}</h2>
                    <p className="px-lead-text">{copy.about.lead}</p>
                    <div className="px-pixel-bar" aria-hidden="true">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <span key={i} className="px-bar-cell" />
                      ))}
                    </div>
                  </PixelBlockTile>
                </motion.div>

                <div className="px-mosaic-pillars">
                  {copy.about.pillars.map((pillar, idx) => (
                    <motion.div
                      key={pillar.code}
                      initial={false}
                      animate={
                        activePage === 1
                          ? { opacity: 1, x: 0 }
                          : { opacity: 0, x: 110 }
                      }
                      transition={{
                        type: 'spring',
                        stiffness: 150,
                        damping: 22,
                        delay: activePage === 1 ? 0.08 + idx * 0.09 : 0,
                      }}
                    >
                      <PixelBlockTile accent={pillar.accent} className="px-pillar-tile">
                        <div className="px-pillar-head">
                          <span className="px-pillar-code">{pillar.code}</span>
                          <PixelGlyph glyph={pillar.glyph} accent={pillar.accent} />
                        </div>
                        <h3 className="px-pillar-title">{pillar.title}</h3>
                        <p className="px-pillar-desc">{pillar.description}</p>
                      </PixelBlockTile>
                    </motion.div>
                  ))}
                </div>

                <div className="px-mosaic-metrics">
                  {copy.about.metrics.map((metric, idx) => (
                    <motion.div
                      key={metric.label}
                      className="px-metric-block"
                      data-accent={idx % 2 === 0 ? 'cyan' : 'pink'}
                      initial={false}
                      animate={
                        activePage === 1
                          ? { opacity: 1, y: 0 }
                          : { opacity: 0, y: 46 }
                      }
                      transition={{
                        type: 'spring',
                        stiffness: 170,
                        damping: 22,
                        delay: activePage === 1 ? 0.16 + idx * 0.06 : 0,
                      }}
                    >
                      <span className="px-metric-label">{metric.label}</span>
                      <strong className="px-metric-value">{metric.value}</strong>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ===============================================================
              SCREEN 03 (ORBIT): 4-QUADRANT ORBITAL SATELLITE LAYOUT + RADIAL CONVERGE
              =============================================================== */}
          <section
            className="px-screen px-screen--stack"
            aria-label={copy.pages[2].label}
            aria-hidden={activePage !== 2}
            inert={activePage !== 2}
          >
            <div className="px-screen-inner">
              <div className="px-orbit-stage">
                <motion.div
                  className="px-orbit-header"
                  initial={false}
                  animate={
                    activePage === 2
                      ? { opacity: 1, scale: 1 }
                      : { opacity: 0, scale: 0.88 }
                  }
                  transition={{ type: 'spring', stiffness: 160, damping: 24 }}
                >
                  <p className="px-eyebrow">{copy.stack.eyebrow}</p>
                  <h2 className="px-section-title">{copy.stack.title}</h2>
                  <p className="px-orbit-sub">{copy.stack.subtitle}</p>
                </motion.div>

                <div className="px-orbit-quadrants">
                  {copy.stack.blocks.map((block, idx) => {
                    const origin = ORBIT_ORIGINS[idx] ?? { x: 0, y: 60 };
                    return (
                      <motion.div
                        key={block.code}
                        className={`px-orbit-slot px-orbit-slot--${idx}`}
                        initial={false}
                        animate={
                          activePage === 2
                            ? { opacity: 1, x: 0, y: 0, scale: 1 }
                            : { opacity: 0, x: origin.x, y: origin.y, scale: 0.86 }
                        }
                        transition={{
                          type: 'spring',
                          stiffness: 135,
                          damping: 20,
                          delay: activePage === 2 ? idx * 0.08 : 0,
                        }}
                      >
                        <PixelBlockTile accent={block.accent} className="px-stack-card">
                          <div className="px-signal-top">
                            <span className="px-signal-code">{block.code}</span>
                            <span className="px-signal-tag">{block.role}</span>
                          </div>
                          <h3 className="px-stack-name">{block.name}</h3>
                          <p className="px-signal-summary">{block.detail}</p>
                        </PixelBlockTile>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* ===============================================================
              SCREEN 04 (WAVE): DIAGONAL 3D STAIRCASE + WAVE-FLIP CASCADE
              =============================================================== */}
          <section
            className="px-screen px-screen--optics"
            aria-label={copy.pages[3].label}
            aria-hidden={activePage !== 3}
            inert={activePage !== 3}
          >
            <div className="px-screen-inner">
              <div className="px-staircase-layout">
                <motion.div
                  className="px-signals-head"
                  initial={false}
                  animate={
                    activePage === 3
                      ? { opacity: 1, x: 0 }
                      : { opacity: 0, x: -60 }
                  }
                  transition={{ type: 'spring', stiffness: 150, damping: 24 }}
                >
                  <div>
                    <p className="px-eyebrow">{copy.optics.eyebrow}</p>
                    <h2 className="px-section-title">{copy.optics.title}</h2>
                  </div>
                  <p className="px-signals-sub">{copy.optics.subtitle}</p>
                </motion.div>

                <div className="px-staircase-grid">
                  {copy.optics.specs.map((spec, idx) => (
                    <motion.div
                      key={spec.code}
                      className={`px-stair-step px-stair-step--${idx}`}
                      initial={false}
                      animate={
                        activePage === 3
                          ? { opacity: 1, y: 0, rotateX: 0, scale: 1 }
                          : { opacity: 0, y: 90, rotateX: -28, scale: 0.88 }
                      }
                      transition={{
                        type: 'spring',
                        stiffness: 130,
                        damping: 20,
                        delay: activePage === 3 ? idx * 0.13 : 0,
                      }}
                    >
                      <PixelBlockTile accent={spec.accent} className="px-optics-card">
                        <div className="px-signal-top">
                          <span className="px-signal-code">{spec.code}</span>
                          <span className="px-signal-tag">{spec.label}</span>
                        </div>
                        <p className="px-optics-value">{spec.value}</p>
                        <p className="px-signal-summary">{spec.note}</p>
                        <div className="px-spectrum-bar" data-accent={spec.accent} aria-hidden="true" />
                      </PixelBlockTile>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ===============================================================
              SCREEN 05 (VORTEX): EDITORIAL SPLIT + STEPPED PRISM FAN SHUTTER SLIDE
              =============================================================== */}
          <section
            className="px-screen px-screen--signals"
            aria-label={copy.pages[4].label}
            aria-hidden={activePage !== 4}
            inert={activePage !== 4}
          >
            <div className="px-screen-inner">
              <div className="px-vortex-split">
                <motion.div
                  className="px-vortex-rail"
                  initial={false}
                  animate={
                    activePage === 4
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: -56 }
                  }
                  transition={{ type: 'spring', stiffness: 150, damping: 24 }}
                >
                  <span className="px-giant-index" aria-hidden="true">05</span>
                  <p className="px-eyebrow">{copy.highlights.eyebrow}</p>
                  <h2 className="px-section-title">{copy.highlights.title}</h2>
                  <p className="px-signals-sub">{copy.highlights.subtitle}</p>
                </motion.div>

                <div className="px-vortex-fan">
                  {copy.highlights.items.map((item, idx) => (
                    <motion.div
                      key={item.id}
                      className={`px-fan-row px-fan-row--${idx}`}
                      initial={false}
                      animate={
                        activePage === 4
                          ? { opacity: 1, x: 0, skewX: 0 }
                          : { opacity: 0, x: 150, skewX: -8 }
                      }
                      transition={{
                        type: 'spring',
                        stiffness: 155,
                        damping: 22,
                        delay: activePage === 4 ? idx * 0.11 : 0,
                      }}
                    >
                      <PixelBlockTile accent={item.accent} className="px-fan-card">
                        <div className="px-fan-meta">
                          <span className="px-signal-code">{item.code}</span>
                          <span className="px-signal-tag">{item.tag}</span>
                        </div>
                        <div className="px-fan-body">
                          <h3 className="px-signal-title">{item.title}</h3>
                          <p className="px-signal-summary">{item.summary}</p>
                        </div>
                        <div className="px-signal-matrix" aria-hidden="true">
                          <span />
                          <span />
                          <span />
                          <span />
                        </div>
                      </PixelBlockTile>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ===============================================================
              SCREEN 06 (ZERO-G): MONUMENTAL CENTER PORTAL + BURSTING BADGES
              =============================================================== */}
          <section
            className="px-screen px-screen--outro"
            aria-label={copy.pages[5].label}
            aria-hidden={activePage !== 5}
            inert={activePage !== 5}
          >
            <div className="px-screen-inner">
              <div className="px-outro-wrap">
                <motion.div
                  initial={false}
                  animate={
                    activePage === 5
                      ? { opacity: 1, scale: 1, y: 0 }
                      : { opacity: 0, scale: 0.78, y: 40 }
                  }
                  transition={{ type: 'spring', stiffness: 135, damping: 20 }}
                >
                  <PixelBlockTile accent="pink" className="px-outro-card">
                    <p className="px-eyebrow">{copy.outro.eyebrow}</p>
                    <h2 className="px-outro-title">{copy.outro.title}</h2>
                    <p className="px-lead-text">{copy.outro.lead}</p>
                    <div className="px-outro-badges">
                      {copy.outro.badges.map((badge, idx) => (
                        <motion.span
                          key={badge}
                          className="px-signal-tag"
                          initial={false}
                          animate={
                            activePage === 5
                              ? { opacity: 1, scale: 1, y: 0 }
                              : { opacity: 0, scale: 0.6, y: 24 }
                          }
                          transition={{
                            type: 'spring',
                            stiffness: 200,
                            damping: 18,
                            delay: activePage === 5 ? 0.18 + idx * 0.07 : 0,
                          }}
                        >
                          {badge}
                        </motion.span>
                      ))}
                    </div>
                  </PixelBlockTile>
                </motion.div>

                <motion.footer
                  className="px-signal-footer"
                  initial={false}
                  animate={
                    activePage === 5
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 36 }
                  }
                  transition={{ type: 'spring', stiffness: 160, damping: 22, delay: 0.16 }}
                >
                  <span className="px-footer-status">
                    <span className="px-hud-dot" aria-hidden="true" />
                    {copy.outro.statusLabel}
                  </span>
                  <button
                    type="button"
                    className="px-top-btn"
                    onClick={() => goToPage(0)}
                  >
                    ↑ {copy.outro.backToTop}
                  </button>
                </motion.footer>
              </div>
            </div>
          </section>
        </motion.main>
      </div>
    </MotionConfig>
  );
}
