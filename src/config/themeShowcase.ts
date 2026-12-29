import type { Locale } from './i18n';

export type AccentSlot = 'pink' | 'cyan' | 'sky';

export interface IntroPillar {
  code: string;
  title: string;
  description: string;
  accent: AccentSlot;
  glyph: readonly string[];
}

export interface StackBlock {
  code: string;
  name: string;
  role: string;
  detail: string;
  accent: AccentSlot;
}

export interface OpticsSpec {
  code: string;
  label: string;
  value: string;
  note: string;
  accent: AccentSlot;
}

export interface FeaturedNote {
  id: string;
  code: string;
  tag: string;
  title: string;
  summary: string;
  accent: AccentSlot;
}

export interface ThemeShowcaseBundle {
  pages: readonly [
    { index: '01'; label: string },
    { index: '02'; label: string },
    { index: '03'; label: string },
    { index: '04'; label: string },
    { index: '05'; label: string },
    { index: '06'; label: string },
  ];
  hero: {
    eyebrow: string;
    headline: string;
    subline: string;
    scrollCue: string;
  };
  about: {
    eyebrow: string;
    title: string;
    lead: string;
    pillars: readonly IntroPillar[];
    metrics: readonly { label: string; value: string }[];
  };
  stack: {
    eyebrow: string;
    title: string;
    subtitle: string;
    blocks: readonly StackBlock[];
  };
  optics: {
    eyebrow: string;
    title: string;
    subtitle: string;
    specs: readonly OpticsSpec[];
  };
  highlights: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: readonly FeaturedNote[];
  };
  outro: {
    eyebrow: string;
    title: string;
    lead: string;
    statusLabel: string;
    backToTop: string;
    badges: readonly string[];
  };
  themeUi: {
    crystalMatrix: {
      modeMonolith: string;
      modeHelix: string;
      modeOrbit: string;
      modeWave: string;
      modeVortex: string;
      modeZeroG: string;
      clickHint: string;
      voxelCountLabel: string;
      physicsGroupLabel: string;
      pagerNavLabel: string;
      activeFormLabel: string;
      fxToggleLabel: string;
      fxOnShort: string;
      fxOffShort: string;
      fallbackNotice: string;
    };
  };
}

