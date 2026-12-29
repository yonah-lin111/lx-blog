import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useSpring,
} from 'motion/react';
import {
  LX_GRID,
  LX_SLOT_TOKEN_MAP,
  type LxPixelSlot,
} from '../../../config/lxMatrix';
import type {
  ShowcasePost,
  ThemeShowcaseBundle,
} from '../../../config/themeShowcase';

interface DaylightLoupeIslandProps {
  copy: ThemeShowcaseBundle;
}

type LoupeMode = 'follow' | 'drag';

const MIN_ZOOM = 1.2;
const MAX_ZOOM = 2.2;
const DEFAULT_ZOOM = 1.55;
const DEFAULT_DISPERSION = 1.0;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function formatReadout(x: number, y: number, zoom: number): string {
  const rx = String(Math.round(x)).padStart(4, '0');
  const ry = String(Math.round(y)).padStart(4, '0');
  return `X:${rx} Y:${ry} · ${zoom.toFixed(2)}×`;
}

function getXraySlotColor(slot: Exclude<LxPixelSlot, '.'>): string {
  if (slot === 'k') return '#f8f5ff';
  return LX_SLOT_TOKEN_MAP[slot].fallbackHex;
}

function getPaperSlotColor(slot: Exclude<LxPixelSlot, '.'>): string {
  return LX_SLOT_TOKEN_MAP[slot].fallbackHex;
}

function renderLxMark(variant: 'paper' | 'xray') {
  return (
    <div className="loupe-mark-grid" aria-hidden="true">
      {LX_GRID.map((row, rowIndex) =>
        Array.from(row).map((char, colIndex) => {
          const slot = char as LxPixelSlot;
          const color =
            slot === '.'
              ? 'transparent'
              : variant === 'xray'
                ? getXraySlotColor(slot)
                : getPaperSlotColor(slot);
          return (
            <span
              key={`${variant}-${rowIndex}-${colIndex}`}
              className="loupe-mark-cell"
              style={{ backgroundColor: color }}
            />
          );
        }),
      )}
    </div>
  );
}

