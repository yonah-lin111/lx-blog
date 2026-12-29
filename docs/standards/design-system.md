# 设计系统：LX Crystal Matrix（3D 玻璃体素像素主题）

本文定义 `lx-blog` 的正式视觉语言与交互参考。主题以 `lx-tui` 的 20×14 `LX` 粉-青像素基因作为核心符号，升级为 **深邃暗夜极光 × 3D 物理折射玻璃体素 × 透明空间 Bento 卡片** 的现代光学像素风格。所有颜色、材质、字体与节奏必须从本文件与 `src/styles/tokens.css` 取用，并以首页参考实现 `src/components/crystal-matrix/` + `src/styles/crystal-matrix.css` 为基准。

## 主题定位与参考实现

- **风格极性**：暗色优先（`color-scheme: dark`，深空底色 `#07060f` + 28px 像素点阵与粉/青/天空蓝柔和极光光晕），高对比亮白正文（`#f4f1fb`）与半透明磨砂玻璃层次。
- **核心视觉锚点（3D 玻璃体素碑）**：将 20×14 `LX` 像素字标立体化为 212 块物理玻璃体素（单次 Draw Call `THREE.InstancedMesh` + `MeshPhysicalMaterial` + 粉/青双点光源与轮廓光），支持 **6 种物理形态**（`MONOLITH` 体素碑 / `HELIX` 双螺旋 / `ORBIT` 星环 / `WAVE` 潮汐 / `VORTEX` 棱镜层 / `ZERO-G` 爆散），与首页 6 个视差章节严格一一对应。
- **参考实现路径**：
  - 3D 体素画布：`src/components/crystal-matrix/CrystalVoxelCanvas.tsx`
  - 空间 Bento 与磁吸 Dock 交互岛：`src/components/crystal-matrix/CrystalMatrixIsland.tsx`
  - 主题样式基准：`src/styles/crystal-matrix.css`
  - 唯一像素矩阵真相源：`src/config/lxMatrix.ts`
- **静态优先与按需加载边界**：
  - `Three.js` 与 `motion/react` 仅允许挂载在首页或明确需要 3D/空间交互的 `client:only="react"` 交互岛中；
  - 文章详情页、归档页等纯阅读页必须保持纯静态 HTML + 零 WebGL 开销，沿用同一套暗色磨砂玻璃令牌与 `72ch` 舒适阅读宽度。
- **禁止外链资源**：不使用外链字体、外链图片 CDN 或第三方图标库，全部使用原生系统字体与本地/内联资产。

## 品牌像素字标（20×14 唯一真相源）

字标定义集中在 `src/config/lxMatrix.ts`（`LX_GRID`、`LX_SLOT_TOKEN_MAP`、`getLxVoxelCells()`），字符即调色板槽位：`.` 透明，`k` 描边，`p` 主体粉，`n` 深粉，`b` 天空蓝，`c` 亮青，`w` 高光白（共 212 个非透明体素）。

```text
.kkk...kkkkk....kkkk
kppbk..kccck...kpppk
kppbk..kbbbk...kppnk
kppbk..kbbbk..kppnnk
kppbk..kkbbbbkppnnk.
kppbk...kbbbkppnnk..
kppbk....kbkppnnk...
kppbk....kbkppnk....
kppbk....kppnnknpk..
kppbk...kppnnknnpk..
kppbk..kppnnknnnnpk.
kppbkppkpppnkk.knnnk
kbbbbbkpnnkk...knnnk
kkkkkkkkkkk.....kkkk
```

- 2D 场景通过 `src/components/lx/LxMark.astro` 渲染；3D 场景通过 `getLxVoxelCells()` 驱动 `THREE.InstancedMesh`，禁止在组件中复制矩阵字面量。
- 2D 展示按整数倍放大，保持像素边缘锐利；3D 展示保持等比立方体素比例，不得拉伸变形。

## 颜色与玻璃材质令牌（`src/styles/tokens.css`）

### 品牌像素核心色

| 令牌 | 色值 | 用途 |
|---|---|---|
| `--lx-ink` | `#1a1a2e` | 字标深色描边 `k` |
| `--lx-muted` | `#a9a3be` | 次要文字、元信息 |
| `--lx-paper` | `#07060f` | 全局深空页面底色 |
| `--lx-surface` | `rgba(20, 18, 38, 0.52)` | 通用半透明玻璃表面 |
| `--lx-border` | `rgba(255, 255, 255, 0.12)` | 基础玻璃描边、分隔线 |
| `--lx-pink` | `#e8a6c4` | 品牌主粉 `p`、点光源与高亮 |
| `--lx-pink-deep` | `#b85a8a` | 深粉 `n`、焦点环与强调色 |
| `--lx-sky` | `#8fc7e8` | 品牌天空蓝 `b` |
| `--lx-cyan` | `#7cc4fa` | 亮青 `c`、高光与冷色点光源 |
| `--lx-white` | `#ffffff` | 高光 `w` |

### Crystal Matrix 空间玻璃令牌

