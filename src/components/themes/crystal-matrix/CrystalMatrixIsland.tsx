import { useCallback, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useMotionValue,
  useSpring,
} from 'motion/react';
import { getLxVoxelCells } from '../../../config/lxMatrix';
import type {
  ShowcaseCategory,
  ShowcasePost,
  ThemeShowcaseBundle,
} from '../../../config/themeShowcase';
import CrystalVoxelCanvas, { type VoxelPhysicsMode } from './CrystalVoxelCanvas';

export interface CrystalMatrixIslandProps {
  copy: ThemeShowcaseBundle;
}

const PHYSICS_MODES: readonly VoxelPhysicsMode[] = ['monolith', 'zero-g', 'wave'];
const CATEGORIES: readonly ShowcaseCategory[] = ['all', 'architecture', 'graphics', 'notes'];

interface TiltGlassCardProps {
  post: ShowcasePost;
  categoryLabel: string;
  featured: boolean;
}

function TiltGlassCard({ post, categoryLabel, featured }: TiltGlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24, mass: 0.6 });

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawRotateX.set((0.5 - py) * 16);
    rawRotateY.set((px - 0.5) * 20);

    el.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--glare-opacity', '1');
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    const el = cardRef.current;
    if (el) {
      el.style.setProperty('--glare-opacity', '0');
    }
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: -8 }}
      transition={{
        layout: { type: 'spring', stiffness: 320, damping: 28 },
        duration: 0.24,
      }}
      className={
        featured
          ? 'crystal-bento-card-wrap crystal-bento-card-wrap--featured'
          : 'crystal-bento-card-wrap'
      }
    >
      <motion.div
        ref={cardRef}
        className="crystal-bento-card"
        data-accent={post.accentSlot}
        style={{ rotateX, rotateY }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <span className="crystal-bento-glare" aria-hidden="true" />
        <span className="crystal-px-corner crystal-px-corner--tl" aria-hidden="true" />
        <span className="crystal-px-corner crystal-px-corner--tr" aria-hidden="true" />
        <span className="crystal-px-corner crystal-px-corner--bl" aria-hidden="true" />
        <span className="crystal-px-corner crystal-px-corner--br" aria-hidden="true" />

        <div className="crystal-card-head">
          <span className="crystal-card-code">
            <span>{post.code}</span>
            <span>/</span>
            <span>{categoryLabel}</span>
          </span>
          <span className="crystal-card-meta">{post.readTime}</span>
        </div>

        <div className="crystal-card-body">
          <h2 className="crystal-card-title">{post.title}</h2>
          <p className="crystal-card-excerpt">{post.excerpt}</p>
        </div>

        <div className="crystal-card-foot">
          <div className="crystal-card-tags">
            {post.tags.map((tag) => (
              <span key={tag} className="crystal-card-tag">
                #{tag}
              </span>
            ))}
          </div>
          <time className="crystal-card-date" dateTime={post.date}>
            {post.date}
          </time>
        </div>
      </motion.div>
    </motion.article>
  );
}

interface MagneticDockButtonProps {
  category: ShowcaseCategory;
  label: string;
  count: number;
  active: boolean;
  onSelect: (category: ShowcaseCategory) => void;
}

function MagneticDockButton({
  category,
  label,
  count,
  active,
  onSelect,
}: MagneticDockButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 360, damping: 24, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 360, damping: 24, mass: 0.4 });

  const handlePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    rawX.set(offsetX * 0.18);
    rawY.set(offsetY * 0.24 - 2);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.button
      ref={btnRef}
      type="button"
      className="crystal-dock-btn"
      aria-pressed={active}
      style={{ x, y }}
      whileHover={{ scale: 1.07 }}
      whileTap={{ scale: 0.96 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={() => onSelect(category)}
    >
      {active && (
        <motion.span
          layoutId="crystal-dock-pill"
          className="crystal-dock-pill"
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        />
      )}
      <span className="crystal-dock-label">{label}</span>
      <span className="crystal-dock-count">{count}</span>
    </motion.button>
  );
}

