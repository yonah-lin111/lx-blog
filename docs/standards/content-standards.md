# 内容规范

本文定义博客文章的存储、frontmatter、Markdown/MDX 写法与本地 Agent 协作约束。

## 存储与命名

- 文章统一放在 `src/content/blog/`。
- 文件名即 slug，使用小写 `kebab-case`，例如 `hello-lx-blog.mdx`；slug 是永久 URL 的一部分，发布后不改。
- 一个主题一个文件；系列文章用独立文件，不把多篇内容塞进一个长文件。
- 图片放在 `src/assets/images/`，按文章 slug 建子目录，文件名语义化；使用相对路径在 MDX 中引用。
- 新建文章从 `src/content/blog/_template.md` 复制。

## Frontmatter

```yaml
title: "文章标题"
description: "一句话摘要，用于列表与 SEO 描述"
pubDate: 2026-01-01
updatedDate: 2026-01-02
tags:
  - astro
  - github-pages
draft: false
```

- `title`、`description`、`pubDate` 必填；`updatedDate`、`tags`、`draft` 选填。
- `pubDate` 使用 ISO 日期；排序以 `pubDate` 倒序。
- `draft: true` 表示未完成，开发环境可见、生产构建隐藏；公开仓库中的草稿文件仍可被直接访问，敏感信息不得写入。
- `tags` 使用小写稳定值；同一标签不重复。

## 正文写法

- 正文使用标准 Markdown；需要交互组件时使用 MDX，禁止在普通 Markdown 中嵌入原始 HTML 复杂布局。
- 标题层级从 `##` 开始，文章标题由布局渲染为 `h1`，正文不重复写 `#` 一级标题。
- 代码块标注语言；链接使用完整可访问的 HTTPS URL 或站内相对路径。
- 图片必须有 `alt`；不使用外链图片作为正文必要内容。
- 引用的截图与素材只保留 Git 可追踪的本地资源，禁止依赖外部临时链接。

## Agent 协作边界

- 本地 Agent 只能通过修改 `src/content/blog/` 与 `src/assets/images/` 来维护内容。
- Agent 修改后必须运行 `npm run check` 与 `npm run build`；frontmatter 校验失败时不得提交。
- Agent 只读访问 Giscus 评论（GitHub Discussions）；不得把评论内容直接写回文章后不审核发布，涉及引用评论必须先产出草稿供人工确认。
- 发布流程：修改文章 → 本地校验 → 提交分支或 PR → 合并 `main` → GitHub Actions 构建并部署 GitHub Pages。
- 评论配置由站点维护者维护，不随文章内容变更。
