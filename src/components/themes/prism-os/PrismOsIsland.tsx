import {
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  type SyntheticEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AnimatePresence,
  MotionConfig,
  type PanInfo,
  motion,
  useDragControls,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  LX_GRID,
  LX_SLOT_TOKEN_MAP,
  type LxPixelSlot,
} from '../../../config/lxMatrix';
import type {
  ShowcaseCategory,
  ShowcasePost,
  ThemeShowcaseBundle,
} from '../../../config/themeShowcase';
import {
  TERMINAL_PROMPT,
  executeTerminalCommand,
} from './terminal';

type WindowId = 'hero' | 'feed' | 'term';
type LayoutMode = 'cascade' | 'grid';

interface WindowState {
  id: WindowId;
  x: number;
  y: number;
  z: number;
  minimized: boolean;
}

interface PrismOsIslandProps {
  copy: ThemeShowcaseBundle;
}

const CATEGORY_ORDER: readonly ShowcaseCategory[] = [
  'all',
  'architecture',
  'graphics',
  'notes',
];

const WINDOW_WIDTHS: Record<WindowId, number> = {
  hero: 468,
  feed: 560,
  term: 610,
};

function clampCoord(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

function getCascadePositions(stageWidth: number): Record<WindowId, { x: number; y: number }> {
  const safeWidth = Math.max(stageWidth, 920);
  return {
    hero: {
      x: 28,
      y: 22,
    },
    feed: {
      x: clampCoord(Math.round(safeWidth * 0.44), 340, safeWidth - WINDOW_WIDTHS.feed - 24),
      y: 34,
    },
    term: {
      x: clampCoord(Math.round(safeWidth * 0.14), 28, safeWidth - WINDOW_WIDTHS.term - 24),
      y: 348,
    },
  };
}

function getGridPositions(stageWidth: number): Record<WindowId, { x: number; y: number }> {
  const safeWidth = Math.max(stageWidth, 920);
  const rightX = clampCoord(
    WINDOW_WIDTHS.hero + 44,
    360,
    safeWidth - WINDOW_WIDTHS.feed - 24,
  );
  return {
    hero: { x: 24, y: 20 },
    feed: { x: rightX, y: 20 },
    term: { x: 24, y: 404 },
  };
}

interface PrismWindowProps {
  id: WindowId;
  title: string;
  winState: WindowState;
  isFocused: boolean;
  isCompact: boolean;
  constraintsRef: RefObject<HTMLDivElement | null>;
  onFocus: (id: WindowId) => void;
  onMinimize: (id: WindowId) => void;
  onDragCommit: (id: WindowId, dx: number, dy: number) => void;
  children: ReactNode;
}

function PrismWindow({
  id,
  title,
  winState,
  isFocused,
  isCompact,
  constraintsRef,
  onFocus,
  onMinimize,
  onDragCommit,
  children,
}: PrismWindowProps) {
  const dragControls = useDragControls();

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (isCompact) return;
    onDragCommit(id, info.offset.x, info.offset.y);
  };

  return (
    <motion.section
      className={`prism-window prism-window--${id}`}
      data-focused={isFocused ? 'true' : 'false'}
      aria-label={title}
      drag={!isCompact}
      dragControls={dragControls}
      dragListener={false}
      dragConstraints={constraintsRef}
      dragElastic={0.04}
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      onPointerDown={() => onFocus(id)}
      initial={{
        opacity: 0,
        scale: 0.96,
        x: isCompact ? 0 : winState.x,
        y: isCompact ? 0 : winState.y,
      }}
      animate={{
        opacity: 1,
        scale: 1,
        x: isCompact ? 0 : winState.x,
        y: isCompact ? 0 : winState.y,
      }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 280, damping: 28 }}
      style={{ zIndex: isCompact ? 'auto' : winState.z }}
    >
      <header
        className="prism-window-header"
        onPointerDown={(event) => {
          onFocus(id);
          if (!isCompact) {
            dragControls.start(event);
          }
        }}
      >
        <div className="prism-window-title-group">
          <span className="prism-window-glyph" aria-hidden="true" />
          <span>{title}</span>
        </div>
        <div className="prism-window-controls">
          <button
            type="button"
            className="prism-win-btn"
            aria-label={`Minimize ${title}`}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              onMinimize(id);
            }}
          >
            -
          </button>
          <button
            type="button"
            className="prism-win-btn"
            aria-label={`Hide ${title}`}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              onMinimize(id);
            }}
          >
            ×
          </button>
        </div>
      </header>
      <div className="prism-window-body">{children}</div>
    </motion.section>
  );
}

