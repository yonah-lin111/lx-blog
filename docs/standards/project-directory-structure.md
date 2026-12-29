# 项目目录结构

本文定义 lx-blog 的目录划分、职责边界与依赖方向。项目为 Astro 静态博客，React 只承载交互岛（当前为评论区），部署到 GitHub Pages。

## 总体目录

```text
lx-blog/
  astro.config.mjs              Astro 配置：site、MDX、React 集成
  tsconfig.json                 严格 TypeScript 配置
  package.json                  依赖与 scripts
  pnpm-lock.yaml                版本锁定，提交入库
  .gitignore                    构建产物与本地环境忽略
  AGENTS.md                     Agent 执行规则
  README.md                     项目说明
  docs/
    standards/                  项目规范（本文件所在）
    feature/                    功能设计与任务文档，按需创建
  .github/
    workflows/
      deploy.yml                GitHub Pages 构建与发布工作流
  public/
    favicon.svg                 站点图标（内部资产，不使用外链）
    robots.txt                  搜索引擎抓取声明
  src/
    content.config.ts           content collections 与 Zod schema
    config/
      site.ts                   站点元数据与 Giscus 配置读取
      i18n.ts                   语言集合、界面文案与本地化路径
    content/
      blog/                     文章 Markdown/MDX（唯一内容源）
        _template.md            新建文章骨架
    assets/
      images/                   文章图片与本地素材
    lib/
      posts.ts                  文章查询、排序与草稿过滤
    components/
      lx/
        LxMark.astro             LX 像素字标渲染组件
      comments/
        Comments.tsx             React + @giscus/react 评论区
    layouts/
      BaseLayout.astro          站点公共壳与 SEO 基础元信息
      PostLayout.astro          文章页布局，挂载 Comments
    pages/
      index.astro               首页（英语，默认语言）
      zh/
        index.astro             中文首页（/zh/）
      posts/[...slug].astro     文章详情页
      tags/[tag].astro          标签归档页
      rss.xml.ts                RSS 输出
    styles/
      tokens.css                设计令牌（颜色、字体、间距）
      global.css                基础排版、网格与组件样式
```

以上为目标结构。未实现的能力不提前创建目录或空文件。

## 模块职责

1. `content.config.ts`：唯一定义文章几何与 frontmatter schema 的位置；字段包含 `title`、`description`、`pubDate`、`updatedDate`、`tags`、`draft`。
2. `src/lib/posts.ts`：唯一读取文章集合的位置；封装排序、草稿过滤与按标签查询，页面不得直接调用 `getCollection('blog')`。
3. `src/layouts/`：只放页面外壳、SEO 元信息与评论挂载点；不包含文章解析逻辑。
4. `src/components/`：可复用 UI 与交互岛；`lx/` 放品牌像素组件，`comments/` 放 Giscus 评论区，禁止混放页面级逻辑。
5. `src/pages/`：只做路由、请求数据与组装布局，不直接写大量样式。
6. `src/styles/`：设计令牌与全局样式；令牌集中在 `tokens.css`，组件样式只引用变量。
7. `src/assets/`：需要 Astro 优化或哈希的本地资源；`public/` 只放原样复制的文件（如 `favicon.svg`、`robots.txt`）。
8. `.github/workflows/deploy.yml`：唯一部署入口；推送 `main` 时构建并发布 Pages，不承担业务构建。

## 依赖方向

```text
pages -> layouts, lib, components, styles
layouts -> components, styles
components -> styles
lib -> content collections（只读）
content.config -> 仅 astro:content / zod
styles -> 仅 CSS 变量与基础样式
```

- `pages/` 不得直接读取文件系统或调用 Giscus API。
- `lib/posts.ts` 不得依赖组件、布局或样式。
- `components/comments/` 不得导入 `lib/posts.ts` 或页面代码，只接收 props。
- `layouts/` 不得包含页面路由与数据获取逻辑。
- 禁止跨层深层导入实现文件；模块对外保持清晰导出面。
- 禁止因“可能复用”创建空目录、空文件或抽象层。