const showcaseByLocale: Record<Locale, ThemeShowcaseBundle> = {
  en: {
    pages: [
      { index: '01', label: 'MONOLITH' },
      { index: '02', label: 'ABOUT' },
      { index: '03', label: 'STACK' },
      { index: '04', label: 'OPTICS' },
      { index: '05', label: 'SIGNALS' },
      { index: '06', label: 'PORTAL' },
    ],
    hero: {
      eyebrow: 'LX // PERSONAL BLOG',
      headline: 'Pixel clarity meets refractive 3D glass.',
      subline:
        'A static-first engineering notebook on Astro islands, 3D voxels, and terminal-inspired craft.',
      scrollCue: 'SCROLL TO NEXT BLOCK',
    },
    about: {
      eyebrow: '02 // PIXEL MOSAIC PROFILE',
      title: 'Small footprint. High visual precision.',
      lead: 'lx-blog is a quiet space for software architecture, real-time graphics experiments, and distilled engineering notes—authored in Git and compiled statically by Astro.',
      pillars: [
        {
          code: 'P01',
          title: 'Static First',
          description: 'Pages compile to crisp HTML; React mounts strictly as isolated interactive islands.',
          accent: 'cyan',
          glyph: ['111', '101', '111'],
        },
        {
          code: 'P02',
          title: 'Pixel Optics',
          description: '20x14 LX terminal pixel geometry extruded into 212 refractive glass blocks.',
          accent: 'pink',
          glyph: ['101', '010', '101'],
        },
        {
          code: 'P03',
          title: 'Open Notes',
          description: 'Markdown logs versioned in Git with GitHub Discussions powering reader dialogue.',
          accent: 'sky',
          glyph: ['110', '011', '101'],
        },
      ],
      metrics: [
        { label: 'MATRIX', value: '20x14' },
        { label: 'VOXELS', value: '212' },
        { label: 'ENGINE', value: 'ASTRO' },
        { label: 'LOCALE', value: 'EN / ZH' },
      ],
    },
    stack: {
      eyebrow: '03 // ORBITAL ARCHITECTURE',
      title: 'Minimal stack, strict boundaries.',
      subtitle: 'Four focused layers keep static pages fast while giving 3D stages full headroom.',
      blocks: [
        {
          code: 'S01',
          name: 'ASTRO 7',
          role: 'STATIC SHELL',
          detail: 'Zero-JS HTML compilation with clean file-based EN/ZH bilingual routing.',
          accent: 'cyan',
        },
        {
          code: 'S02',
          name: 'THREE.JS',
          role: 'VOXEL ENGINE',
          detail: 'Single-draw-call InstancedMesh rendering 212 physical glass cubes at 60fps.',
          accent: 'pink',
        },
        {
          code: 'S03',
          name: 'MOTION',
          role: 'SPRING PARALLAX',
          detail: 'Physics-driven full-viewport snap transitions with reduced-motion guardrails.',
          accent: 'sky',
        },
        {
          code: 'S04',
          name: 'GIT + MDX',
          role: 'CONTENT SOURCE',
          detail: 'Schema-validated Markdown logs deployed straight to GitHub Pages.',
          accent: 'cyan',
        },
      ],
    },
    optics: {
      eyebrow: '04 // WAVE OPTICS SYSTEM',
      title: 'Zero blur. Pure crystal geometry.',
      subtitle: 'Depth comes from extruded 3D prism walls, pink-cyan rim lighting, and sharp transparency.',
      specs: [
        {
          code: 'O01',
          label: 'BRAND SPECTRUM',
          value: '#E8A6C4 -> #7CC4FA',
          note: 'Inherited from the lx-tui 256-color terminal palette, tuned for dark optical contrast.',
          accent: 'pink',
        },
        {
          code: 'O02',
          label: '3D PRISM DEPTH',
          value: '14PX SOLID BEVEL',
          note: 'Upright modular blocks with oblique crystal side walls and layered inner grid.',
          accent: 'cyan',
        },
        {
          code: 'O03',
          label: 'ACCESSIBILITY',
          value: 'STATIC FALLBACK',
          note: 'Automatic single-frame rendering under reduced motion plus CSS 3D voxel fallback.',
          accent: 'sky',
        },
      ],
    },
    highlights: {
      eyebrow: '05 // VORTEX SIGNALS',
      title: 'What lives inside this notebook.',
      subtitle: 'Three core tracks explored across upcoming logs and interactive demos.',
      items: [
        {
          id: 'voxel-optics',
          code: '001',
          tag: 'GRAPHICS',
          title: '3D Glass Voxels in One Draw Call',
          summary: 'Extruding the 20x14 LX mark into 212 refractive InstancedMesh blocks with 6 live physics modes.',
          accent: 'pink',
        },
        {
          id: 'island-architecture',
          code: '002',
          tag: 'ARCHITECTURE',
          title: 'Zero-Pollution Astro Islands',
          summary: 'Keeping heavy WebGL runtimes strictly scoped to interactive stages while reading pages stay pure HTML.',
          accent: 'cyan',
        },
        {
          id: 'pixel-systems',
          code: '003',
          tag: 'DESIGN',
          title: 'Modular 3D Pixel-Block Interfaces',
          summary: 'Combining upright 3D extruded blocks, pure transparency, and reduced-motion accessibility.',
          accent: 'sky',
        },
      ],
    },
    outro: {
      eyebrow: '06 // ZERO-G PORTAL',
      title: 'Built in Git. Rendered in Light.',
      lead: 'Use the wheel, arrow keys, or the right-hand pixel rail anytime to jump across all six spatial chapters and morph the 3D LX monolith.',
      statusLabel: 'LX-BLOG // STATIC BUILD READY',
      backToTop: 'RETURN TO 01 MONOLITH',
      badges: ['STATIC HTML', '212 VOXELS', '6 FORMATIONS', 'ZERO BLUR'],
    },
    themeUi: {
      crystalMatrix: {
        modeMonolith: 'MONOLITH',
        modeHelix: 'HELIX',
        modeOrbit: 'ORBIT',
        modeWave: 'WAVE',
        modeVortex: 'VORTEX',
        modeZeroG: 'ZERO-G',
        clickHint: 'CLICK 3D MONOLITH OR SCROLL TO MORPH',
        voxelCountLabel: 'VOXELS',
        physicsGroupLabel: '3D voxel physics mode',
        pagerNavLabel: 'Page navigation',
        activeFormLabel: 'ACTIVE FORM',
        fxToggleLabel: 'Toggle 3D motion effects',
        fxOnShort: 'FX ON',
        fxOffShort: 'FX OFF',
        fallbackNotice: 'CSS 3D VOXEL FALLBACK',
      },
    },
  },
  zh: {
    pages: [
      { index: '01', label: '体素碑' },
      { index: '02', label: '简介' },
      { index: '03', label: '架构' },
      { index: '04', label: '光学' },
      { index: '05', label: '信号' },
      { index: '06', label: '传送门' },
    ],
    hero: {
      eyebrow: 'LX // 个人技术博客',
      headline: '像素秩序与 3D 折射玻璃的交汇。',
      subline:
        '坚持静态优先的个人工程日志，记录 Astro 交互岛架构、3D 体素实验与终端美学探索。',
      scrollCue: '向下滚动进入下一页',
    },
    about: {
      eyebrow: '02 // 像素方块简介',
      title: '轻量静态骨架，极致视觉精度。',
      lead: 'lx-blog 是一个专注软件架构、实时图形实验与精炼工程笔记的个人空间——内容沉淀在 Git，由 Astro 静态编译，拒绝臃肿的 SPA 运行时。',
      pillars: [
        {
          code: 'P01',
          title: '静态优先',
          description: '页面构建为纯净静态 HTML，React 仅作为严格隔离的交互岛按需挂载。',
          accent: 'cyan',
          glyph: ['111', '101', '111'],
        },
        {
          code: 'P02',
          title: '像素光学',
          description: '以 20×14 LX 终端像素字标为母本，立体化为 212 块物理折射玻璃体素。',
          accent: 'pink',
          glyph: ['101', '010', '101'],
        },
        {
          code: 'P03',
          title: '开放记录',
          description: '文章以 Markdown 存入仓库，结合 GitHub Discussions 承载轻盈交流。',
          accent: 'sky',
          glyph: ['110', '011', '101'],
        },
      ],
      metrics: [
        { label: '像素矩阵', value: '20×14' },
        { label: '玻璃体素', value: '212' },
        { label: '构建引擎', value: 'ASTRO' },
        { label: '双语支持', value: 'EN / 中文' },
      ],
    },
    stack: {
      eyebrow: '03 // 星环技术架构',
      title: '极简技术栈，清晰边界。',
      subtitle: '四层清晰分工，让静态阅读页保持零负担，同时赋予首页舞台完整 3D 表现力。',
      blocks: [
        {
          code: 'S01',
          name: 'ASTRO 7',
          role: '静态页面壳',
          detail: '构建时输出纯静态 HTML，原生支持 EN / 中文双语路由。',
          accent: 'cyan',
        },
        {
          code: 'S02',
          name: 'THREE.JS',
          role: '体素渲染引擎',
          detail: '单次 Draw Call InstancedMesh 驱动 212 块折射玻璃体素流畅变形。',
          accent: 'pink',
        },
        {
          code: 'S03',
          name: 'MOTION',
          role: '弹簧视差翻页',
          detail: '单次滚轮整屏切换与多层视差深度联动，完整支持减弱动效。',
          accent: 'sky',
        },
        {
          code: 'S04',
          name: 'GIT + MDX',
          role: '内容唯一真相源',
          detail: '强类型 Schema 校验 Markdown 日志，推送即自动部署 GitHub Pages。',
          accent: 'cyan',
        },
      ],
    },
    optics: {
      eyebrow: '04 // 潮汐光学体系',
      title: '零模糊，纯粹的 3D 晶体几何。',
      subtitle: '放弃廉价磨砂模糊，用实体 3D 方块厚壁、粉青轮廓光与清晰透明度构筑纵深。',
      specs: [
        {
          code: 'O01',
          label: '品牌光谱',
          value: '#E8A6C4 -> #7CC4FA',
          note: '延续 lx-tui 终端粉青色系，在暗夜空间舞台中呈现锐利高对比。',
          accent: 'pink',
        },
        {
          code: 'O02',
          label: '3D 立体方块',
          value: '14PX 晶体厚壁',
          note: '端正立体的 3D 挤出侧壁与错位背板，拒绝歪斜失衡，秩序感拉满。',
          accent: 'cyan',
        },
        {
          code: 'O03',
          label: '无障碍降级',
          value: '静态单帧 + CSS 3D',
          note: '减弱动效模式下自动切换静态单帧，WebGL 不可用时无缝回退 CSS 3D。',
          accent: 'sky',
        },
      ],
    },
    highlights: {
      eyebrow: '05 // 棱镜精选导览',
      title: '这里主要记录什么。',
      subtitle: '围绕图形光学、静态架构与像素界面展开的三条主线。',
      items: [
        {
          id: 'voxel-optics',
          code: '001',
          tag: '图形',
          title: '单次绘制的 3D 玻璃体素碑',
          summary: '用 Three.InstancedMesh 将 20×14 LX 字标立体化为 212 块 6 形态物理体素。',
          accent: 'pink',
        },
        {
          id: 'island-architecture',
          code: '002',
          tag: '架构',
          title: '零污染的 Astro 交互岛边界',
          summary: '将 WebGL 严格隔离在首页视觉舞台内，让正文阅读页保持零冗余静态输出。',
          accent: 'cyan',
        },
        {
          id: 'pixel-systems',
          code: '003',
          tag: '设计',
          title: '模块化 3D 像素方块界面体系',
          summary: '融合端正 3D 挤出方块、纯透明晶体层次与完善的减弱动效无障碍支持。',
          accent: 'sky',
        },
      ],
    },
    outro: {
      eyebrow: '06 // 失重信号终点',
      title: '写于 Git，映于光影。',
      lead: '随时通过滚轮、方向键或右侧 01–06 像素方块进度条在六个空间章节间自由穿梭，实时观赏 3D LX 字标的六种形态演变。',
      statusLabel: 'LX-BLOG // 静态构建就绪',
      backToTop: '返回 01 3D 体素碑',
      badges: ['静态 HTML', '212 体素', '6 种形态', '零模糊纯透明'],
    },
    themeUi: {
      crystalMatrix: {
        modeMonolith: '体素碑',
        modeHelix: '双螺旋',
        modeOrbit: '星环',
        modeWave: '潮汐',
        modeVortex: '棱镜层',
        modeZeroG: '爆散',
        clickHint: '点击 3D 体素碑或滚轮翻页切换形态',
        voxelCountLabel: '体素数',
        physicsGroupLabel: '3D 体素物理形态',
        pagerNavLabel: '页面章节导航',
        activeFormLabel: '当前形态',
        fxToggleLabel: '切换 3D 与动效开关',
        fxOnShort: '动效开',
        fxOffShort: '动效关',
        fallbackNotice: 'CSS 3D 体素降级视图',
      },
    },
  },
};

export function getThemeShowcase(locale: Locale): ThemeShowcaseBundle {
  return showcaseByLocale[locale];
}
