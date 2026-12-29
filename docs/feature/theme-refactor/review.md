# Code Review Report — LX Crystal Matrix Theme Refactor

- **评审分支**：`feat/theme-refactor`（工作区 `.worktrees/theme-refactor`）
- **评审方式**：3 路并行只读 `explorer` 子代理（WebGL/动效与无障碍、CSS/响应式几何、规范文档/配置与测试）
- **基线提交**：`f3c1d7d`

---

## P0（阻断级：严重可用性失效或核心文档严重过期）

### P0-1｜移动端 / 窄屏顶部 HUD 溢出裁切且与语言切换器贴边重叠
- **位置**：`src/styles/crystal-matrix.css`（`.px-top-hud`、`.px-mode-group`）、`src/components/crystal-matrix/CrystalMatrixIsland.tsx`
- **关键点**：`.px-mode-group` 为不换行 `inline-flex`，容纳 7 个按钮（`MONOLITH..ZERO-G` + `FX ON`）总宽约 `480px`；390px 视口下 HUD 内容区仅约 `248px`，右侧按钮被裁切不可点；`<=640px` 时 `right: 108px` 与 `.crystal-lang-switch` 贴边重叠。
- **错误原因**：从 3 态扩展到 6 态 + `FX` 开关后未为窄屏增加横向滚动容错与安全右距。
- **修复方案**：`.px-mode-group` 增加 `max-width: 100%; overflow-x: auto;` 与弹性收缩；调整 `.px-top-hud` 桌面/移动端 `right` 安全间距，并按 HUD 高度调优 `.px-screen` 顶部留白。
- **状态**：已修复

### P0-2｜短视口与移动端（≤960px / 390×844）固定 `100dvh` 导致多卡片页面上下截断
- **位置**：`src/styles/crystal-matrix.css`（`.px-screen`）、`src/components/crystal-matrix/CrystalMatrixIsland.tsx`
- **关键点**：390×844 或 960×720 下 Screen 02 / 04 / 05 内容高度超出 `100dvh`，因全局 `overflow: hidden` 且 `.px-screen` 无内部滚动兜底，卡片上下边缘被直接截断且无法查看。
- **错误原因**：视差翻页依赖全视口硬锁，未针对小屏/短视口提供单屏内部滚动与滚轮边界判定。
- **修复方案**：在 `<=960px` 或短视口下为 `.px-screen` 开启 `overflow-y: auto; align-items: flex-start;`（仍隐藏滚动条），并在 `wheel` / `touch` 翻页前检查当前屏是否已滚至顶/底边缘。
- **状态**：已修复

### P0-3｜`docs/feature/theme-refactor/design.md` 与 `task.md` 严重过期
- **位置**：`docs/feature/theme-refactor/design.md`、`docs/feature/theme-refactor/task.md`
- **关键点**：旧规划文档仍停留在 4 套候选主题 + `/themes/` 选型区 + 166 体素 3 态方案，与已收敛落地的单主题 Crystal Matrix 6 屏 6 态 212 体素架构严重脱节。
- **错误原因**：用户选定 Theme 4 并历经 6 屏重构、纯透明 3D 卡片、Windows 兼容修复与空间刊物首屏重构后，未同步回写 feature 文档。
- **修复方案**：重写并同步 `docs/feature/theme-refactor/design.md` 与 `task.md` 至当前真实架构并纳入 worktree 版本控制。
- **状态**：已修复

---

## P1（高优先级：功能缺陷、无障碍违规、跨端渲染与规范漂移）

### P1-1｜非当前视差屏仅设 `aria-hidden="true"` 未加 `inert`，隐藏按钮仍可键盘 Tab 聚焦
- **位置**：`src/components/crystal-matrix/CrystalMatrixIsland.tsx`（6 个 `<section className="px-screen">` 与 `CrystalVoxelCanvas`）
- **关键点**：隐藏屏中的按钮依然存在于键盘 Tab 顺序中，违反 WCAG `aria-hidden` 规范；3D 画布在非首屏时也可被键盘聚焦触发。
- **错误原因**：仅切换了 `aria-hidden` 与 CSS `pointer-events`，遗漏 HTML `inert` 属性与条件 `tabIndex`。
- **修复方案**：为所有非活跃 `<section>` 增加 `inert={activePage !== idx}`；3D 画布非活跃时设为 `tabIndex={-1}` 并忽略 `e.repeat`。
- **状态**：已修复

