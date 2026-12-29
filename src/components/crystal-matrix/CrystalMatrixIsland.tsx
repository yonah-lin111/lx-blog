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

const PHYSICS_MODES: readonly VoxelPhysicsMode[] = ['monolith', 'zero-g', 'wave'];
const PAGE_DEFAULT_MODES: readonly VoxelPhysicsMode[] = ['monolith', 'wave', 'zero-g'];

interface PixelBlockTileProps {
  accent?: AccentSlot;
  className?: string;
  children: ReactNode;
}

function PixelBlockTile({ accent = 'cyan', className = '', children }: PixelBlockTileProps) {
  const tileRef = useRef<HTMLDivElement>(null);
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24, mass: 0.6 });

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = tileRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawRotateX.set((0.5 - py) * 12);
    rawRotateY.set((px - 0.5) * 14);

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
      <span className="px-tile-glare" aria-hidden="true" />
      <span className="px-stud px-stud--tl" aria-hidden="true" />
      <span className="px-stud px-stud--tr" aria-hidden="true" />
      <span className="px-stud px-stud--bl" aria-hidden="true" />
      <span className="px-stud px-stud--br" aria-hidden="true" />
      {children}
    </motion.div>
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
  const [manualMode, setManualMode] = useState<VoxelPhysicsMode | null>(null);

  const lockUntilRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);
  const voxelCount = useMemo(() => getLxVoxelCells().length, []);

  const activeMode = manualMode ?? PAGE_DEFAULT_MODES[activePage] ?? 'monolith';

  // Continuous spring page progress driving all parallax layers simultaneously
  const rawPage = useMotionValue(0);
  const smoothPage = useSpring(rawPage, {
    stiffness: 118,
    damping: 24,
    mass: 0.85,
  });

  useEffect(() => {
    rawPage.set(activePage);
  }, [activePage, rawPage]);

  // Multi-stratum parallax transforms
  const bgParallaxY = useTransform(smoothPage, [0, 2], ['0vh', '-14vh']);
  const clusterFastY = useTransform(smoothPage, [0, 2], ['0vh', '-34vh']);
  const clusterNegY = useTransform(smoothPage, [0, 2], ['-10vh', '22vh']);
  const stageParallaxY = useTransform(smoothPage, [0, 1, 2], ['0vh', '-16vh', '-26vh']);
  const stageScale = useTransform(smoothPage, [0, 1, 2], [1, 0.86, 0.78]);
  const stageOpacity = useTransform(smoothPage, [0, 1, 2], [1, 0.34, 0.26]);
  const deckY = useTransform(smoothPage, (v) => `${-v * 100}dvh`);

  const goToPage = useCallback((nextIndex: number) => {
    const clamped = Math.max(0, Math.min(PAGE_COUNT - 1, nextIndex));
    setActivePage((prev) => {
      if (prev === clamped) return prev;
      lockUntilRef.current = Date.now() + WHEEL_LOCK_MS;
      return clamped;
    });
  }, []);

  const stepPage = useCallback((direction: PageDirection) => {
    if (direction === 0) return;
    const now = Date.now();
    if (now < lockUntilRef.current) return;

    setActivePage((prev) => {
      const next = resolveNextPage(prev, direction, PAGE_COUNT);
      if (next !== prev) {
        lockUntilRef.current = now + WHEEL_LOCK_MS;
      }
      return next;
    });
  }, []);

  const cycleMode = useCallback(() => {
    setManualMode((prev) => {
      const current = prev ?? PAGE_DEFAULT_MODES[activePage] ?? 'monolith';
      const idx = PHYSICS_MODES.indexOf(current);
      return PHYSICS_MODES[(idx + 1) % PHYSICS_MODES.length];
    });
  }, [activePage]);

  // Single-wheel instant snap + keyboard navigation + touch swipe
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dir = normalizeWheelDirection(e.deltaY);
      if (dir !== 0) stepPage(dir);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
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
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const startY = touchStartYRef.current;
      const endY = e.changedTouches[0]?.clientY ?? null;
      touchStartYRef.current = null;
      if (startY === null || endY === null) return;
      const dir = resolveSwipeDirection(startY, endY);
      if (dir !== 0) stepPage(dir);
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [goToPage, stepPage]);

  const modeLabels: Record<VoxelPhysicsMode, string> = {
    monolith: copy.themeUi.crystalMatrix.modeMonolith,
    'zero-g': copy.themeUi.crystalMatrix.modeZeroG,
    wave: copy.themeUi.crystalMatrix.modeWave,
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="px-viewport" data-active-page={activePage}>
        {/* Stratum 0: Deep cosmic pixel grid & aurora parallax */}
        <motion.div
          className="px-parallax-bg"
          style={{ y: bgParallaxY }}
          aria-hidden="true"
        />

        {/* Stratum 1A: Fast positive-parallax floating pixel glass blocks */}
        <motion.div
          className="px-parallax-cluster px-parallax-cluster--fast"
          style={{ y: clusterFastY }}
          aria-hidden="true"
        >
          <span className="px-float-cube px-float-cube--a" />
          <span className="px-float-cube px-float-cube--b" />
          <span className="px-float-cube px-float-cube--c" />
          <span className="px-float-cube px-float-cube--d" />
        </motion.div>

        {/* Stratum 1B: Negative-parallax counter-drifting pixel glass blocks */}
        <motion.div
          className="px-parallax-cluster px-parallax-cluster--neg"
          style={{ y: clusterNegY }}
          aria-hidden="true"
        >
          <span className="px-float-cube px-float-cube--e" />
          <span className="px-float-cube px-float-cube--f" />
          <span className="px-float-cube px-float-cube--g" />
        </motion.div>

        {/* Stratum 2: Persistent 3D Glass Voxel LX Monolith backdrop/hero stage */}
        <motion.div
          className="px-voxel-backdrop"
          data-interactive={activePage === 0 ? 'true' : 'false'}
          style={{ y: stageParallaxY, scale: stageScale, opacity: stageOpacity }}
        >
          <CrystalVoxelCanvas
            mode={activeMode}
            onToggleMode={cycleMode}
            ariaLabel={`${copy.hero.eyebrow} — ${copy.themeUi.crystalMatrix.clickHint}`}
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

          <div className="px-mode-group" role="group" aria-label="3D voxel physics mode">
            {PHYSICS_MODES.map((item) => (
              <button
                key={item}
                type="button"
                className="px-mode-btn"
                aria-pressed={activeMode === item}
                onClick={() => setManualMode(item)}
              >
                {modeLabels[item]}
              </button>
            ))}
          </div>
        </header>

        {/* Right-edge Pixel-Block Pager Rail (replaces native scrollbar) */}
        <nav className="px-pager-rail" aria-label="Page navigation">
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

        {/* Stratum 3: Full-Viewport 3-Screen Snap Deck */}
        <motion.main className="px-deck" style={{ y: deckY }}>
          {/* SCREEN 01: 3D MONOLITH HERO */}
          <section
            className="px-screen px-screen--hero"
            aria-label={copy.pages[0].label}
            aria-hidden={activePage !== 0}
          >
            <div className="px-hero-frame">
              <span className="px-bracket px-bracket--tl" aria-hidden="true" />
              <span className="px-bracket px-bracket--tr" aria-hidden="true" />
              <span className="px-bracket px-bracket--bl" aria-hidden="true" />
              <span className="px-bracket px-bracket--br" aria-hidden="true" />

              <div className="px-hero-bottom">
                <motion.div
                  className="px-hero-copy-block"
                  initial={false}
                  animate={
                    activePage === 0
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0.25, y: -28 }
                  }
                  transition={{ type: 'spring', stiffness: 160, damping: 24 }}
                >
                  <p className="px-eyebrow">{copy.hero.eyebrow}</p>
                  <h1 className="px-headline">{copy.hero.headline}</h1>
                  <p className="px-subline">{copy.hero.subline}</p>
                </motion.div>

                <div className="px-hero-actions">
                  <p className="px-stage-hint">{copy.themeUi.crystalMatrix.clickHint}</p>
                  <button
                    type="button"
                    className="px-scroll-cue"
                    onClick={() => goToPage(1)}
                  >
                    <span className="px-scroll-blocks" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </span>
                    <span>{copy.hero.scrollCue}</span>
                    <span className="px-scroll-arrow" aria-hidden="true">
                      ↓
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* SCREEN 02: PIXEL-BLOCK MOSAIC ABOUT */}
          <section
            className="px-screen px-screen--mosaic"
            aria-label={copy.pages[1].label}
            aria-hidden={activePage !== 1}
          >
            <div className="px-screen-inner">
              <motion.div
                className="px-mosaic-grid"
                initial={false}
                animate={
                  activePage === 1
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0.2, y: activePage < 1 ? 42 : -42 }
                }
                transition={{ type: 'spring', stiffness: 150, damping: 24 }}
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

                <div className="px-mosaic-pillars">
                  {copy.about.pillars.map((pillar) => (
                    <PixelBlockTile
                      key={pillar.code}
                      accent={pillar.accent}
                      className="px-pillar-tile"
                    >
                      <div className="px-pillar-head">
                        <span className="px-pillar-code">{pillar.code}</span>
                        <PixelGlyph glyph={pillar.glyph} accent={pillar.accent} />
                      </div>
                      <h3 className="px-pillar-title">{pillar.title}</h3>
                      <p className="px-pillar-desc">{pillar.description}</p>
                    </PixelBlockTile>
                  ))}
                </div>

                <div className="px-mosaic-metrics">
                  {copy.about.metrics.map((metric, idx) => (
                    <div
                      key={metric.label}
                      className="px-metric-block"
                      data-accent={idx % 2 === 0 ? 'cyan' : 'pink'}
                    >
                      <span className="px-metric-label">{metric.label}</span>
                      <strong className="px-metric-value">{metric.value}</strong>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </section>

          {/* SCREEN 03: PIXEL-BLOCK HIGHLIGHTS & SIGNAL */}
          <section
            className="px-screen px-screen--signals"
            aria-label={copy.pages[2].label}
            aria-hidden={activePage !== 2}
          >
            <div className="px-screen-inner">
              <motion.div
                className="px-signals-layout"
                initial={false}
                animate={
                  activePage === 2
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0.2, y: 48 }
                }
                transition={{ type: 'spring', stiffness: 150, damping: 24 }}
              >
                <div className="px-signals-head">
                  <div>
                    <p className="px-eyebrow">{copy.highlights.eyebrow}</p>
                    <h2 className="px-section-title">{copy.highlights.title}</h2>
                  </div>
                  <p className="px-signals-sub">{copy.highlights.subtitle}</p>
                </div>

                <div className="px-signals-grid">
                  {copy.highlights.items.map((item) => (
                    <PixelBlockTile
                      key={item.id}
                      accent={item.accent}
                      className="px-signal-card"
                    >
                      <div className="px-signal-top">
                        <span className="px-signal-code">{item.code}</span>
                        <span className="px-signal-tag">{item.tag}</span>
                      </div>
                      <h3 className="px-signal-title">{item.title}</h3>
                      <p className="px-signal-summary">{item.summary}</p>
                      <div className="px-signal-matrix" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                        <span />
                      </div>
                    </PixelBlockTile>
                  ))}
                </div>

                <footer className="px-signal-footer">
                  <span className="px-footer-status">
                    <span className="px-hud-dot" aria-hidden="true" />
                    {copy.highlights.statusLabel}
                  </span>
                  <button
                    type="button"
                    className="px-top-btn"
                    onClick={() => goToPage(0)}
                  >
                    ↑ {copy.highlights.backToTop}
                  </button>
                </footer>
              </motion.div>
            </div>
          </section>
        </motion.main>
      </div>
    </MotionConfig>
  );
}