export default function CrystalMatrixIsland({ copy }: CrystalMatrixIslandProps) {
  const [mode, setMode] = useState<VoxelPhysicsMode>('monolith');
  const [activeCategory, setActiveCategory] = useState<ShowcaseCategory>('all');

  const voxelCount = useMemo(() => getLxVoxelCells().length, []);

  const cycleMode = useCallback(() => {
    setMode((prev) => {
      const idx = PHYSICS_MODES.indexOf(prev);
      return PHYSICS_MODES[(idx + 1) % PHYSICS_MODES.length];
    });
  }, []);

  const filteredPosts = useMemo(() => {
    if (activeCategory === 'all') return copy.posts;
    return copy.posts.filter((post) => post.category === activeCategory);
  }, [activeCategory, copy.posts]);

  const categoryCounts = useMemo<Record<ShowcaseCategory, number>>(
    () => ({
      all: copy.posts.length,
      architecture: copy.posts.filter((p) => p.category === 'architecture').length,
      graphics: copy.posts.filter((p) => p.category === 'graphics').length,
      notes: copy.posts.filter((p) => p.category === 'notes').length,
    }),
    [copy.posts],
  );

  const modeLabels: Record<VoxelPhysicsMode, string> = {
    monolith: copy.themeUi.crystalMatrix.modeMonolith,
    'zero-g': copy.themeUi.crystalMatrix.modeZeroG,
    wave: copy.themeUi.crystalMatrix.modeWave,
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="crystal-shell">
        <header className="crystal-hud">
          <div className="crystal-hud-brand">
            <span className="crystal-hud-badge">LX</span>
            <span className="crystal-hud-title">CRYSTAL://MATRIX</span>
            <span className="crystal-hud-telemetry">
              <span className="crystal-hud-dot" aria-hidden="true" />
              <span className="crystal-hud-count">{voxelCount}</span>
              <span>{copy.themeUi.crystalMatrix.voxelCountLabel}</span>
            </span>
          </div>

          <div
            className="crystal-mode-group"
            role="group"
            aria-label="3D voxel physics mode"
          >
            {PHYSICS_MODES.map((item) => (
              <button
                key={item}
                type="button"
                className="crystal-mode-btn"
                aria-pressed={mode === item}
                onClick={() => setMode(item)}
              >
                {modeLabels[item]}
              </button>
            ))}
          </div>
        </header>

        <section className="crystal-stage-frame" aria-label="3D Glass Voxel LX Monolith">
          <span className="crystal-stage-corner crystal-stage-corner--tl" aria-hidden="true" />
          <span className="crystal-stage-corner crystal-stage-corner--tr" aria-hidden="true" />
          <span className="crystal-stage-corner crystal-stage-corner--bl" aria-hidden="true" />
          <span className="crystal-stage-corner crystal-stage-corner--br" aria-hidden="true" />

          <CrystalVoxelCanvas
            mode={mode}
            onToggleMode={cycleMode}
            ariaLabel={`${copy.hero.eyebrow} — ${copy.themeUi.crystalMatrix.clickHint}`}
          />

          <div className="crystal-stage-overlay">
            <div className="crystal-hero-copy">
              <p className="crystal-hero-eyebrow">{copy.hero.eyebrow}</p>
              <h1 className="crystal-hero-headline">{copy.hero.headline}</h1>
              <p className="crystal-hero-subline">{copy.hero.subline}</p>
            </div>
            <p className="crystal-stage-hint">{copy.themeUi.crystalMatrix.clickHint}</p>
          </div>
        </section>

        <main aria-label={copy.hero.eyebrow}>
          <motion.div layout className="crystal-bento-grid">
            <AnimatePresence mode="popLayout">
              {filteredPosts.map((post, index) => (
                <TiltGlassCard
                  key={post.id}
                  post={post}
                  categoryLabel={copy.categories[post.category]}
                  featured={index === 0 && filteredPosts.length >= 3}
                />
              ))}
            </AnimatePresence>

            <motion.aside
              layout
              transition={{ layout: { type: 'spring', stiffness: 320, damping: 28 } }}
              className="crystal-metrics-tile"
            >
              <span className="crystal-px-corner crystal-px-corner--tl" aria-hidden="true" />
              <span className="crystal-px-corner crystal-px-corner--tr" aria-hidden="true" />
              <span className="crystal-px-corner crystal-px-corner--bl" aria-hidden="true" />
              <span className="crystal-px-corner crystal-px-corner--br" aria-hidden="true" />

              <p className="crystal-metrics-status">{copy.hero.statusLabel}</p>
              <dl className="crystal-metrics-list">
                {copy.hero.metrics.map((metric) => (
                  <div key={metric.label} className="crystal-metric-item">
                    <dt className="crystal-metric-label">{metric.label}</dt>
                    <dd className="crystal-metric-value">{metric.value}</dd>
                  </div>
                ))}
                <div className="crystal-metric-item">
                  <dt className="crystal-metric-label">
                    {copy.themeUi.crystalMatrix.voxelCountLabel}
                  </dt>
                  <dd className="crystal-metric-value">{voxelCount}</dd>
                </div>
              </dl>
            </motion.aside>
          </motion.div>
        </main>

        <nav className="crystal-dock-wrap" aria-label="Category filter dock">
          <div className="crystal-dock">
            {CATEGORIES.map((category) => (
              <MagneticDockButton
                key={category}
                category={category}
                label={copy.categories[category]}
                count={categoryCounts[category]}
                active={activeCategory === category}
                onSelect={setActiveCategory}
              />
            ))}
          </div>
        </nav>
      </div>
    </MotionConfig>
  );
}