### P1-2｜WebGL 降级 CSS 3D Fallback 体素位置错乱且缺失 `helix` / `orbit` / `vortex` 形态
- **位置**：`src/components/crystal-matrix/CrystalVoxelCanvas.tsx`、`src/styles/crystal-matrix.css`
- **关键点**：JSX 内联写了无效的 `left`/`top`，未传递 CSS Grid 所需的 `--vx`/`--vy`/`--vc`，导致 212 个体素堆叠在左上角；且 `getFallbackVoxelTransform` 仅实现 `zero-g`/`wave`，其余 3 种形态退化为 `monolith`。
- **错误原因**：CSS 使用 Grid 自定义属性定位，而 TSX 侧误写绝对定位样式，且扩展 6 形态时漏补 fallback 分支。
- **修复方案**：TSX 传入 `'--vx': cell.x + 1`、`'--vy': cell.y + 1`、`'--vc': cell.fallbackHex`，并补齐 6 种形态的 CSS 3D fallback 变换。
- **状态**：已修复

### P1-3｜WebGL 缺少 `webglcontextlost` / `webglcontextrestored` 监听与卸载 `forceContextLoss()`
- **位置**：`src/components/crystal-matrix/CrystalVoxelCanvas.tsx`
- **关键点**：GPU 上下文丢失时不会自动降级到 CSS 3D fallback，恢复后在 `FX OFF` 静帧下会留白；StrictMode/HMR 卸载未调用 `renderer.forceContextLoss()`。
- **错误原因**：仅捕获了 `new THREE.WebGLRenderer` 构造异常，未处理运行时上下文事件。
- **修复方案**：监听 `webglcontextlost`（`preventDefault` + 暂停 RAF + 降级提示）与 `webglcontextrestored`（重置 `instanceMatrix`/`instanceColor` 并重绘），卸载时调用 `renderer.forceContextLoss()`。
- **状态**：已修复

### P1-4｜移动端 390px 竖屏下 3D LX 字标左右被裁切约 15%
- **位置**：`src/components/crystal-matrix/CrystalVoxelCanvas.tsx`（`syncCameraAndViewport`）
- **关键点**：`aspect ≈ 0.50` 时相机距离被 `Math.min(38, ...)` 夹死在 `38`，水平可视宽度约 `13.9` 小于 20 列 LX 字标宽度 `19.6`。
- **错误原因**：经验公式未按 `tan(fov / 2) * aspect` 反算所需水平视锥宽度。
- **修复方案**：基于垂直 FOV (`40°`) 与目标水平宽度（`21.5`）精确反算 `z`，上限放宽至 `64`。
- **状态**：已修复

### P1-5｜`BaseLayout.astro` 全局加载 `html, body { overflow: hidden }` 破坏 `<noscript>` 与未来文章页滚动
- **位置**：`src/styles/crystal-matrix.css`、`src/layouts/BaseLayout.astro`
- **关键点**：无条件锁定 `html, body` 为 `100dvh; overflow: hidden` 会导致无 JS 降级页和后续文章详情页无法纵向滚动。
- **错误原因**：将首页视差视口锁直接写在了全局 `html, body` 选择器上。
- **修复方案**：使用 `html:has(.px-viewport), body:has(.px-viewport)` 限定全视口锁，保障 `<noscript>` 与普通阅读页可正常滚动。
- **状态**：已修复

### P1-6｜`.crystal-voxel-stage { outline: none }` 覆盖全局 `:focus-visible` 焦点环
- **位置**：`src/styles/crystal-matrix.css`
- **关键点**：键盘聚焦 3D 画布时焦点环消失，违反项目焦点环规范。
- **错误原因**：后置同权重 `outline: none` 覆盖了全局 `:focus-visible`。
- **修复方案**：移除 `outline: none`，显式设置 `.crystal-voxel-stage:focus-visible { outline: 2px solid var(--lx-pink-deep); outline-offset: -4px; }`。
- **状态**：已修复

### P1-7｜组件内硬编码英文 UI/aria 文案泄漏至中文页，`i18n.ts` 残留旧首页死字段
- **位置**：`src/components/crystal-matrix/CrystalMatrixIsland.tsx`、`src/components/crystal-matrix/CrystalVoxelCanvas.tsx`、`src/config/themeShowcase.ts`、`src/config/i18n.ts`
- **关键点**：`3D voxel physics mode`、`FX ON/OFF`、`Page navigation`、`ACTIVE FORM`、`CSS 3D VOXEL FALLBACK` 硬编码英文出现在 `/zh/` 页面；`i18n.ts` 保留 14 个旧首页废弃字段；中文页签 `05 导览 / 06 信号` 与英文 `05 SIGNALS / 06 PORTAL` 语义错位。
- **错误原因**：快速迭代交互时将辅助文案直接写在 TSX 中，且未同步清理已下线旧首页的 `SiteCopy` 字段。
- **修复方案**：将全部 UI/aria 文案收入 `themeShowcase.ts` 双语结构并对齐中英语义；精简 `i18n.ts` 为当前真实使用的字段。
- **状态**：已修复

