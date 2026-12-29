import type { Locale } from './i18n';

export type ShowcaseCategory = 'all' | 'architecture' | 'graphics' | 'notes';

export interface ShowcasePost {
  id: string;
  code: string;
  date: string;
  readTime: string;
  category: Exclude<ShowcaseCategory, 'all'>;
  title: string;
  excerpt: string;
  tags: readonly string[];
  accentSlot: 'pink' | 'cyan' | 'sky';
}

export interface ThemeShowcaseBundle {
  hero: {
    eyebrow: string;
    headline: string;
    subline: string;
    statusLabel: string;
    metrics: readonly { label: string; value: string }[];
  };
  categories: Record<ShowcaseCategory, string>;
  posts: readonly ShowcasePost[];
  themeUi: {
    crystalMatrix: {
      modeMonolith: string;
      modeZeroG: string;
      modeWave: string;
      clickHint: string;
      voxelCountLabel: string;
    };
  };
}

const showcaseByLocale: Record<Locale, ThemeShowcaseBundle> = {
  en: {
    hero: {
      eyebrow: 'LX / CRYSTAL MATRIX',
      headline: 'Pixels with optical depth, built static-first.',
      subline:
        'Engineering notes on Astro island architecture, 3D physical glass voxels, and tactile browser optics. Zero SPA bloat.',
      statusLabel: 'STATIC BUILD / ISLANDS READY',
      metrics: [
        { label: 'MATRIX', value: '20x14' },
        { label: 'RUNTIME', value: 'ISLAND' },
        { label: 'POSTS', value: '06 LOGS' },
      ],
    },
    categories: {
      all: 'ALL',
      architecture: 'ARCHITECTURE',
      graphics: 'GRAPHICS',
      notes: 'NOTES',
    },
    posts: [
      {
        id: 'instanced-glass-voxels',
        code: '001',
        date: '2026-12-28',
        readTime: '8 MIN',
        category: 'graphics',
        title: 'Single-Draw-Call Physical Glass Voxels With Three.InstancedMesh',
        excerpt:
          'Extruding the 20x14 LX terminal pixel mark into 212 refractive voxels with zero-gravity shatter and wave phase transitions.',
        tags: ['threejs', 'instanced-mesh', 'fresnel'],
        accentSlot: 'pink',
      },
      {
        id: 'astro-island-boundaries',
        code: '002',
        date: '2026-12-24',
        readTime: '5 MIN',
        category: 'architecture',
        title: 'Strict Island Boundaries: Zero-Chunk Pollution in Astro',
        excerpt:
          'Keeping Three.js isolated to homepage interactive islands while static reading pages ship pure HTML and zero runtime overhead.',
        tags: ['astro', 'islands', 'vite'],
        accentSlot: 'cyan',
      },
      {
        id: 'fresnel-bento-cards',
        code: '003',
        date: '2026-12-19',
        readTime: '6 MIN',
        category: 'graphics',
        title: 'Cursor-Tracked Fresnel Glass Sweep Over Spatial Bento Grids',
        excerpt:
          'Pairing spring-driven 3D tilt transforms, translucent frosted backdrops, and 4px pixel corner brackets with pure CSS tokens.',
        tags: ['optics', 'fresnel', 'motion'],
        accentSlot: 'sky',
      },
      {
        id: 'bayer-dither-glsl',
        code: '004',
        date: '2026-12-14',
        readTime: '7 MIN',
        category: 'graphics',
        title: '8x8 Ordered Bayer Dithering Over FBM Fluid Fields',
        excerpt:
          'Mapping continuous multi-octave noise into crisp four-stop LX pink-cyan pixel bands at 60fps in WebGL2.',
        tags: ['glsl', 'bayer', 'webgl2'],
        accentSlot: 'pink',
      },
      {
        id: 'pixel-chamfer-hud',
        code: '005',
        date: '2026-12-09',
        readTime: '4 MIN',
        category: 'architecture',
        title: 'Designing Translucent Pixel HUDs With CSS Variables Only',
        excerpt:
          'Building layered translucent depth, pink-cyan rim lighting, and crisp keyboard focus rings without utility frameworks.',
        tags: ['css', 'glass', 'hud'],
        accentSlot: 'cyan',
      },
      {
        id: 'reduced-motion-optics',
        code: '006',
        date: '2026-12-03',
        readTime: '4 MIN',
        category: 'notes',
        title: 'Accessible Kinetic Interfaces: Reduced Motion & Static First-Frame',
        excerpt:
          'Why every WebGL canvas and spring rig needs a deterministic single-frame mode, CSS fallback, and GPU disposal.',
        tags: ['a11y', 'reduced-motion', 'notes'],
        accentSlot: 'sky',
      },
    ],
    themeUi: {
      crystalMatrix: {
        modeMonolith: 'MONOLITH',
        modeZeroG: 'ZERO-G',
        modeWave: 'WAVE',
        clickHint: 'CLICK 3D MONOLITH OR PRESS SPACE TO TRANSFORM PHYSICS',
        voxelCountLabel: 'VOXELS',
      },
    },
  },
  zh: {
    hero: {
      eyebrow: 'LX / 玻璃体素矩阵',
      headline: '具备光学深度的像素博客，坚持静态优先。',
      subline:
        '记录 Astro 交互岛架构、3D 物理玻璃体素与浏览器光学质感实验。零 SPA 冗余负担。',
      statusLabel: '静态构建 / 交互岛就绪',
      metrics: [
        { label: '像素矩阵', value: '20×14' },
        { label: '运行架构', value: '交互岛' },
        { label: '精选日志', value: '06 篇' },
      ],
    },
    categories: {
      all: '全部',
      architecture: '架构',
      graphics: '图形',
      notes: '笔记',
    },
    posts: [
      {
        id: 'instanced-glass-voxels',
        code: '001',
        date: '2026-12-28',
        readTime: '8 分钟',
        category: 'graphics',
        title: '基于 Three.InstancedMesh 的单次绘制玻璃体素碑',
        excerpt:
          '把 20×14 LX 终端像素字标立体化为 212 块折射玻璃体素，支持失重爆散与立体正弦潮汐变形。',
        tags: ['threejs', 'instanced-mesh', 'fresnel'],
        accentSlot: 'pink',
      },
      {
        id: 'astro-island-boundaries',
        code: '002',
        date: '2026-12-24',
        readTime: '5 分钟',
        category: 'architecture',
        title: '严格的交互岛边界：如何在 Astro 中做到零 Chunk 污染',
        excerpt:
          '将 Three.js 严格隔离在首页交互岛内，让普通阅读页保持纯静态 HTML 与零额外脚本开销。',
        tags: ['astro', 'islands', 'vite'],
        accentSlot: 'cyan',
      },
      {
        id: 'fresnel-bento-cards',
        code: '003',
        date: '2026-12-19',
        readTime: '6 分钟',
        category: 'graphics',
        title: '空间 Bento 网格上的光标追踪 Fresnel 玻璃扫光',
        excerpt:
          '用纯 CSS 令牌结合弹簧 3D 倾斜、磨砂背板与 4px 像素角标，塑造轻盈的玻璃折射层次。',
        tags: ['optics', 'fresnel', 'motion'],
        accentSlot: 'sky',
      },
      {
        id: 'bayer-dither-glsl',
        code: '004',
        date: '2026-12-14',
        readTime: '7 分钟',
        category: 'graphics',
        title: '在 FBM 流体场上叠加 8×8 有序 Bayer 像素抖动',
        excerpt:
          '使用 WebGL2 片元着色器将连续多频噪声实时量化为 LX 粉青四色阶像素带，兼顾 60fps 与复古秩序感。',
        tags: ['glsl', 'bayer', 'webgl2'],
        accentSlot: 'pink',
      },
      {
        id: 'pixel-chamfer-hud',
        code: '005',
        date: '2026-12-09',
        readTime: '4 分钟',
        category: 'architecture',
        title: '仅用 CSS 变量构建半透明像素 HUD 层次',
        excerpt:
          '不引入通用工具类框架，通过粉青边缘轮廓光、磨砂玻璃叠层与高对比焦点环保持秩序感。',
        tags: ['css', 'glass', 'hud'],
        accentSlot: 'cyan',
      },
      {
        id: 'reduced-motion-optics',
        code: '006',
        date: '2026-12-03',
        readTime: '4 分钟',
        category: 'notes',
        title: '高冲击力界面的无障碍底线：减弱动效与单帧静绘',
        excerpt:
          '为什么每个 WebGL 画布与弹簧交互都必须提供确定性的单帧静态回退、CSS 降级与 GPU 资源回收。',
        tags: ['a11y', 'reduced-motion', 'notes'],
        accentSlot: 'sky',
      },
    ],
    themeUi: {
      crystalMatrix: {
        modeMonolith: '完整体素碑',
        modeZeroG: '失重爆散',
        modeWave: '立体潮汐',
        clickHint: '点击 3D 体素碑或按空格键切换物理形态',
        voxelCountLabel: '体素数',
      },
    },
  },
};

export function getThemeShowcase(locale: Locale): ThemeShowcaseBundle {
  return showcaseByLocale[locale];
}
