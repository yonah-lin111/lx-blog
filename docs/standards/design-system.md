# 设计系统：LX 像素主题

本文定义 lx-blog 的视觉语言。主题取自 lx-tui 的 LX 像素字标与品牌配色，转译为博客的静态页面令牌；所有颜色、字体与节奏必须从本文件与 `src/styles/tokens.css` 取用。

## 主题定位

- 风格：终端像素风、低装饰、高对比；保留 lx 的粉 → 蓝品牌轴。
- 布局：内容优先、充足留白、清晰的代码块与阅读排版；不堆叠装饰性动效。
- 背景默认浅色纸面、深色墨字；支持 `prefers-color-scheme: dark` 的暗色令牌，不做用户切换按钮。
- 不使用渐变背景、玻璃拟态、外链字体、外链图片与第三方图标库。

## 品牌像素字标

字标沿用 lx-tui 的 20×14 像素 `LX` 造型，字符即调色板槽位：`.` 透明，`k` 描边，`p` 主体粉，`n` 深粉，`b` 天空蓝，`c` 亮青，`w` 高光白。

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

- 字号：首页顶部使用像素字标；favicon 与社交预览使用同一造型的简化版本。
- 展示尺寸：按整数倍放大，保持像素边缘锐利（`image-rendering: pixelated`），不拉伸变形。
- 黑白/单色打印环境下可只用描边色 `k` 与背景，不依赖渐变识别。

## 颜色令牌

以下为默认主题（浅色）令牌；暗色在 `tokens.css` 的 `@media (prefers-color-scheme: dark)` 中覆写。

| 令牌 | 浅色值 | 用途 |
|---|---|---|
| `--lx-ink` | `#1a1a2e` | 主文字、描边 `k` |
| `--lx-muted` | `#8a8699` | 次要文字、元信息 |
| `--lx-paper` | `#faf8f5` | 页面背景 |
| `--lx-surface` | `#ffffff` | 卡片、代码块底 |
| `--lx-border` | `#d9d4cc` | 边框、分隔线 |
| `--lx-pink` | `#e8a6c4` | 品牌主粉 `p`（浅色态用深色文字对比版） |
| `--lx-pink-deep` | `#b85a8a` | 深粉 `n`，链接悬停、强调 |
| `--lx-sky` | `#8fc7e8` | 品牌天空蓝 `b` |
| `--lx-cyan` | `#7cc4fa` | 亮青 `c`，高光、标记 |
| `--lx-white` | `#ffffff` | 高光 `w` |

- 品牌粉蓝来自 lx-tui 的 256 色槽位：粉 `Indexed 218`、深粉 `Indexed 168`、天空蓝 `Indexed 117`、亮青 `Indexed 195`；在网页中使用表中对应的 RGB 令牌，不直接写 `Indexed`。
- 链接与强调优先使用 `--lx-pink-deep`，保证浅色背景上的可读对比度；`--lx-pink` 与 `--lx-sky` 用于装饰、标签与选中态背景。
- 暗色主题下文字使用近白，品牌粉蓝保持色相、降低亮度对比，不改变视觉识别。

## 字体与排版

- 正文字体：系统无衬线栈，优先使用各平台原生字体，不依赖外链字体或额外字体包：

  `--font-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif`

  - Windows 优先 `Segoe UI`，中文回退 `Microsoft YaHei`。
  - macOS 优先系统 `-apple-system` / `PingFang SC`。
  - Linux 回退 `Roboto` / `Arial` / `Noto Sans SC`。
- 等宽字体：仅用于 `code`、`pre`、`kbd`、`samp` 与元信息标签（`.eyebrow`、`.panel-label`、`.panel-date`、`.tag-list li`、`.site-footer`），保留终端像素风辨识度：

  `--font-mono: ui-monospace, 'SFMono-Regular', 'SF Mono', 'Cascadia Mono', 'Cascadia Code', Consolas, 'Liberation Mono', 'Courier New', monospace`

- 字体令牌只定义在 `src/styles/tokens.css` 的 `--font-sans` / `--font-mono`，组件禁止另写 `font-family` 栈。
- 字号：正文 `16px`，行高 `1.75`；标题按 `h1` 2rem、`h2` 1.5rem、`h3` 1.25rem 递减；元信息 `0.875rem`。
- 行宽：正文最大 `72ch`；代码块与图片不超过内容列宽。
- 中英文混排遵循浏览器默认字距，不使用全角空格填充对齐。
- 字体必须选择系统实际存在或内置回退的字体，不允许使用未打包的 `@font-face` 远程字体。

## 布局与组件

- 页面容器最大宽度 `72ch`，左右安全边距 `24px`。
- 文章卡片/列表使用 `1px solid var(--lx-border)` 与直角或 2px 小圆角，不使用大圆角与投影。
- 代码块使用 `--lx-surface` 底色、`1px` 边框、等宽字体，保留语言标签与复制按钮（若实现）。
- 标签使用小号等宽胶囊，背景 `--lx-pink` 或 `--lx-sky` 的低透明度版本，文字用 `--lx-ink`。
- 评论区块位于文章末尾，顶部用 `1px dashed var(--lx-border)` 与正文分隔，不包裹重边框卡片。

## 交互与动效

- 悬停只做颜色或下划线变化，不做位移、缩放与弹跳。
- 焦点样式使用 `2px solid var(--lx-pink-deep)`，不用浏览器默认虚线。
- `prefers-reduced-motion: reduce` 下关闭非必要过渡。

## 禁止事项

- 禁止在组件中写死十六进制色值、字号或外链字体。
- 禁止引入与 LX 像素主题冲突的通用 UI 框架默认皮肤。
- 禁止用外部 CDN 图标或字体替代本地资源。
