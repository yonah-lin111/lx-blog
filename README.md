# lx-blog

基于 Astro 的静态博客，部署在 GitHub Pages；文章以 Markdown/MDX 存在仓库中，React 仅作为交互岛（评论区）使用，主题取自 lx-tui 的 LX 像素字标。

## 当前状态

已初始化 Astro 项目与一个 LX 像素主题首页，可通过 `npm run dev` 本地预览；文章详情、标签页与评论区待接入。

## 技术栈（计划）

- Astro + TypeScript + MDX
- React（仅评论区，`@giscus/react` + Giscus / GitHub Discussions）
- GitHub Actions + GitHub Pages
- 本地 Agent 直接维护 `src/content/blog/`

## 规范入口

- `AGENTS.md`
- `docs/standards/project-directory-structure.md`
- `docs/standards/blog-writing-standards.md`
- `docs/standards/content-standards.md`
- `docs/standards/design-system.md`