| 令牌 | 值 | 用途 |
|---|---|---|
| `--cm-bg` | `#07060f` | 暗夜空间舞台主背景 |
| `--cm-bg-elevated` | `rgba(14, 12, 28, 0.56)` | 抬升态纯透明晶体容器 |
| `--cm-bg-glass` | `rgba(12, 10, 26, 0.44)` | 纯透明晶体面板（**禁止使用 `backdrop-filter: blur`**，保持背后 3D 体素与网格锐利透出） |
| `--cm-bg-glass-strong` | `rgba(14, 12, 30, 0.72)` | 高对比透明浮层（语言切换器、右侧 3D 翻页方块、翻页按钮） |
| `--cm-text` | `#f4f1fb` | 主正文与标题文字 |
| `--cm-text-muted` | `#b4aec9` | 摘要、日期、次级元信息 |
| `--cm-border` | `rgba(255, 255, 255, 0.16)` | 1px 晶体边缘线 |
| `--cm-border-strong` | `rgba(255, 255, 255, 0.3)` | 悬停/激活态晶体亮边 |
| `--cm-pink` / `--cm-pink-deep` / `--cm-cyan` / `--cm-sky` | 映射 `--lx-*` | 3D 晶体主题语义色别名 |
| `--cm-shadow` | `0 24px 60px rgba(2, 2, 10, 0.58)` | 空间浮层深投影 |

- 品牌粉蓝延续 `lx-tui` 256 色基因，网页中统一通过 `--lx-*` 与 `--cm-*` CSS 变量引用，禁止在组件中写死散落的色值。

## 字体与排版

- **正文字体**（系统无衬线栈，零外链字体）：
  `--font-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif`
- **等宽字体**（用于代码、HUD 遥测栏、编号、标签与元信息，保留终端像素风辨识度）：
  `--font-mono: ui-monospace, 'SFMono-Regular', 'SF Mono', 'Cascadia Mono', 'Cascadia Code', Consolas, 'Liberation Mono', 'Courier New', monospace`
- 字体令牌仅定义在 `src/styles/tokens.css`，组件禁止另写 `font-family` 栈。
- 文章正文页保持最大行宽 `72ch`、正文 `16px`、行高 `1.75`；首页空间舞台最大宽度 `1220px`，左右安全边距 `24px`（移动端收窄为 `16px`）。

## 布局与空间组件规范

- **首页全视口 6 屏像素方块视差架构（无滚动条整屏切换）**：
  - 仅在挂载 `.px-viewport` 时锁定 `100dvh` 视口并隐藏原生滚动条（`html:has(.px-viewport)`，确保 `<noscript>` 与未来文章页正常纵向滚动），提供 **6 个全屏视差章节（`01`–`06`）**，通过单次滚轮（720ms 防抖 + `deltaMode` 行/页折算）、键盘方向键/翻页键、触控上下滑或右侧 **像素方块进度条（`01`–`06`）** 直接切换整屏。
  - 首屏采用**先锋空间刊物封面**（左侧通高垂直脊线 + 右侧悬停实时变形 3D 章节列 + 底部贯通地平线栏），第 2–6 屏依次采用非对称拼贴、四角星环卫星、上升式 3D 对角阶梯、左侧巨型编号+棱镜扇与中央传送门 6 套差异化布局与入场动效。
- **顶部透明 HUD**：展示品牌标识、212 体素统计、6 态物理模式直选按钮与显式 **`FX ON / FX OFF`（动效开/关）** 开关，搭配右上角双语切换胶囊 `.crystal-lang-switch`。
- **端正 3D 挤出透明方块卡片（Upright 3D Solid Crystal Blocks）**：所有卡片保持端正平直（静止 `0°`，悬停仅微幅 ±3° 轻抬，拒绝歪斜失衡），采用纯透明 RGBA 晶体材质（**零 `backdrop-filter: blur`**）配合右侧 + 底部 45° 斜切 `14px`（悬停延展至 `20px`）发光晶体厚壁、左上角 45° 内部透明棱线、错位透明背板与斜向晶体扫光。
- **文章阅读页与评论区**：文章页延续同一套暗色磨砂玻璃容器与粉青标签，采用常规纵向阅读滚动与 `72ch` 舒适行宽；Giscus 评论区位于文末，顶部以 `1px dashed var(--cm-border)` 分隔，使用 `client:only="react"` 挂载。

## 交互、性能与无障碍守卫

- **焦点环**：所有可交互元素必须保留高对比焦点样式 `2px solid var(--lx-pink-deep)`（`outline-offset: 2px`）。
- **减弱动效与跨平台兼容（`FX ON / FX OFF`）**：
  - 为规避 Windows 关闭桌面“显示动画效果”或远程桌面模式时系统级 `prefers-reduced-motion` 静默冻结 3D 体验，首页默认开启完整 3D 与动效，并在顶部 HUD 提供显式 **`FX ON / FX OFF`** 按钮；
  - 切换为 `FX OFF` 后，`<MotionConfig reducedMotion="always">`、3D WebGL 画布立即切为确定性单帧静态渲染并停止 `requestAnimationFrame`、`[data-motion='reduced']` 停用所有 CSS 关键帧与扫光动画。
- **WebGL 性能与资源清理硬约束**：
  - `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))`；采用单通道清漆玻璃材质（规避 Windows ANGLE 多通道 `transmission` 兼容问题）并提供降级重试；
  - 使用 `ResizeObserver` 按垂直 FOV 与 `aspect` 精确反算相机距离（保障 390px 移动端字标不被横向裁切）；
  - 监听 `visibilitychange`（后台暂停）与 `webglcontextlost`/`webglcontextrestored`（丢失自动降级 6 形态 CSS 3D 体素网格，恢复自动重绘）；
  - 组件卸载严格调用 `geometry/material/mesh/renderer.dispose()` 与 `renderer.forceContextLoss()`。

## 禁止事项

- 禁止在组件中写死与 `tokens.css` 脱节的十六进制色值、自定义外链字体或通用 UI 框架皮肤（如 Tailwind / MUI 默认主题）。
- 禁止在普通文章详情页引入 `three` 或全屏 WebGL 画布。
- 禁止用外部 CDN 图标或图片替代本地资源。
