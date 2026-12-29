# 代码编写规范

本文定义 lx-blog 的 TypeScript、Astro 组件、React 组件、样式与验证规则。

## TypeScript 与 Astro

- 全部 TypeScript / Astro 文件通过 `pnpm check`（`astro check`），不允许类型错误进入仓库。
- 启用严格模式；禁止省略必要的类型注解来表达公共契约。
- 公共导出用 JSDoc 说明职责与约束；内部逻辑使用简体中文单行注释，保持简洁。
- 命名：组件文件 `PascalCase.astro` / `PascalCase.tsx`；工具模块 `camelCase.ts`；样式与令牌 `kebab-case.css`；文章 slug 使用小写 `kebab-case`。
- 不在 `.astro` 文件的 frontmatter 中写大段业务逻辑；复杂处理抽到 `src/lib/` 并保持纯函数。
- 不使用 `any`；外部数据先经 Zod 校验或显式类型收窄。
- 用户可见文案由页面或组件集中维护，不在样式与逻辑中散落重复字符串。

## React 边界

- React 只用于交互岛：评论、后续搜索或小型交互组件。文章正文与列表必须由 Astro 在构建期输出静态 HTML。
- 使用 `@astrojs/react` 集成；客户端组件按需添加 `client:only="react"` 或更轻的 `client:visible` 等指令。
- 依赖浏览器 API（`window`、`document`）的组件必须使用 `client:only="react"`，避免构建期 SSR 读取浏览器环境。
- React 组件只接收最小 props，不直接发起内容集合查询；Giscus 配置由 `src/config/site.ts` 或调用方注入。
- 评论区依赖 `@giscus/react`，不自行实现 GitHub OAuth 或后台服务。

## 样式与资源

- 颜色、字体、间距、圆角、边框宽度只使用 `src/styles/tokens.css` 中的 CSS 变量；组件样式禁止写死色值。
- 遵循 `docs/standards/design-system.md` 的 LX Crystal Matrix 主题：严禁使用 `backdrop-filter: blur` 与外部 UI 皮肤，使用纯透明 RGBA 晶体材质、粉青渐变与 3D 挤出硬投影表达空间纵深。
- 保持原生 CSS 书写；除非有明确设计评审，不引入 Tailwind 等额外样式构建链。
- 静态资源放在 `src/assets/` 或 `public/`；图片优先使用本地资源并填写 `alt`，禁止热链第三方图片。

## 内容与数据

- 多语言界面文案集中在 `src/config/i18n.ts`；默认语言为英语（`/`），中文使用 `/zh/` 前缀。
- 文章 frontmatter 必须满足 `src/content.config.ts` 的 Zod schema；新增字段时同步更新 schema 与模板。
- 页面只通过 `src/lib/posts.ts` 查询文章；列表页、标签页、RSS、相邻文章导航必须共用同一过滤口径，防止草稿从入口泄露。
- 草稿过滤使用 `import.meta.env.PROD` 判断：开发环境可见，生产构建隐藏；不得只在一个页面过滤。
- 文章 slug 与路径稳定；修改 slug 前必须评估 Giscus `pathname` 映射下的评论失联风险。

## 测试与验证

- 修改后按影响范围执行：

  ```bash
  pnpm check
  pnpm lint
  pnpm build
  ```

- 修改内容后至少运行 `pnpm check` 与 `pnpm build`；只改样式时至少确认构建通过。
- Giscus 的登录、发评论与 intersection 行为无法在本地完全验证：`localhost` 不能完成 GitHub OAuth，正式验证需在部署后的 HTTPS 域名进行。
- 交互与外观改动由用户在 `pnpm dev` 或部署预览中自行确认，Agent 无法替代肉眼检查。