function PrismLxMark() {
  const pixels = useMemo(() => {
    const list: { key: string; color: string }[] = [];
    LX_GRID.forEach((row, y) => {
      for (let x = 0; x < row.length; x += 1) {
        const ch = row[x] as LxPixelSlot;
        if (ch === '.') {
          list.push({ key: `${x}-${y}`, color: 'transparent' });
        } else {
          const token = LX_SLOT_TOKEN_MAP[ch];
          list.push({
            key: `${x}-${y}`,
            color: `var(${token.cssVar}, ${token.fallbackHex})`,
          });
        }
      }
    });
    return list;
  }, []);

  return (
    <div className="prism-lx-mark-frame" aria-hidden="true">
      <div className="prism-lx-mark">
        {pixels.map((pixel) => (
          <span
            key={pixel.key}
            className="prism-lx-pixel"
            style={{ backgroundColor: pixel.color }}
          />
        ))}
      </div>
    </div>
  );
}

export default function PrismOsIsland({ copy }: PrismOsIslandProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const termOutputRef = useRef<HTMLDivElement>(null);
  const termInputRef = useRef<HTMLInputElement>(null);

  const [isCompact, setIsCompact] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 899px)').matches;
  });
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('cascade');
  const [focused, setFocused] = useState<WindowId | null>('hero');
  const [, setZCounter] = useState<number>(20);
  const [category, setCategory] = useState<ShowcaseCategory>('all');
  const [selectedPost, setSelectedPost] = useState<ShowcasePost>(copy.posts[0]);
  const [glitchMode, setGlitchMode] = useState<boolean>(false);

  const [termInput, setTermInput] = useState<string>('');
  const [termLines, setTermLines] = useState<string[]>([
    copy.themeUi.prismOs.termWelcome,
  ]);
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  const [windows, setWindows] = useState<Record<WindowId, WindowState>>(() => {
    const initialWidth = typeof window === 'undefined' ? 1280 : window.innerWidth;
    const pos = getCascadePositions(initialWidth);
    return {
      hero: { id: 'hero', x: pos.hero.x, y: pos.hero.y, z: 12, minimized: false },
      feed: { id: 'feed', x: pos.feed.x, y: pos.feed.y, z: 11, minimized: false },
      term: { id: 'term', x: pos.term.x, y: pos.term.y, z: 13, minimized: false },
    };
  });

  // Spring-following dual pink/cyan aurora glow behind windows
  const pointerX = useMotionValue(42);
  const pointerY = useMotionValue(36);
  const pinkX = useSpring(pointerX, { stiffness: 95, damping: 24 });
  const pinkY = useSpring(pointerY, { stiffness: 95, damping: 24 });
  const cyanX = useSpring(
    useTransform(pointerX, (value) => clampCoord(100 - value * 0.65, 18, 86)),
    { stiffness: 70, damping: 26 },
  );
  const cyanY = useSpring(
    useTransform(pointerY, (value) => clampCoord(value * 0.72 + 16, 16, 84)),
    { stiffness: 70, damping: 26 },
  );

  const pinkLeft = useTransform(pinkX, (value) => `${value}%`);
  const pinkTop = useTransform(pinkY, (value) => `${value}%`);
  const cyanLeft = useTransform(cyanX, (value) => `${value}%`);
  const cyanTop = useTransform(cyanY, (value) => `${value}%`);

  // Track < 900px responsive breakpoint
  useEffect(() => {
    const media = window.matchMedia('(max-width: 899px)');
    const handleChange = () => setIsCompact(media.matches);
    handleChange();
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  // Escape unfocuses active window
  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setFocused(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Auto-scroll terminal output when new lines arrive
  useEffect(() => {
    const outputEl = termOutputRef.current;
    if (outputEl) {
      outputEl.scrollTop = outputEl.scrollHeight;
    }
  }, [termLines]);

  const filteredPosts = useMemo(() => {
    if (category === 'all') return copy.posts;
    return copy.posts.filter((post) => post.category === category);
  }, [category, copy.posts]);

  const activeWindowCount = useMemo(() => {
    return (Object.values(windows) as WindowState[]).filter((w) => !w.minimized).length;
  }, [windows]);

  const bringToFront = (id: WindowId) => {
    setZCounter((prev) => {
      const next = prev + 1;
      setWindows((current) => ({
        ...current,
        [id]: { ...current[id], z: next, minimized: false },
      }));
      return next;
    });
    setFocused(id);
  };

  const minimizeWindow = (id: WindowId) => {
    setWindows((current) => ({
      ...current,
      [id]: { ...current[id], minimized: true },
    }));
    setFocused((prev) => (prev === id ? null : prev));
  };

  const toggleDockWindow = (id: WindowId) => {
    const target = windows[id];
    if (target.minimized || focused !== id) {
      bringToFront(id);
      if (id === 'term') {
        requestAnimationFrame(() => termInputRef.current?.focus());
      }
    } else {
      minimizeWindow(id);
    }
  };

  const commitWindowDrag = (id: WindowId, dx: number, dy: number) => {
    const desktopWidth = desktopRef.current?.clientWidth ?? window.innerWidth;
    const desktopHeight = desktopRef.current?.clientHeight ?? window.innerHeight - 54;
    const maxX = Math.max(16, desktopWidth - WINDOW_WIDTHS[id] - 16);
    const maxY = Math.max(16, desktopHeight - 160);

    setWindows((current) => {
      const target = current[id];
      return {
        ...current,
        [id]: {
          ...target,
          x: Math.round(clampCoord(target.x + dx, 12, maxX)),
          y: Math.round(clampCoord(target.y + dy, 12, maxY)),
        },
      };
    });
  };

  const applyLayout = (mode: LayoutMode) => {
    const width = desktopRef.current?.clientWidth ?? window.innerWidth;
    const positions =
      mode === 'cascade' ? getCascadePositions(width) : getGridPositions(width);
    setLayoutMode(mode);
    setZCounter((prev) => {
      const base = prev + 1;
      setWindows({
        hero: { id: 'hero', x: positions.hero.x, y: positions.hero.y, z: base + 1, minimized: false },
        feed: { id: 'feed', x: positions.feed.x, y: positions.feed.y, z: base, minimized: false },
        term: { id: 'term', x: positions.term.x, y: positions.term.y, z: base + 2, minimized: false },
      });
      return base + 3;
    });
  };

  const resetDesktop = () => {
    setGlitchMode(false);
    setCategory('all');
    setSelectedPost(copy.posts[0]);
    applyLayout('cascade');
    setFocused('hero');
  };

  const handleTerminalSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = termInput.trim();
    if (!trimmed) return;

    setCmdHistory((prev) => [...prev.slice(-24), trimmed]);
    setHistoryIndex(-1);

    const result = executeTerminalCommand(trimmed, {
      posts: copy.posts,
      helpOutput: copy.themeUi.prismOs.termHelpOutput,
      glitchMode,
      category,
    });

    switch (result.effect.type) {
      case 'open_post': {
        setSelectedPost(result.effect.post);
        setCategory('all');
        bringToFront('feed');
        break;
      }
      case 'filter': {
        const nextCat = result.effect.category;
        setCategory(nextCat);
        const matching =
          nextCat === 'all'
            ? copy.posts
            : copy.posts.filter((p) => p.category === nextCat);
        if (matching.length > 0) {
          setSelectedPost(matching[0]);
        }
        bringToFront('feed');
        break;
      }
      case 'toggle_glitch': {
        setGlitchMode(result.effect.nextGlitch);
        break;
      }
      case 'reset_windows': {
        resetDesktop();
        break;
      }
      case 'clear': {
        setTermLines([]);
        setTermInput('');
        return;
      }
      case 'none':
        break;
    }

    if (result.lines.length > 0) {
      setTermLines((prev) => [...prev.slice(-36), ...result.lines]);
    }
    setTermInput('');
  };

  const handleTerminalKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIndex =
        historyIndex === -1 ? cmdHistory.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setTermInput(cmdHistory[nextIndex]);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyIndex === -1) return;
      if (historyIndex >= cmdHistory.length - 1) {
        setHistoryIndex(-1);
        setTermInput('');
      } else {
        const nextIndex = historyIndex + 1;
        setHistoryIndex(nextIndex);
        setTermInput(cmdHistory[nextIndex]);
      }
    }
  };

  const ui = copy.themeUi.prismOs;

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={stageRef}
        className={`prism-stage ${glitchMode ? 'is-glitch' : ''}`}
        onPointerMove={(event) => {
          const rect = stageRef.current?.getBoundingClientRect();
          if (!rect || rect.width === 0 || rect.height === 0) return;
          pointerX.set(((event.clientX - rect.left) / rect.width) * 100);
          pointerY.set(((event.clientY - rect.top) / rect.height) * 100);
        }}
      >
        {/* Dual Pink / Cyan Spring Aurora Layer */}
        <div className="prism-aurora-layer" aria-hidden="true">
          <motion.div
            className="prism-aurora-orb prism-aurora-orb--pink"
            style={{ left: pinkLeft, top: pinkTop }}
          />
          <motion.div
            className="prism-aurora-orb prism-aurora-orb--cyan"
            style={{ left: cyanLeft, top: cyanTop }}
          />
        </div>

        {/* Top OS Telemetry Bar */}
        <header className="prism-topbar">
          <div className="prism-topbar-brand">
            <span className="prism-topbar-badge">LX</span>
            <span>PRISM://OS v2.0</span>
          </div>

          <span className="prism-topbar-sep" aria-hidden="true" />

          <div className="prism-topbar-meta">
            <span
              className={`prism-status-dot ${glitchMode ? 'prism-status-dot--glitch' : ''}`}
              aria-hidden="true"
            />
            <span>{activeWindowCount}/3 ACTIVE</span>
          </div>

          <span className="prism-topbar-sep" aria-hidden="true" />

          <div className="prism-topbar-actions">
            <button
              type="button"
              className="prism-btn"
              data-active={layoutMode === 'cascade' ? 'true' : 'false'}
              onClick={() => applyLayout('cascade')}
            >
              {ui.layoutCascade}
            </button>
            <button
              type="button"
              className="prism-btn"
              data-active={layoutMode === 'grid' ? 'true' : 'false'}
              onClick={() => applyLayout('grid')}
            >
              {ui.layoutGrid}
            </button>
          </div>
        </header>

        {/* Desktop Workspace */}
        <main ref={desktopRef} className="prism-desktop">
          <AnimatePresence>
            {!windows.hero.minimized && (
              <PrismWindow
                key="hero"
                id="hero"
                title={ui.windowHeroTitle}
                winState={windows.hero}
                isFocused={focused === 'hero'}
                isCompact={isCompact}
                constraintsRef={desktopRef}
                onFocus={bringToFront}
                onMinimize={minimizeWindow}
                onDragCommit={commitWindowDrag}
              >
                <div className="prism-hero-top">
                  <PrismLxMark />
                  <div>
                    <p className="prism-hero-eyebrow">{copy.hero.eyebrow}</p>
                    <p className="prism-hero-status">{copy.hero.statusLabel}</p>
                  </div>
                </div>

                <h1 className="prism-hero-headline">{copy.hero.headline}</h1>
                <p className="prism-hero-subline">{copy.hero.subline}</p>

                <div className="prism-metrics">
                  {copy.hero.metrics.map((metric) => (
                    <div key={metric.label} className="prism-metric-card">
                      <span className="prism-metric-label">{metric.label}</span>
                      <span className="prism-metric-value">{metric.value}</span>
                    </div>
                  ))}
                </div>

                <div className="prism-hero-actions">
                  <button
                    type="button"
                    className="prism-btn prism-btn--accent"
                    onClick={() => {
                      bringToFront('term');
                      requestAnimationFrame(() => termInputRef.current?.focus());
                    }}
                  >
                    &gt; {ui.windowTermTitle}
                  </button>
                  <button
                    type="button"
                    className="prism-btn prism-btn--cyan"
                    onClick={() => bringToFront('feed')}
                  >
                    # {ui.windowFeedTitle}
                  </button>
                </div>
              </PrismWindow>
            )}

            {!windows.feed.minimized && (
              <PrismWindow
                key="feed"
                id="feed"
                title={ui.windowFeedTitle}
                winState={windows.feed}
                isFocused={focused === 'feed'}
                isCompact={isCompact}
                constraintsRef={desktopRef}
                onFocus={bringToFront}
                onMinimize={minimizeWindow}
                onDragCommit={commitWindowDrag}
              >
                <div className="prism-feed-tabs" role="tablist" aria-label={ui.windowFeedTitle}>
                  {CATEGORY_ORDER.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={category === cat}
                      className="prism-btn"
                      data-active={category === cat ? 'true' : 'false'}
                      onClick={() => {
                        setCategory(cat);
                        const nextList =
                          cat === 'all'
                            ? copy.posts
                            : copy.posts.filter((p) => p.category === cat);
                        if (
                          nextList.length > 0 &&
                          !nextList.some((p) => p.id === selectedPost.id)
                        ) {
                          setSelectedPost(nextList[0]);
                        }
                      }}
                    >
                      {copy.categories[cat]}
                    </button>
                  ))}
                </div>

                <div className="prism-feed-list" role="listbox" aria-label={ui.windowFeedTitle}>
                  {filteredPosts.map((post) => {
                    const isSelected = post.id === selectedPost.id;
                    return (
                      <button
                        key={post.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className="prism-feed-item"
                        data-selected={isSelected ? 'true' : 'false'}
                        onClick={() => setSelectedPost(post)}
                      >
                        <span className="prism-feed-code">{post.code}</span>
                        <span className="prism-feed-title">{post.title}</span>
                        <span className="prism-feed-time">{post.readTime}</span>
                      </button>
                    );
                  })}
                </div>

                <article className="prism-post-preview" aria-live="polite">
                  <div className="prism-preview-meta">
                    <span>
                      {selectedPost.code} / {copy.categories[selectedPost.category]}
                    </span>
                    <span>
                      {selectedPost.date} · {selectedPost.readTime}
                    </span>
                  </div>
                  <h2 className="prism-preview-title">{selectedPost.title}</h2>
                  <p className="prism-preview-excerpt">{selectedPost.excerpt}</p>
                  <div className="prism-preview-tags">
                    {selectedPost.tags.map((tag) => (
                      <span key={tag} className="prism-tag">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </article>
              </PrismWindow>
            )}

            {!windows.term.minimized && (
              <PrismWindow
                key="term"
                id="term"
                title={ui.windowTermTitle}
                winState={windows.term}
                isFocused={focused === 'term'}
                isCompact={isCompact}
                constraintsRef={desktopRef}
                onFocus={bringToFront}
                onMinimize={minimizeWindow}
                onDragCommit={commitWindowDrag}
              >
                <div
                  ref={termOutputRef}
                  className="prism-term-output"
                  role="log"
                  aria-live="polite"
                  onClick={() => termInputRef.current?.focus()}
                >
                  {termLines.map((line, index) => {
                    const isPromptLine = line.startsWith(TERMINAL_PROMPT);
                    const isAccentLine = line.startsWith('->') || line.startsWith('ERR:');
                    const lineClass = isPromptLine
                      ? 'prism-term-line prism-term-line--prompt'
                      : isAccentLine
                        ? 'prism-term-line prism-term-line--accent'
                        : 'prism-term-line';
                    return (
                      <div key={`${index}-${line.slice(0, 18)}`} className={lineClass}>
                        {line}
                      </div>
                    );
                  })}
                </div>

                <form className="prism-term-form" onSubmit={handleTerminalSubmit}>
                  <label htmlFor="prism-term-cmd" className="prism-term-prompt">
                    {TERMINAL_PROMPT}
                  </label>
                  <input
                    ref={termInputRef}
                    id="prism-term-cmd"
                    type="text"
                    className="prism-term-input"
                    value={termInput}
                    onChange={(event) => setTermInput(event.target.value)}
                    onKeyDown={handleTerminalKeyDown}
                    placeholder={ui.termPlaceholder}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </form>
              </PrismWindow>
            )}
          </AnimatePresence>
        </main>

        {/* Bottom Frosted Glass Dock */}
        <nav className="prism-dock" aria-label="PRISM OS Dock">
          <button
            type="button"
            className="prism-dock-btn"
            data-active={focused === 'hero' && !windows.hero.minimized ? 'true' : 'false'}
            data-minimized={windows.hero.minimized ? 'true' : 'false'}
            onClick={() => toggleDockWindow('hero')}
          >
            <span className="prism-dock-indicator" aria-hidden="true" />
            <span>HERO</span>
          </button>

          <button
            type="button"
            className="prism-dock-btn"
            data-active={focused === 'feed' && !windows.feed.minimized ? 'true' : 'false'}
            data-minimized={windows.feed.minimized ? 'true' : 'false'}
            onClick={() => toggleDockWindow('feed')}
          >
            <span className="prism-dock-indicator" aria-hidden="true" />
            <span>FEED</span>
          </button>

          <button
            type="button"
            className="prism-dock-btn"
            data-active={focused === 'term' && !windows.term.minimized ? 'true' : 'false'}
            data-minimized={windows.term.minimized ? 'true' : 'false'}
            onClick={() => toggleDockWindow('term')}
          >
            <span className="prism-dock-indicator" aria-hidden="true" />
            <span>TERM</span>
          </button>

          <span className="prism-dock-sep" aria-hidden="true" />

          <button
            type="button"
            className="prism-dock-btn"
            data-active={glitchMode ? 'true' : 'false'}
            onClick={() => setGlitchMode((prev) => !prev)}
          >
            <span>GLITCH</span>
          </button>

          <button
            type="button"
            className="prism-dock-btn"
            onClick={resetDesktop}
          >
            <span>RESET</span>
          </button>
        </nav>
      </div>
    </MotionConfig>
  );
}
