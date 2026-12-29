# LX Crystal Matrix 首页重构任务清单（终态同步）

- **工作区**：`.worktrees/theme-refactor`（分支 `feat/theme-refactor`）
- **设计基准**：`docs/feature/theme-refactor/design.md`
- **评审追踪**：`docs/feature/theme-refactor/review.md`

---

## 已完成阶段

- [x] **Phase 0**：创建 `.worktrees/theme-refactor` 独立工作区、初始化 `codebase-memory-mcp` 与 `codegraph`，安装 `motion`、`three`、`@types/three`、`vitest`、`@types/node`。
- [x] **Phase 1**：抽离 `src/config/lxMatrix.ts`（20×14 / 212 体素），重构 `BaseLayout.astro` 与 `i18n.ts`。
- [x] **Phase 2**：完成 4 套候选主题原型并由用户选定 **Theme 4（LX Crystal Matrix 3D）**，移除其余 3 套主题与 `/themes/` 脚手架，扶正 `/` 与 `/zh/` 为正式 3D 首页。
- [x] **Phase 3**：重构为 6 屏无滚动条单次滚轮整屏视差布局，与 6 种 3D LX 体素形态（`MONOLITH` / `HELIX` / `ORBIT` / `WAVE` / `VORTEX` / `ZERO-G`）严格 1:1 映射。
- [x] **Phase 4**：彻底移除 `backdrop-filter: blur`，升级端正 3D 挤出透明方块卡片（含左上角内部 45° 景深棱线与精细 Hover 扫光抬升）、6 套差异化视差布局与专属入场动效、先锋空间刊物封面首屏，修复 Windows 3D/滚轮/ANGLE 兼容性。
- [x] **Phase 5**：3 路并行只读 `explorer` 全面代码评审并产出 `docs/feature/theme-refactor/review.md`。

---

## 当前收口阶段：Review P0–P3 修复与验收

- [x] **R1（P0-1 / P0-2 / P0-3）**：修复移动端 HUD 溢出与间距、短视口/移动端单屏滚动兜底、同步 `design.md` 与 `task.md`。
- [x] **R2（P1-1 / P1-2 / P1-3 / P1-4 / P1-6）**：为非活跃屏加 `inert`、修复 CSS 3D fallback `--vx/--vy/--vc` 与 6 形态、补齐 WebGL context lost/restored 与 `forceContextLoss()`、修复 390px 移动端 3D 字标水平裁切、恢复 3D 画布 `:focus-visible` 焦点环。
- [x] **R3（P1-5 / P1-7 / P1-8）**：将 `overflow: hidden` 限定到 `html:has(.px-viewport)`、清理 `i18n.ts` 死字段并将全部硬编码英文 UI/aria 迁入 `themeShowcase.ts`、同步更新 `AGENTS.md` / `design-system.md` / `project-directory-structure.md` / `blog-writing-standards.md`。
- [x] **R4（P2-1 / P2-2 / P2-3 / P2-4 / P3-1）**：消除 `setActivePage` 副作用并补齐修饰键/`onBlur`/`touchcancel`/`aria-live`、修复 `pager.ts` clamp 边界、清理孤立死 CSS 与右侧进度条重叠、统一相机 `lookAt` 与 `deltaTime`、自包含 `LxMark.astro`、修正 `zh/index.astro` `currentPath`、加固 Vitest 自动化测试套件。
- [x] **R5（最终验证）**：执行 `pnpm check`、`pnpm lint`、`pnpm build`、`pnpm test` 全部通过并提交。
