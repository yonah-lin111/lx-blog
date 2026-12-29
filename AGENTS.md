# lx-blog 项目规范

编写、提交或评审任何文件前，必须阅读并遵守：

- `docs/standards/project-directory-structure.md`
- `docs/standards/blog-writing-standards.md`
- `docs/standards/content-standards.md`
- `docs/standards/design-system.md`

## Agent 执行规则

- 这是一个 **Astro 静态博客**：文章页面在构建时生成 HTML，React 只作为交互岛使用，禁止把整站改写成 React SPA。
- 文章内容唯一来源是 `src/content/blog/` 下的 Markdown/MDX；所有页面通过 `src/lib/posts.ts` 读取文章，禁止在页面中直接调用 `getCollection('blog')` 绕过草稿过滤。
- 内容修改只允许改 `src/content/blog/`、`src/assets/images/` 等数据文件；修改布局、组件或构建配置前先确认职责归属。
- 保留 `src/` 目录边界：`layouts/` 只做页面壳与 SEO 元信息，`components/` 只做可复用 UI，`lib/` 只做数据查询与解析，`pages/` 只做路由与页面组装；禁止在布局里堆业务逻辑。
- 评论区使用 `@giscus/react`，只能在浏览器侧挂载（`client:only="react"`）；Giscus 数据存 GitHub Discussions，不写入仓库文件，禁止用 agent 修改讨论正文或绕过人工审核自动公开发布。
- 项目主题为 **LX Crystal Matrix（3D 透明晶体体素像素风格）**：视觉参考以首页 `src/components/crystal-matrix/` 与 `src/styles/crystal-matrix.css` 为基准（20×14 `LX` 粉-青像素矩阵唯一真相源 `src/config/lxMatrix.ts` + `THREE.InstancedMesh` 6 态 212 体素碑 + 6 屏全视口视差舞台 + 纯透明零 `backdrop-filter: blur` 端正 3D 挤出方块卡片）。颜色、晶体材质、字体与间距只从 `src/styles/tokens.css` 与 `docs/standards/design-system.md` 取用，禁止引入外链字体/CDN 或其他主题。
- 3D 与动效交互岛守卫：`three` 与 `motion/react` 仅允许通过 `client:only="react"` 挂载于首页等图形交互岛，禁止污染纯静态文章阅读页；首页默认开启动效以兼容 Windows 系统设置并在顶部 HUD 提供显式 `FX ON/OFF` 减弱动效开关，WebGL 画布必须落实 `dpr <= 2`、`visibilitychange` 后台暂停、`webglcontextlost`/`restored` 处理、6 态 CSS 3D 降级及卸载 `dispose()` + `forceContextLoss()`。
- 多语言：默认语言为英语，首页位于 `/`；中文位于 `/zh/`。站点基础文案集中在 `src/config/i18n.ts`，首页空间文案集中在 `src/config/themeShowcase.ts`，一个页面只通过 `BaseLayout` 的 `locale` 渲染对应语言，禁止在组件里硬编码中英文。
- 文案与内容语言跟随用户输入语言；代码标识符、配置键、目录名使用英文稳定值；仓库文档使用简体中文。
- 修改内容后至少运行：`pnpm check` 与 `pnpm build`；只针对受影响页面或字段做手工核对。
- 本地局域网预览使用 `pnpm dev:lan`（`astro dev --host`，监听所有地址）；该模式仅供开发联调，禁止用于生产环境。
- 不把草稿当成秘密：公开仓库中的 `draft: true` 文件仍可被直接读取，敏感信息不得放进公开仓库。
- 以上文档是项目规范的唯一来源；若与上级指令冲突，以上级指令为准。

## 内容与部署

- 地址形态：GitHub 用户站 `https://<username>.github.io`，`astro.config.mjs` 的 `site` 指向该地址，`base` 保持 `/`。
- 部署：`main` 分支 push 触发 GitHub Actions，构建产物发布到 GitHub Pages；不依赖 Pages 的服务端功能。
- 评论：Giscus 使用 `mapping="pathname"`、`strict="1"`；文章文件路径与 slug 视为稳定契约，改 slug 前必须迁移或确认旧讨论可弃用。
- 文章 frontmatter 必须通过 `src/content.config.ts` 的 Zod schema 校验，禁止在未通过 `pnpm check` 的情况下合并。
