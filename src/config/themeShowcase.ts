import type { Locale } from './i18n';

export type ThemeId =
  | 'prism-os'
  | 'daylight-loupe'
  | 'dither-stage'
  | 'crystal-matrix';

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

export interface ThemeMeta {
  id: ThemeId;
  path: string;
  polarity: 'dark' | 'light' | 'hybrid';
  name: string;
  tagline: string;
  summary: string;
  materialLabel: string;
  pixelEngineLabel: string;
  interactionLabel: string;
  swatches: readonly [string, string, string, string];
}

export interface ThemeShowcaseBundle {
  gallery: {
    eyebrow: string;
    title: string;
    subtitle: string;
    backHomeLabel: string;
    openThemeLabel: string;
    compareHeaders: {
      material: string;
      pixel: string;
      interaction: string;
    };
  };
  dock: {
    allThemesLabel: string;
    legacyHomeLabel: string;
    collapseLabel: string;
    expandLabel: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subline: string;
    statusLabel: string;
    metrics: readonly { label: string; value: string }[];
  };
  categories: Record<ShowcaseCategory, string>;
  posts: readonly ShowcasePost[];
  themes: readonly ThemeMeta[];
  themeUi: {
    prismOs: {
      windowHeroTitle: string;
      windowFeedTitle: string;
      windowTermTitle: string;
      layoutCascade: string;
      layoutGrid: string;
      termWelcome: string;
      termPlaceholder: string;
      termHelpOutput: readonly string[];
    };
    daylightLoupe: {
      modeFollow: string;
      modeDrag: string;
      zoomLabel: string;
      dispersionLabel: string;
      hintText: string;
      inspectAction: string;
      closeDrawer: string;
    };
    ditherStage: {
      holdHint: string;
      grainLabel: string;
      paletteLabel: string;
      motionLabel: string;
      palettes: { neon: string; ice: string; magenta: string };
      fallbackNotice: string;
    };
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
    gallery: {
      eyebrow: 'LX / THEME LAB',
      title: 'PIXEL x OPTICAL GLASS x KINETIC INTERACTION',
      subtitle:
        'Four distinct homepage directions built on Astro static islands and the 20x14 LX pink-cyan pixel identity. Enter any stage to test real interactions.',
      backHomeLabel: 'LEGACY HOME /',
      openThemeLabel: 'ENTER STAGE',
      compareHeaders: {
        material: 'MATERIAL',
        pixel: 'PIXEL ENGINE',
        interaction: 'INTERACTION',
      },
    },
    dock: {
      allThemesLabel: 'LAB',
      legacyHomeLabel: 'HOME',
      collapseLabel: 'Collapse theme dock',
      expandLabel: 'Expand theme dock',
    },
    hero: {
      eyebrow: 'LX / STATIC OPTICAL LOG',
      headline: 'Pixels with optical depth, built static-first.',
      subline:
        'Engineering notes on Astro island architecture, ordered Bayer shaders, and tactile browser optics. Zero SPA bloat.',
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
        id: 'bayer-dither-glsl',
        code: '001',
        date: '2026-12-28',
        readTime: '7 MIN',
        category: 'graphics',
        title: '8x8 Ordered Bayer Dithering Over FBM Fluid Fields',
        excerpt:
          'Mapping continuous multi-octave noise into crisp four-stop LX pink-cyan pixel bands at 60fps in WebGL2.',
        tags: ['glsl', 'bayer', 'webgl2'],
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
          'Keeping Three.js isolated to shader routes while static reading pages ship pure HTML and zero runtime overhead.',
        tags: ['astro', 'islands', 'vite'],
        accentSlot: 'cyan',
      },
      {
        id: 'chromatic-optical-loupe',
        code: '003',
        date: '2026-12-19',
        readTime: '6 MIN',
        category: 'graphics',
        title: 'Spring-Driven Chromatic Loupe Without High-Frequency Re-renders',
        excerpt:
          'Driving SVG displacement filters and clip-path halftone x-ray layers directly from MotionValue CSS variables.',
        tags: ['optics', 'svg-filter', 'motion'],
        accentSlot: 'sky',
      },
      {
        id: 'instanced-glass-voxels',
        code: '004',
        date: '2026-12-14',
        readTime: '8 MIN',
        category: 'graphics',
        title: 'Single-Draw-Call Physical Glass Voxels With Three.InstancedMesh',
        excerpt:
          'Extruding a 20x14 terminal pixel mark into 166 refractive voxels with zero-gravity shatter and wave phase transitions.',
        tags: ['threejs', 'instanced-mesh', 'fresnel'],
        accentSlot: 'pink',
      },
      {
        id: 'pixel-chamfer-hud',
        code: '005',
        date: '2026-12-09',
        readTime: '4 MIN',
        category: 'architecture',
        title: 'Designing Pixel-Chamfered Translucent Windows With Pure CSS',
        excerpt:
          'Pairing 8px polygon clip-paths, dual-tone pink/cyan Fresnel insets, and backdrop saturation without utility frameworks.',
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
          'Why every WebGL canvas and spring rig needs a deterministic single-frame mode and keyboard-first focus rings.',
        tags: ['a11y', 'reduced-motion', 'notes'],
        accentSlot: 'sky',
      },
    ],
    themes: [
      {
        id: 'prism-os',
        path: '/themes/prism-os/',
        polarity: 'dark',
        name: 'PRISM OS',
        tagline: 'Dark Cyber-Glass Pixel HUD Desktop',
        summary:
          'Draggable 8px pixel-chamfered frosted windows suspended above a star-dot grid with a live interactive terminal.',
        materialLabel: 'Frosted Pixel-Chamfer Windows',
        pixelEngineLabel: '24px Star Grid + 20x14 Glow Mark',
        interactionLabel: 'Drag / Z-Stack / Live Terminal / Dock',
        swatches: ['#090811', '#18152c', '#e8a6c4', '#7cc4fa'],
      },
      {
        id: 'daylight-loupe',
        path: '/themes/daylight-loupe/',
        polarity: 'light',
        name: 'DAYLIGHT LOUPE',
        tagline: 'Paper-White Editorial Optical Bench',
        summary:
          'Crisp warm-paper grid inspected through a spring-tracked chromatic glass loupe that reveals a 2px Bayer halftone x-ray layer.',
        materialLabel: 'Chromatic Refractive Glass Lens',
        pixelEngineLabel: '1px Hairline Grid + 2px Halftone X-Ray',
        interactionLabel: 'Spring Loupe / Follow & Drag / Optical Drawer',
        swatches: ['#fbfbfd', '#1a1a2e', '#e8a6c4', '#7cc4fa'],
      },
      {
        id: 'dither-stage',
        path: '/themes/dither-stage/',
        polarity: 'hybrid',
        name: 'DITHER STAGE',
        tagline: 'Full-Bleed WebGL2 Ordered Bayer Fluid',
        summary:
          'Interactive 8x8 Bayer fluid shader reacting to cursor vortex, hold-to-warp, click shockwaves, and card-hover gravity under ultra-thin glass HUD.',
        materialLabel: 'Ultra-Thin Glass Telemetry HUD',
        pixelEngineLabel: 'WebGL2 8x8 Bayer FBM Shader',
        interactionLabel: 'Fluid Vortex / Hold Warp / Shockwave / Console',
        swatches: ['#06060d', '#1c1830', '#e8a6c4', '#7cc4fa'],
      },
      {
        id: 'crystal-matrix',
        path: '/themes/crystal-matrix/',
        polarity: 'dark',
        name: 'CRYSTAL MATRIX',
        tagline: '3D Glass Voxel Monolith & Spatial Bento',
        summary:
          '166 physical glass voxels forming the 3D LX mark with Monolith, Zero-G shatter, and Wave physics above 3D-tilting Bento cards.',
        materialLabel: '3D Physical Glass Voxels + Fresnel Cards',
        pixelEngineLabel: 'Three.InstancedMesh 20x14 Voxel Matrix',
        interactionLabel: 'Shatter & Wave / 3D Tilt / Magnetic Dock',
        swatches: ['#0b0a14', '#221e38', '#e8a6c4', '#8fc7e8'],
      },
    ],
    themeUi: {
      prismOs: {
        windowHeroTitle: 'HERO_SIGNAL.exe',
        windowFeedTitle: 'POST_FEED.log',
        windowTermTitle: 'LX_TERM.sh',
        layoutCascade: 'CASCADE',
        layoutGrid: 'GRID',
        termWelcome: 'PRISM://OS terminal ready. Type "help" for commands.',
        termPlaceholder: 'enter command (help, ls, open 1, glitch, reset)...',
        termHelpOutput: [
          'Available commands:',
          '  help              Show this command list',
          '  ls                List all showcase posts',
          '  open <1-6>        Select and preview a post in POST_FEED.log',
          '  filter <cat>      Filter feed (all | architecture | graphics | notes)',
          '  glitch            Toggle chromatic glitch pulse on desktop',
          '  reset             Restore all windows and default layout',
          '  clear             Clear terminal output',
        ],
      },
      daylightLoupe: {
        modeFollow: 'FOLLOW',
        modeDrag: 'DRAG',
        zoomLabel: 'LENS',
        dispersionLabel: 'PRISM',
        hintText: 'Move cursor or use arrow keys to sweep the optical halftone x-ray.',
        inspectAction: 'INSPECT LOG',
        closeDrawer: 'CLOSE [ESC]',
      },
      ditherStage: {
        holdHint: 'HOLD CANVAS TO WARP · CLICK FOR SHOCKWAVE',
        grainLabel: 'GRAIN',
        paletteLabel: 'PALETTE',
        motionLabel: 'MOTION',
        palettes: {
          neon: 'LX NEON',
          ice: 'CYAN ICE',
          magenta: 'CYBER PINK',
        },
        fallbackNotice: 'WebGL2 unavailable — showing CSS Bayer dither fallback.',
      },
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
    gallery: {
      eyebrow: 'LX / 主题实验室',
      title: '像素秩序 × 透明光学 × 强交互舞台',
      subtitle:
        '基于 Astro 静态岛与 20×14 LX 粉青像素基因打造的四套差异化首页方向。点击任意方案进入实时交互预览。',
      backHomeLabel: '返回原首页 /zh/',
      openThemeLabel: '进入预览',
      compareHeaders: {
        material: '主材质',
        pixel: '像素引擎',
        interaction: '核心交互',
      },
    },
    dock: {
      allThemesLabel: '总览',
      legacyHomeLabel: '原首页',
      collapseLabel: '收起主题切换栏',
      expandLabel: '展开主题切换栏',
    },
    hero: {
      eyebrow: 'LX / 静态光学日志',
      headline: '具备光学深度的像素博客，坚持静态优先。',
      subline:
        '记录 Astro 交互岛架构、有序 Bayer 着色器与浏览器光学质感实验。零 SPA 冗余负担。',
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
        id: 'bayer-dither-glsl',
        code: '001',
        date: '2026-12-28',
        readTime: '7 分钟',
        category: 'graphics',
        title: '在 FBM 流体场上叠加 8×8 有序 Bayer 像素抖动',
        excerpt:
          '使用 WebGL2 片元着色器将连续多频噪声实时量化为 LX 粉青四色阶像素带，兼顾 60fps 与强烈复古秩序感。',
        tags: ['glsl', 'bayer', 'webgl2'],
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
          '将 Three.js 完整隔离在图形实验路由内，让普通阅读页保持纯静态 HTML 与零额外脚本开销。',
        tags: ['astro', 'islands', 'vite'],
        accentSlot: 'cyan',
      },
      {
        id: 'chromatic-optical-loupe',
        code: '003',
        date: '2026-12-19',
        readTime: '6 分钟',
        category: 'graphics',
        title: '零高频重渲染的弹簧色散放大镜实现',
        excerpt:
          '通过 MotionValue 直接驱动 CSS 变量、SVG 位移折射滤镜与 clip-path 半调 X-Ray 透视层。',
        tags: ['optics', 'svg-filter', 'motion'],
        accentSlot: 'sky',
      },
      {
        id: 'instanced-glass-voxels',
        code: '004',
        date: '2026-12-14',
        readTime: '8 分钟',
        category: 'graphics',
        title: '基于 Three.InstancedMesh 的单次绘制玻璃体素碑',
        excerpt:
          '把 20×14 终端像素字标立体化为 166 块折射玻璃体素，支持失重爆散与立体正弦潮汐变形。',
        tags: ['threejs', 'instanced-mesh', 'fresnel'],
        accentSlot: 'pink',
      },
      {
        id: 'pixel-chamfer-hud',
        code: '005',
        date: '2026-12-09',
        readTime: '4 分钟',
        category: 'architecture',
        title: '用原生 CSS 打造 8px 像素切角磨砂光学窗体',
        excerpt:
          '结合 polygon 切角、粉青双色 Fresnel 内高光与背景饱和度滤波，不依赖任何工具类框架。',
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
          '为什么每个 WebGL 画布与弹簧交互都必须提供确定性的单帧静态回退与清晰键盘焦点环。',
        tags: ['a11y', 'reduced-motion', 'notes'],
        accentSlot: 'sky',
      },
    ],
    themes: [
      {
        id: 'prism-os',
        path: '/themes/prism-os/',
        polarity: 'dark',
        name: 'PRISM OS',
        tagline: '暗黑磨砂像素 HUD 空间桌面',
        summary:
          '悬浮于暗夜星点像素网格之上的 8px 切角磨砂玻璃窗口，支持自由拖拽、点击置顶、重排与真实终端指令。',
        materialLabel: '像素切角磨砂玻璃窗',
        pixelEngineLabel: '24px 星点网格 + 20×14 发光字标',
        interactionLabel: '窗口拖拽 / 置顶重排 / 真实终端 / Dock',
        swatches: ['#090811', '#18152c', '#e8a6c4', '#7cc4fa'],
      },
      {
        id: 'daylight-loupe',
        path: '/themes/daylight-loupe/',
        polarity: 'light',
        name: 'DAYLIGHT LOUPE',
        tagline: '纸白编辑部光学棱镜台',
        summary:
          '极简暖纸白 1px 网格版面，配合弹簧追踪色散玻璃放大镜，实时透视镜下 2px Bayer 半调 X-Ray 反色层。',
        materialLabel: '色散折射光学圆镜',
        pixelEngineLabel: '1px 硬网格 + 2px 半调 X-Ray 透视',
        interactionLabel: '弹簧镜片 / 跟随与拖拽 / 光学抽屉',
        swatches: ['#fbfbfd', '#1a1a2e', '#e8a6c4', '#7cc4fa'],
      },
      {
        id: 'dither-stage',
        path: '/themes/dither-stage/',
        polarity: 'hybrid',
        name: 'DITHER STAGE',
        tagline: '全屏 WebGL2 有序 Bayer 抖动流体舞台',
        summary:
          '全视口 8×8 Bayer 流体着色器，实时响应鼠标涡旋、长按时空扭曲、点击激波与悬停卡片引力汇聚。',
        materialLabel: '超薄透明遥测 HUD',
        pixelEngineLabel: 'WebGL2 8×8 Bayer 流体着色器',
        interactionLabel: '流体涡旋 / 长按加速 / 激波 / 实时控制台',
        swatches: ['#06060d', '#1c1830', '#e8a6c4', '#7cc4fa'],
      },
      {
        id: 'crystal-matrix',
        path: '/themes/crystal-matrix/',
        polarity: 'dark',
        name: 'CRYSTAL MATRIX',
        tagline: '3D 玻璃体素像素碑与空间 Bento',
        summary:
          '166 块物理玻璃体素构成的 3D LX 字标，支持完整/失重爆散/波浪三态切换，下方衔接 3D 倾斜扫光 Bento 卡片。',
        materialLabel: '3D 物理玻璃体素 + Fresnel 卡片',
        pixelEngineLabel: 'Three.InstancedMesh 20×14 立体矩阵',
        interactionLabel: '爆散重组 / 3D 倾斜扫光 / 磁吸 Dock',
        swatches: ['#0b0a14', '#221e38', '#e8a6c4', '#8fc7e8'],
      },
    ],
    themeUi: {
      prismOs: {
        windowHeroTitle: 'HERO_SIGNAL.exe',
        windowFeedTitle: 'POST_FEED.log',
        windowTermTitle: 'LX_TERM.sh',
        layoutCascade: '错层排列',
        layoutGrid: '网格对齐',
        termWelcome: 'PRISM://OS 终端已就绪，输入 "help" 查看可用指令。',
        termPlaceholder: '输入指令（help / ls / open 1 / glitch / reset）...',
        termHelpOutput: [
          '可用指令：',
          '  help              查看指令帮助',
          '  ls                列出全部首页演示日志',
          '  open <1-6>        在 POST_FEED.log 中选中并预览指定日志',
          '  filter <cat>      按分类过滤（all | architecture | graphics | notes）',
          '  glitch            切换桌面色散故障脉冲模式',
          '  reset             恢复全部窗口与默认错层布局',
          '  clear             清空终端历史输出',
        ],
      },
      daylightLoupe: {
        modeFollow: '跟随光标',
        modeDrag: '手动拖拽',
        zoomLabel: '镜片',
        dispersionLabel: '色散',
        hintText: '移动光标或按方向键，滑动光学镜片透视 2px 半调 X-Ray 图层。',
        inspectAction: '检视日志',
        closeDrawer: '关闭 [ESC]',
      },
      ditherStage: {
        holdHint: '长按画布触发 WARP 加速 · 点击空白释放像素激波',
        grainLabel: '粒度',
        paletteLabel: '色板',
        motionLabel: '动效',
        palettes: {
          neon: 'LX 霓虹',
          ice: '青冰脉冲',
          magenta: '赛博洋红',
        },
        fallbackNotice: '当前环境不支持 WebGL2，已自动切换为 CSS Bayer 抖动降级层。',
      },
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
