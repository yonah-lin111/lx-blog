# LX Crystal Matrix 首页重构设计文档（终态架构）

> 本文件反映选型收敛后的正式落地架构：用户最终选定 **Theme 4（LX Crystal Matrix — 3D 透明晶体体素像素主题）** 作为 `lx-blog` 唯一正式视觉基准，已移除其余 3 套候选主题与 `/themes/` 选型区脚手架，并将首页重构为 **6 屏无滚动条全视口 3D 视差架构**。

---

## 1. 架构原则与核心边界

- **Astro 静态优先 + 严格交互岛**：`src/pages/index.astro` 与 `src/pages/zh/index.astro` 编译为静态 HTML，3D 与视差交互仅通过 `<CrystalMatrixIsland client:only="react" />` 挂载，同时保留完整 `<noscript>` 语义降级内容；未来文章详情页不引入 `three`。
- **零外链资源 & 零模糊纯透明材质**：使用系统 `--font-sans` / `--font-mono`；所有卡片与浮层严禁使用 `backdrop-filter: blur`，统一采用纯透明 RGBA 晶体材质 + 端正 3D 挤出厚壁（`14px`，悬停加深至 `20px`）+ 左上角内部 45° 透明景深棱线。
- **唯一像素矩阵真相源**：`src/config/lxMatrix.ts` 定义 `20×14` LX 字标（212 个非透明像素），同时驱动 3D `THREE.InstancedMesh` 与 2D `LxMark.astro`。
- **完整 EN / 中文双语**：默认英语 `/` 与简体中文 `/zh/` 对称渲染，所有 UI 与无障碍文案收口于 `src/config/themeShowcase.ts` 与 `src/config/i18n.ts`。

## 2. 目录结构

```
src/
├── config/
│   ├── i18n.ts                          # 站点基础元信息、localePath、languageNames
│   ├── lxMatrix.ts                      # 20×14 LX 像素矩阵唯一真相源（212 非透明体素）
│   └── themeShowcase.ts                 # 6 屏双语内容与全量 UI/aria 字典
├── layouts/
│   └── BaseLayout.astro                 # 通用页面壳与右上角双语切换胶囊
├── components/
│   ├── lx/LxMark.astro                  # 自包含 2D LX 像素字标（scoped style）
│   └── crystal-matrix/
│       ├── pager.ts                     # 单次滚轮/触控翻页纯函数（兼容 Windows deltaMode）
│       ├── CrystalVoxelCanvas.tsx       # Three.InstancedMesh 212 体素 6 形态引擎 + CSS 3D 降级
│       └── CrystalMatrixIsland.tsx      # 6 屏无滚动条全视口视差舞台 + 3D 实体方块卡片
├── styles/
│   ├── tokens.css                       # --lx-* 品牌像素色与 --cm-* 纯透明晶体令牌
│   └── crystal-matrix.css               # 6 屏差异化布局、3D 挤出卡片、高端 Hover 动效
└── pages/
    ├── index.astro                      # 英文正式首页 /
    └── zh/index.astro                   # 中文正式首页 /zh/
tests/
├── lxMatrix.test.ts
├── pager.test.ts
├── themeShowcase.test.ts
└── buildOutput.test.ts
```

## 3. 6 屏视差章节与 6 种 3D LX 体素形态（1:1 映射）

| 屏序 | 章节 | 3D LX 形态 | 页面架构布局 | 专属入场动效 |
|---|---|---|---|---|
| `01` | MONOLITH | `monolith`（完整体素碑） | 先锋空间刊物封面：左侧垂直脊线 + 右侧悬停实时变形 3D 章节列 + 底部贯通地平线栏（无居中无意义装饰） | 脊线左滑、章节列右滑、地平线栏上浮 |
| `02` | ABOUT | `helix`（3D 双螺旋） | 12 列非对称像素拼贴（左主块 + 右三支柱 + 底四指标） | 左右对向飞入 + 底部指标级联弹入 |
| `03` | STACK | `orbit`（3D 同心星环） | 四角星环卫星布局（中央留出观测窗透出 3D 星环） | 四象限向心汇聚 |
| `04` | OPTICS | `wave`（立体正弦潮汐） | 上升式 3D 对角阶梯瀑布（`68px → 34px → 0px`） | 波浪 3D 翻转级联（`rotateX: -28deg → 0`） |
| `05` | SIGNALS | `vortex`（色槽深层棱镜） | 左侧巨型 `05` 编排栏 + 右侧 3 层水平错位棱镜扇 | 高速切入拉直（`x: +150 → 0, skewX: -8° → 0`） |
| `06` | PORTAL | `zero-g`（失重爆散星群） | 中央巨幕传送门 + 四枚徽章 + 底部一键返回 01 | 缩放涌现 + 徽章弹射展开 |

## 4. 跨平台、性能与无障碍守卫

- **Windows 兼容**：
  - `MeshPhysicalMaterial` 采用单通道清漆透明玻璃（无多通道 `transmission` FBO），规避 Windows ANGLE/D3D11 黑屏/卡顿，并提供两级 `WebGLRenderer` 初始化重试；
  - `pager.ts` 自动按 `WheelEvent.deltaMode` 折算行/页滚动单位，防止 Windows 鼠标 `±3` 行滚动被忽略；
  - 默认开启完整 3D 与动效（避免 Windows 关闭系统桌面动画时整站静默冻结），同时在顶部 HUD 提供显式 **`FX ON / FX OFF`** 按钮供用户一键切换静态减弱动效模式。
- **无障碍与资源清理**：
  - 非当前视差屏设置 `inert` + `aria-hidden="true"`，杜绝隐藏按钮被 Tab 聚焦；
  - `aria-live="polite"` 实时播报翻页与形态变化；3D 画布保留高对比 `:focus-visible` 焦点环；
  - WebGL 监听 `webglcontextlost` / `webglcontextrestored` 并支持 6 形态 CSS 3D 降级，卸载时严格执行 `geometry/material/mesh/renderer.dispose()` 与 `renderer.forceContextLoss()`；
  - 视口锁限定于 `html:has(.px-viewport)`，确保 `<noscript>` 与未来文章阅读页可正常纵向滚动。
