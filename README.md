# lx-blog

基于 Astro 的静态博客，部署在 GitHub Pages；文章以 Markdown/MDX 存在仓库中，React 仅作为交互岛（评论区）使用，主题取自 lx-tui 的 LX 像素字标。

## 当前状态

已初始化 Astro 项目与一个 LX 像素主题首页，包管理使用 pnpm，可通过 `pnpm dev` 本地预览；文章详情、标签页与评论区待接入。

## 本地运行

```bash
pnpm install
pnpm dev      # 本地开发 http://localhost:4321/
pnpm dev:lan  # 局域网访问：监听所有地址并打印 Network URL
pnpm build    # 构建到 dist/
pnpm preview  # 预览构建结果
pnpm check    # Astro / TypeScript 类型检查
```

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