### P1-8｜仓库规范文档与实际代码存在漂移
- **位置**：`docs/standards/design-system.md`、`AGENTS.md`、`docs/standards/project-directory-structure.md`、`docs/standards/blog-writing-standards.md`
- **关键点**：令牌数值与 `tokens.css` 存在差异；仍残留旧 Bento/Dock/展示舱与旧 `global.css` 描述；`blog-writing-standards.md` 仍禁渐变/阴影；需明确记录 Windows 动效兼容策略（默认开启 + HUD 显式 `FX ON/OFF`）。
- **错误原因**：多轮视觉迭代后未全量同步 4 份规范文档。
- **修复方案**：一次性同步 4 份规范文档与实际代码保持 100% 一致。
- **状态**：已修复

---

## P2（中优先级：交互边界、CSS 清理与测试加固）

### P2-1｜翻页状态机副作用、事件修饰键守卫、键盘预览复位与 `aria-live` 缺失
- **位置**：`src/components/crystal-matrix/CrystalMatrixIsland.tsx`
- **关键点**：`setActivePage` updater 内包含副作用（写 `lockUntilRef` + `setActiveMode`）；`cycleMode` 未同步页码；`wheel` 拦截了 `Ctrl+滚轮` 缩放；`keydown` 未跳过修饰键与 `isContentEditable`；缺 `touchcancel`；右侧章节触发列缺 `onBlur` 复位；缺 `aria-live="polite"` 播报；`FX OFF` 未停用 `px-sheen-sweep` 和 pointer 弹簧。
- **错误原因**：状态逻辑与 DOM 事件处理未抽离纯更新与完整边界守卫。
- **修复方案**：改用 `activePageRef` 同步计算并设置锁；`cycleMode` 走 `goToPage`；补齐修饰键/`touchcancel`/`onBlur`/`aria-live` 及 `FX OFF` 全量静音。
- **状态**：已修复

### P2-2｜`pager.ts` `totalPages <= 1` 边界未严格 clamp
- **位置**：`src/components/crystal-matrix/pager.ts`
- **关键点**：`resolveNextPage(5, 0, 1)` 返回 `5` 而非 `0`。
- **错误原因**：早退分支直接返回 `Math.max(0, currentPage)`。
- **修复方案**：统一 clamp 至 `[0, Math.max(0, totalPages - 1)]` 并补单测。
- **状态**：已修复

### P2-3｜孤立死 CSS 选择器、右侧进度条重叠、641–648px 断点与静态视角跳变
- **位置**：`src/styles/crystal-matrix.css`、`src/components/crystal-matrix/CrystalVoxelCanvas.tsx`
- **关键点**：存在 `.px-headline`/`.px-scroll-cue`/`.px-signals-layout` 等 10+ 孤立选择器；`.px-screen` 右距在 960/1280px 下与 `.px-pager-rail` 轻度重叠；`.px-pager-label` 0.55 透明度对比度偏低且移动端 `display:none` 丢失可访问名；641–648px 存在 7px 溢出；`CrystalVoxelCanvas` 静态与动画 `lookAt` 不一致且旋转未乘 `deltaTime`。
- **错误原因**：迭代替换首屏后遗留旧样式，细节间距与相机常量未统一。
- **修复方案**：清理全部死 CSS，桌面 `.px-screen` 右距增至 `128px`，提升 `.px-pager-label` 对比度并在移动端改用 `.sr-only`，将首屏单列断点调至 `760px`，统一 `lookAt(0, -0.6, 0)` 与 `deltaTime` 旋转。
- **状态**：已修复

### P2-4｜自动化测试覆盖面偏薄
- **位置**：`tests/buildOutput.test.ts`、`tests/pager.test.ts`、`tests/themeShowcase.test.ts`
- **关键点**：未断言中文页面正文与 `<noscript>` 输出、未直接检查构建产物 `dist/_astro/*.css` 无 `backdrop-filter`、未覆盖 `pager.ts` 边界阈值与 `i18n.getCopy()`。
- **修复方案**：扩充 3 个测试文件的断言覆盖面。
- **状态**：已修复

---

## P3（低优先级：语义规范与自包含组件打磨）

### P3-1｜`zh/index.astro` `currentPath` 语义修正与 `LxMark.astro` 自包含样式
- **位置**：`src/pages/zh/index.astro`、`src/components/lx/LxMark.astro`
- **关键点**：`zh/index.astro` 传 `currentPath="/"` 语义应为 `"/zh/"`；`LxMark.astro` 因删除 `global.css` 失去 `.lx-mark` 样式定义。
- **修复方案**：`zh/index.astro` 改为 `currentPath="/zh/"`；为 `LxMark.astro` 补充 scoped `<style>` 使其在任何 2D 页面开箱即用。
- **状态**：已修复
