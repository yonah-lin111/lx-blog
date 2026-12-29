import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  LX_GRID,
  LX_SLOT_TOKEN_MAP,
  type LxPixelSlot,
} from '../../../config/lxMatrix';
import type {
  ShowcasePost,
  ThemeShowcaseBundle,
} from '../../../config/themeShowcase';
import DitherStageCanvas, {
  type DitherGrainSize,
  type DitherPaletteMode,
  type NormalizedPoint,
  type ShockSignal,
} from './DitherStageCanvas';

export interface DitherStageIslandProps {
  copy: ThemeShowcaseBundle;
}

const GRAIN_OPTIONS: readonly DitherGrainSize[] = [2, 4, 8];
const PALETTE_OPTIONS: readonly DitherPaletteMode[] = ['neon', 'ice', 'magenta'];

function toWebGLPoint(clientX: number, clientY: number): NormalizedPoint {
  const width = Math.max(window.innerWidth, 1);
  const height = Math.max(window.innerHeight, 1);
  return {
    x: Math.min(Math.max(clientX / width, 0), 1),
    y: Math.min(Math.max(1 - clientY / height, 0), 1),
  };
}

function getElementCenterPoint(el: HTMLElement): NormalizedPoint {
  const rect = el.getBoundingClientRect();
  return toWebGLPoint(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
}

function LxPixelMark() {
  return (
    <div className="lx-mark" aria-hidden="true">
      {LX_GRID.map((row, rowIndex) => (
        <div className="lx-mark-row" key={rowIndex}>
          {Array.from(row).map((ch, colIndex) => {
            const slot = ch as LxPixelSlot;
            if (slot === '.') {
              return <span className="lx-pixel" key={colIndex} />;
            }
            const token = LX_SLOT_TOKEN_MAP[slot];
            const style = {
              '--pixel-color': `var(${token.cssVar}, ${token.fallbackHex})`,
            } as CSSProperties;
            return <span className="lx-pixel" style={style} key={colIndex} />;
          })}
        </div>
      ))}
    </div>
  );
}

export default function DitherStageIsland({ copy }: DitherStageIslandProps) {
  const ui = copy.themeUi.ditherStage;

  const [grain, setGrain] = useState<DitherGrainSize>(4);
  const [palette, setPalette] = useState<DitherPaletteMode>('neon');
  const [paused, setPaused] = useState<boolean>(false);
  const [warpActive, setWarpActive] = useState<boolean>(false);
  const [webglFallback, setWebglFallback] = useState<boolean>(false);
  const [focusPoint, setFocusPoint] = useState<NormalizedPoint | null>(null);
  const [selectedPost, setSelectedPost] = useState<ShowcasePost | null>(null);
  const [shockSignal, setShockSignal] = useState<ShockSignal | null>(null);
  const [pointerHud, setPointerHud] = useState<{ x: string; y: string }>({
    x: '0.50',
    y: '0.50',
  });

  const shockSeqRef = useRef<number>(0);
  const hudFrameRef = useRef<number>(0);
  const latestCoordsRef = useRef<NormalizedPoint>({ x: 0.5, y: 0.5 });

  const emitShock = useCallback((point: NormalizedPoint) => {
    shockSeqRef.current += 1;
    setShockSignal({
      x: point.x,
      y: point.y,
      seq: shockSeqRef.current,
    });
  }, []);

  const handleWebGLFallback = useCallback(() => {
    setWebglFallback(true);
  }, []);

  useEffect(() => {
    const releaseWarp = () => setWarpActive(false);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedPost(null);
      }
    };

    window.addEventListener('pointerup', releaseWarp);
    window.addEventListener('pointercancel', releaseWarp);
    window.addEventListener('blur', releaseWarp);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('pointerup', releaseWarp);
      window.removeEventListener('pointercancel', releaseWarp);
      window.removeEventListener('blur', releaseWarp);
      window.removeEventListener('keydown', handleKeyDown);
      if (hudFrameRef.current !== 0) {
        cancelAnimationFrame(hudFrameRef.current);
      }
    };
  }, []);

  const handleStagePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      latestCoordsRef.current = toWebGLPoint(event.clientX, event.clientY);
      if (hudFrameRef.current !== 0) return;
      hudFrameRef.current = requestAnimationFrame(() => {
        hudFrameRef.current = 0;
        const nx = latestCoordsRef.current.x.toFixed(2);
        const ny = latestCoordsRef.current.y.toFixed(2);
        setPointerHud((prev) =>
          prev.x === nx && prev.y === ny ? prev : { x: nx, y: ny },
        );
      });
    },
    [],
  );

  const handleStagePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('button, a, input, [data-dither-interactive="true"]')) {
        return;
      }
      const point = toWebGLPoint(event.clientX, event.clientY);
      setWarpActive(true);
      emitShock(point);
    },
    [emitShock],
  );

  const handleCardEnter = useCallback(
    (event: MouseEvent<HTMLButtonElement> | FocusEvent<HTMLButtonElement>) => {
      setFocusPoint(getElementCenterPoint(event.currentTarget));
    },
    [],
  );

  const handleCardLeave = useCallback(() => {
    setFocusPoint(null);
  }, []);

  const handleCardClick = useCallback(
    (post: ShowcasePost, event: MouseEvent<HTMLButtonElement>) => {
      const center = getElementCenterPoint(event.currentTarget);
      setFocusPoint(center);
      emitShock(center);
      setSelectedPost((prev) => (prev?.id === post.id ? null : post));
    },
    [emitShock],
  );

  const warpStatusText = paused
    ? 'PAUSED'
    : warpActive
      ? 'WARP: ACTIVE'
      : 'WARP: IDLE';

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="dither-stage-root"
        data-warp={warpActive ? 'true' : 'false'}
        data-paused={paused ? 'true' : 'false'}
        onPointerMove={handleStagePointerMove}
        onPointerDown={handleStagePointerDown}
      >
        {webglFallback ? (
          <div
            className="dither-css-fallback"
            data-palette={palette}
            aria-hidden="true"
          />
        ) : (
          <DitherStageCanvas
            grain={grain}
            palette={palette}
            paused={paused}
            warpActive={warpActive}
            focusPoint={focusPoint}
            shockSignal={shockSignal}
            onFallback={handleWebGLFallback}
          />
        )}

        <main className="dither-stage-content">
          {webglFallback && (
            <div
              className="dither-glass dither-fallback-banner"
              role="status"
              aria-live="polite"
            >
              {ui.fallbackNotice}
            </div>
          )}

          {/* Top Glass Telemetry HUD */}
          <header className="dither-glass dither-hud-bar">
            <div className="dither-hud-group">
              <span className="dither-hud-signal">
                <span className="dither-hud-dot" aria-hidden="true" />
                <span>[LX] SIGNAL://DITHER-8X8</span>
              </span>
              <span className="dither-hud-pill">
                {ui.grainLabel}: {grain}PX
              </span>
              <span
                className="dither-hud-pill"
                data-active={warpActive ? 'true' : 'false'}
              >
                {warpStatusText}
              </span>
              <span className="dither-hud-pill">
                PTR {pointerHud.x}, {pointerHud.y}
              </span>
            </div>
            <span className="dither-hud-hint">{ui.holdHint}</span>
          </header>

          {/* Ultra-thin Frosted Glass Hero Panel */}
          <section className="dither-glass dither-hero-glass">
            <div className="dither-hero-mark-frame">
              <LxPixelMark />
              <span className="dither-hero-mark-caption">20×14 BAYER MATRIX</span>
            </div>

            <div className="dither-hero-body">
              <p className="dither-hero-eyebrow">{copy.hero.eyebrow}</p>
              <h1 className="dither-hero-title">{copy.hero.headline}</h1>
              <p className="dither-hero-subline">{copy.hero.subline}</p>

              <div className="dither-hero-footer">
                <div className="dither-hero-metrics">
                  {copy.hero.metrics.map((metric) => (
                    <span className="dither-metric-chip" key={metric.label}>
                      <span className="dither-metric-label">{metric.label}</span>
                      <span className="dither-metric-value">{metric.value}</span>
                    </span>
                  ))}
                </div>
                <span className="dither-hero-status">{copy.hero.statusLabel}</span>
              </div>
            </div>
          </section>

          {/* Inline Translucent Detail Bar for Selected Post */}
          <AnimatePresence>
            {selectedPost && (
              <motion.section
                key={selectedPost.id}
                className="dither-glass dither-detail-bar"
                data-dither-interactive="true"
                aria-label={selectedPost.title}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
              >
                <div className="dither-detail-head">
                  <div className="dither-detail-meta">
                    <span>[{selectedPost.code}]</span>
                    <span>{copy.categories[selectedPost.category]}</span>
                    <span>{selectedPost.date}</span>
                    <span>{selectedPost.readTime}</span>
                  </div>
                  <button
                    type="button"
                    className="dither-detail-close"
                    onClick={() => setSelectedPost(null)}
                  >
                    ESC ×
                  </button>
                </div>
                <h2 className="dither-detail-title">{selectedPost.title}</h2>
                <p className="dither-detail-excerpt">{selectedPost.excerpt}</p>
                <div className="dither-detail-tags">
                  {selectedPost.tags.map((tag) => (
                    <span className="dither-tag" key={tag}>
                      #{tag}
                    </span>
                  ))}
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {/* 3-Column Translucent Glass Matrix Post Cards */}
          <section className="dither-post-grid" aria-label={copy.hero.eyebrow}>
            {copy.posts.map((post) => {
              const isSelected = selectedPost?.id === post.id;
              return (
                <button
                  key={post.id}
                  type="button"
                  className="dither-post-card"
                  data-accent={post.accentSlot}
                  data-selected={isSelected ? 'true' : 'false'}
                  aria-pressed={isSelected}
                  onMouseEnter={handleCardEnter}
                  onMouseLeave={handleCardLeave}
                  onFocus={handleCardEnter}
                  onBlur={handleCardLeave}
                  onClick={(event) => handleCardClick(post, event)}
                >
                  <div className="dither-card-top">
                    <span className="dither-card-code">[{post.code}]</span>
                    <span className="dither-card-category">
                      {copy.categories[post.category]}
                    </span>
                  </div>
                  <h2 className="dither-card-title">{post.title}</h2>
                  <p className="dither-card-excerpt">{post.excerpt}</p>
                  <div className="dither-card-bottom">
                    <span>
                      {post.date} · {post.readTime}
                    </span>
                    <span className="dither-tag-list">
                      {post.tags.slice(0, 2).map((tag) => (
                        <span className="dither-tag" key={tag}>
                          #{tag}
                        </span>
                      ))}
                    </span>
                  </div>
                </button>
              );
            })}
          </section>
        </main>

        {/* Bottom Floating Glass Shader Console */}
        <aside
          className="dither-console"
          data-dither-interactive="true"
          aria-label="Shader Console"
        >
          <div className="dither-console-group" role="group" aria-label={ui.grainLabel}>
            <span className="dither-console-label">{ui.grainLabel}:</span>
            {GRAIN_OPTIONS.map((size) => (
              <button
                key={size}
                type="button"
                className="dither-console-btn"
                aria-pressed={grain === size}
                onClick={() => setGrain(size)}
              >
                {size}px
              </button>
            ))}
          </div>

          <span className="dither-console-sep" aria-hidden="true" />

          <div
            className="dither-console-group"
            role="group"
            aria-label={ui.paletteLabel}
          >
            <span className="dither-console-label">{ui.paletteLabel}:</span>
            {PALETTE_OPTIONS.map((mode) => (
              <button
                key={mode}
                type="button"
                className="dither-console-btn"
                aria-pressed={palette === mode}
                onClick={() => setPalette(mode)}
              >
                <span
                  className="dither-swatch-dot"
                  data-palette={mode}
                  aria-hidden="true"
                />
                <span>{ui.palettes[mode]}</span>
              </button>
            ))}
          </div>

          <span className="dither-console-sep" aria-hidden="true" />

          <div
            className="dither-console-group"
            role="group"
            aria-label={ui.motionLabel}
          >
            <span className="dither-console-label">{ui.motionLabel}:</span>
            <button
              type="button"
              className="dither-console-btn"
              aria-pressed={!paused}
              onClick={() => setPaused((prev) => !prev)}
            >
              {paused ? '▶' : '❚❚'}
            </button>
          </div>
        </aside>
      </div>
    </MotionConfig>
  );
}
