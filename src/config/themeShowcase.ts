import type { Locale } from './i18n';

export type AccentSlot = 'pink' | 'cyan' | 'sky';

export interface IntroPillar {
  code: string;
  title: string;
  description: string;
  accent: AccentSlot;
  glyph: readonly string[];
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
  highlights: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: readonly FeaturedNote[];
    statusLabel: string;
    backToTop: string;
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
    };
  };
}

const showcaseByLocale: Record<Locale, ThemeShowcaseBundle> = {
  en: {
    pages: [
      { index: '01', label: 'MONOLITH' },
      { index: '02', label: 'ABOUT' },
      { index: '03', label: 'SIGNALS' },
    ],
    hero: {
      eyebrow: 'LX // PERSONAL BLOG',
      headline: 'Pixel clarity meets refractive 3D glass.',
      subline:
        'A static-first engineering notebook on Astro islands, shaders, and terminal-inspired craft.',
      scrollCue: 'SCROLL TO NEXT BLOCK',
    },
    about: {
      eyebrow: '02 // PIXEL MOSAIC PROFILE',
      title: 'Small footprint. High visual precision.',
      lead: 'lx-blog is a quiet corner for software architecture, graphics experiments, and distilled engineering logs—written in Git, compiled by Astro, and rendered without SPA bloat.',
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
          description: '20x14 LX terminal pixel geometry extruded into physical refractive glass blocks.',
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
    highlights: {
      eyebrow: '03 // SELECTED SIGNALS',
      title: 'What lives inside this notebook.',
      subtitle: 'Three core tracks explored across upcoming logs and interactive demos.',
      items: [
        {
          id: 'voxel-optics',
          code: '001',
          tag: 'GRAPHICS',
          title: '3D Glass Voxels in One Draw Call',
          summary: 'Extruding the 20x14 LX mark into 212 refractive InstancedMesh blocks with live physics modes.',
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
          title: 'Modular Pixel-Block Interfaces',
          summary: 'Combining hard-edged pixel grids, dark translucent glass, and reduced-motion accessibility.',
          accent: 'sky',
        },
      ],
      statusLabel: 'LX-BLOG // STATIC BUILD READY',
      backToTop: 'RETURN TO 01 MONOLITH',
    },
    themeUi: {
      crystalMatrix: {
        modeMonolith: 'MONOLITH',
        modeHelix: 'HELIX',
        modeOrbit: 'ORBIT',
        modeWave: 'WAVE',
        modeVortex: 'VORTEX',
        modeZeroG: 'ZERO-G',
        clickHint: 'CLICK 3D MONOLITH OR PRESS SPACE TO TRANSFORM',
        voxelCountLabel: 'VOXELS',
      },
    },
  },
  zh: {
    pages: [
      { index: '01', label: '体素碑' },
      { index: '02', label: '简介' },
      { index: '03', label: '导览' },
    ],
    hero: {
      eyebrow: 'LX // 个人技术博客',
      headline: '像素秩序与 3D 折射玻璃的交汇。',
      subline:
        '坚持静态优先的个人工程日志，记录 Astro 交互岛架构、实时图形实验与终端美学探索。',
      scrollCue: '向下滚动进入下一页',
    },
    about: {
      eyebrow: '02 // 像素方块简介',
      title: '轻量静态骨架，极致视觉精度。',
      lead: 'lx-blog 是一个专注软件架构、图形渲染实验与精炼工程笔记的个人空间——内容沉淀在 Git，由 Astro 静态编译，拒绝臃肿的 SPA 运行时。',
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
    highlights: {
      eyebrow: '03 // 精选信号导览',
      title: '这里主要记录什么。',
      subtitle: '围绕图形光学、静态架构与像素界面展开的三条主线。',
      items: [
        {
          id: 'voxel-optics',
          code: '001',
          tag: '图形',
          title: '单次绘制的 3D 玻璃体素碑',
          summary: '用 Three.InstancedMesh 将 20×14 LX 字标立体化为 212 块可交互物理体素。',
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
          title: '模块化像素方块界面体系',
          summary: '融合硬朗像素方块、暗夜磨砂玻璃层次与完善的减弱动效无障碍支持。',
          accent: 'sky',
        },
      ],
      statusLabel: 'LX-BLOG // 静态构建就绪',
      backToTop: '返回 01 3D 体素碑',
    },
    themeUi: {
      crystalMatrix: {
        modeMonolith: '体素碑',
        modeHelix: '双螺旋',
        modeOrbit: '星环',
        modeWave: '潮汐',
        modeVortex: '棱镜层',
        modeZeroG: '爆散',
        clickHint: '点击 3D 体素碑或按空格键切换物理形态',
        voxelCountLabel: '体素数',
      },
    },
  },
};

export function getThemeShowcase(locale: Locale): ThemeShowcaseBundle {
  return showcaseByLocale[locale];
}