export default function DaylightLoupeIsland({ copy }: DaylightLoupeIslandProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const coordsRef = useRef<HTMLSpanElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedCardRef = useRef<HTMLButtonElement | null>(null);

  const [mode, setMode] = useState<LoupeMode>(() => {
    if (typeof window === 'undefined') return 'follow';
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const isNarrow = window.innerWidth < 768;
    return isCoarse || isNarrow ? 'drag' : 'follow';
  });
  const [zoom, setZoom] = useState<number>(DEFAULT_ZOOM);
  const [dispersion, setDispersion] = useState<number>(DEFAULT_DISPERSION);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [inspected, setInspected] = useState<ShowcasePost | null>(null);

  const zoomRef = useRef<number>(zoom);
  zoomRef.current = zoom;

  const rawX = useMotionValue(420);
  const rawY = useMotionValue(260);
  const lensX = useSpring(rawX, { stiffness: 260, damping: 28, mass: 0.6 });
  const lensY = useSpring(rawY, { stiffness: 260, damping: 28, mass: 0.6 });

  const ui = copy.themeUi.daylightLoupe;
  const themeMeta = copy.themes.find((item) => item.id === 'daylight-loupe');
  const radiusPx = Math.round(86 + (zoom - MIN_ZOOM) * 74);

  const syncDomLoupe = useCallback((x: number, y: number) => {
    const stage = stageRef.current;
    if (stage) {
      stage.style.setProperty('--loupe-x', `${x.toFixed(1)}px`);
      stage.style.setProperty('--loupe-y', `${y.toFixed(1)}px`);
    }
    if (coordsRef.current) {
      coordsRef.current.textContent = formatReadout(x, y, zoomRef.current);
    }
  }, []);

  // Initialize lens position within stage geometry on mount
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const initialX = clamp(Math.round(rect.width * 0.62), 64, Math.max(64, rect.width - 64));
    const initialY = clamp(Math.round(Math.min(260, rect.height * 0.34)), 64, Math.max(64, rect.height - 64));
    rawX.jump(initialX);
    rawY.jump(initialY);
    lensX.jump(initialX);
    lensY.jump(initialY);
    syncDomLoupe(initialX, initialY);
  }, [lensX, lensY, rawX, rawY, syncDomLoupe]);

  // Write spring coordinates directly to CSS custom properties & readout DOM node (zero React re-renders)
  useEffect(() => {
    const unsubX = lensX.on('change', (latestX) => {
      syncDomLoupe(latestX, lensY.get());
    });
    const unsubY = lensY.on('change', (latestY) => {
      syncDomLoupe(lensX.get(), latestY);
    });
    return () => {
      unsubX();
      unsubY();
    };
  }, [lensX, lensY, syncDomLoupe]);

  // Keep readout zoom text synchronized when zoom slider moves while pointer is stationary
  useEffect(() => {
    if (coordsRef.current) {
      coordsRef.current.textContent = formatReadout(lensX.get(), lensY.get(), zoom);
    }
  }, [lensX, lensY, zoom]);

  // Arrow keys nudge the loupe; Escape closes preview drawer
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && inspected !== null) {
        event.preventDefault();
        setInspected(null);
        return;
      }

      if (inspected !== null) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const step = event.shiftKey ? 56 : 24;
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        rawX.set(clamp(rawX.get() - step, 0, rect.width));
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        rawX.set(clamp(rawX.get() + step, 0, rect.width));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        rawY.set(clamp(rawY.get() - step, 0, rect.height));
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        rawY.set(clamp(rawY.get() + step, 0, rect.height));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inspected, rawX, rawY]);

  // Focus management for optical preview drawer
  useEffect(() => {
    if (inspected !== null) {
      closeBtnRef.current?.focus();
    } else if (lastFocusedCardRef.current) {
      lastFocusedCardRef.current.focus();
      lastFocusedCardRef.current = null;
    }
  }, [inspected]);

  const updatePointerTarget = useCallback(
    (clientX: number, clientY: number) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      rawX.set(clamp(clientX - rect.left, 0, rect.width));
      rawY.set(clamp(clientY - rect.top, 0, rect.height));
    },
    [rawX, rawY],
  );

  const handleStagePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (mode !== 'follow') return;
    updatePointerTarget(event.clientX, event.clientY);
  };

  const handleStagePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (mode !== 'drag') return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('button') || target?.closest('.loupe-glass-ring')) return;
    updatePointerTarget(event.clientX, event.clientY);
  };

  const handleRingPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (mode !== 'drag') return;
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    updatePointerTarget(event.clientX, event.clientY);
  };

  const handleRingPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (mode !== 'drag' || !isDragging) return;
    event.stopPropagation();
    updatePointerTarget(event.clientX, event.clientY);
  };

  const handleRingPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    event.stopPropagation();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setIsDragging(false);
  };

  const openPostDrawer = (
    post: ShowcasePost,
    triggerEl: HTMLButtonElement | null,
  ) => {
    lastFocusedCardRef.current = triggerEl;
    setInspected(post);
  };

  const renderEditorialSheet = (variant: 'paper' | 'xray') => {
    const isXray = variant === 'xray';

    return (
      <div
        className={`loupe-sheet ${isXray ? 'loupe-xray-layer' : 'loupe-paper-layer'}`}
        aria-hidden={isXray ? 'true' : undefined}
      >
        <header className="loupe-masthead">
          <span className="loupe-masthead-id">
            02 / {themeMeta ? themeMeta.name : 'DAYLIGHT LOUPE'}
          </span>
          <span className="loupe-masthead-status">
            {isXray
              ? 'X-RAY // 2PX BAYER HALFTONE · SVG DISP'
              : copy.hero.statusLabel}
          </span>
        </header>

        <section className="loupe-hero">
          <div className="loupe-hero-copy">
            <p className="loupe-hero-eyebrow">{copy.hero.eyebrow}</p>
            {isXray ? (
              <p className="loupe-hero-title">{copy.hero.headline}</p>
            ) : (
              <h1 className="loupe-hero-title">{copy.hero.headline}</h1>
            )}
            <p className="loupe-hero-subline">{copy.hero.subline}</p>
          </div>

          <aside className="loupe-hero-aside">
            <div className="loupe-mark-frame">
              {renderLxMark(variant)}
              <span className="loupe-mark-caption">
                {isXray ? 'MATRIX://20x14·XRAY' : 'LX_MARK // 20x14'}
              </span>
            </div>

            <div className="loupe-metrics">
              {copy.hero.metrics.map((metric) => (
                <div key={`${variant}-${metric.label}`} className="loupe-metric">
                  <span className="loupe-metric-label">{metric.label}</span>
                  <span className="loupe-metric-value">{metric.value}</span>
                </div>
              ))}
            </div>
          </aside>
        </section>

        <section className="loupe-grid" aria-label={themeMeta?.tagline ?? 'Posts'}>
          {copy.posts.map((post) => {
            const categoryLabel = copy.categories[post.category];
            const cardInner = (
              <>
                <div className="loupe-card-top">
                  <div className="loupe-card-meta">
                    <span className="loupe-card-code">
                      {post.code} / {categoryLabel}
                    </span>
                    <span>
                      {post.date} · {post.readTime}
                    </span>
                  </div>
                  <h2 className="loupe-card-title">{post.title}</h2>
                  <p className="loupe-card-excerpt">{post.excerpt}</p>
                </div>

                <div className="loupe-card-footer">
                  <div className="loupe-xray-badge-row">
                    <span
                      className="loupe-xray-badge"
                      data-accent={post.accentSlot}
                    >
                      BAYER:2PX · {post.accentSlot.toUpperCase()}
                    </span>
                    <span className="loupe-xray-badge">
                      CLIP:CIRCLE · 60FPS
                    </span>
                  </div>

                  <div className="loupe-card-action-row">
                    <span className="loupe-card-tags">
                      {post.tags.map((tag) => `#${tag}`).join(' ')}
                    </span>
                    <span className="loupe-card-inspect">
                      {ui.inspectAction} →
                    </span>
                  </div>
                </div>
              </>
            );

            if (isXray) {
              return (
                <div key={`xray-${post.id}`} className="loupe-card">
                  {cardInner}
                </div>
              );
            }

            return (
              <button
                key={`paper-${post.id}`}
                type="button"
                className="loupe-card"
                onClick={(event) => openPostDrawer(post, event.currentTarget)}
              >
                {cardInner}
              </button>
            );
          })}
        </section>
      </div>
    );
  };

  const stageStyle = {
    '--loupe-radius': `${radiusPx}px`,
    '--loupe-dispersion': String(dispersion),
  } as CSSProperties;

  return (
    <MotionConfig reducedMotion="user">
      {/* Inline SVG optical turbulence & displacement filter (zero external requests) */}
      <svg className="loupe-svg-defs" aria-hidden="true">
        <defs>
          <filter
            id="lx-optical-refract"
            x="-12%"
            y="-12%"
            width="124%"
            height="124%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.016"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={Number((6 * dispersion).toFixed(2))}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <main className="loupe-bench">
        <section className="loupe-controls" aria-label={themeMeta?.name ?? 'Optical controls'}>
          <div className="loupe-controls-left">
            <div className="loupe-mode-switch" role="group" aria-label="Loupe tracking mode">
              <button
                type="button"
                className="loupe-mode-btn"
                aria-pressed={mode === 'follow'}
                onClick={() => setMode('follow')}
              >
                {ui.modeFollow}
              </button>
              <button
                type="button"
                className="loupe-mode-btn"
                aria-pressed={mode === 'drag'}
                onClick={() => setMode('drag')}
              >
                {ui.modeDrag}
              </button>
            </div>
            <p className="loupe-hint">{ui.hintText}</p>
          </div>

          <div className="loupe-controls-right">
            <label className="loupe-slider-group">
              <span className="loupe-slider-label">{ui.zoomLabel}</span>
              <input
                type="range"
                className="loupe-slider"
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={0.05}
                value={zoom}
                onChange={(event) => setZoom(Number(event.target.value))}
              />
              <span className="loupe-slider-value">{zoom.toFixed(2)}×</span>
            </label>

            <label className="loupe-slider-group">
              <span className="loupe-slider-label">{ui.dispersionLabel}</span>
              <input
                type="range"
                className="loupe-slider"
                min={0}
                max={2}
                step={0.1}
                value={dispersion}
                onChange={(event) => setDispersion(Number(event.target.value))}
              />
              <span className="loupe-slider-value">{dispersion.toFixed(1)}</span>
            </label>
          </div>
        </section>

        <div
          ref={stageRef}
          className="loupe-stage"
          data-mode={mode}
          style={stageStyle}
          onPointerMove={handleStagePointerMove}
          onPointerDown={handleStagePointerDown}
        >
          {/* Layer 1: Base Paper-White Editorial Layer */}
          {renderEditorialSheet('paper')}

          {/* Layer 2: Pixel-Aligned 2px Bayer Halftone X-Ray Reveal Layer */}
          {renderEditorialSheet('xray')}

          {/* Layer 3: Optical Chromatic Loupe Ring */}
          <div
            className="loupe-glass-ring"
            data-draggable={mode === 'drag' ? 'true' : 'false'}
            data-dragging={isDragging ? 'true' : 'false'}
            onPointerDown={handleRingPointerDown}
            onPointerMove={handleRingPointerMove}
            onPointerUp={handleRingPointerUp}
            onPointerCancel={handleRingPointerUp}
            aria-hidden="true"
          >
            <span className="loupe-refract-rim" />
            <span className="loupe-specular-arc" />
            <span className="loupe-crosshair" />
            <span ref={coordsRef} className="loupe-readout">
              {formatReadout(420, 260, zoom)}
            </span>
          </div>
        </div>
      </main>

      {/* Frosted Translucent Optical Preview Drawer */}
      <AnimatePresence>
        {inspected && (
          <motion.div
            className="loupe-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setInspected(null);
              }
            }}
          >
            <motion.aside
              className="loupe-drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="loupe-drawer-heading"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            >
              <div className="loupe-drawer-header">
                <span className="loupe-drawer-code">
                  {inspected.code} / {copy.categories[inspected.category]}
                </span>
                <button
                  ref={closeBtnRef}
                  type="button"
                  className="loupe-drawer-close"
                  onClick={() => setInspected(null)}
                >
                  {ui.closeDrawer}
                </button>
              </div>

              <h2 id="loupe-drawer-heading" className="loupe-drawer-title">
                {inspected.title}
              </h2>

              <div className="loupe-drawer-meta">
                <span>{inspected.date}</span>
                <span>·</span>
                <span>{inspected.readTime}</span>
                <span>·</span>
                <span>SLOT:{inspected.accentSlot.toUpperCase()}</span>
              </div>

              <p className="loupe-drawer-excerpt">{inspected.excerpt}</p>

              <div className="loupe-drawer-tags">
                {inspected.tags.map((tag) => (
                  <span key={tag} className="loupe-drawer-tag">
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="loupe-drawer-specimen">
                <span className="loupe-drawer-specimen-head">
                  OPTICAL SPECIMEN // BAYER 2PX
                </span>
                <span>
                  LENS: {zoom.toFixed(2)}× (R={radiusPx}px) · PRISM: {dispersion.toFixed(1)}
                </span>
                <span>
                  MATERIAL: {themeMeta?.materialLabel ?? 'Chromatic Refractive Glass'}
                </span>
                <span>
                  ENGINE: {themeMeta?.pixelEngineLabel ?? '1px Grid + 2px Halftone X-Ray'}
                </span>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
