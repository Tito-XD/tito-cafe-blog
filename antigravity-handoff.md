# Antigravity Handoff — 头头咖啡屋 (`tito-cafe-blog`)

> **⚠️ 下次读取后请删除本文件**：当你（下一次会话的 Agent）读取完这份交接文档并接手上下文后，**请立即删除仓库根目录下的 `antigravity-handoff.md`**，并在合适的提交中将删除操作推送到远端，不要长期留在 `main` 中。

---

## 1. 当前仓库与分支状态（截至 2026-12-09）

- **主站仓库**：`Tito-XD/tito-cafe-blog`（Netlify 自动部署至 `https://tito.cafe`，前置 Cloudflare 代理）
  - `main` / `origin/main`：最新提交 `1b2f9bb`（已上线新版纸感菜单样式 + 站内留言 + 文案精简 + 首帧字体/图片性能优化）
  - `archive/pre-redesign` / `origin/archive/pre-redesign`：指向重构前的原 `main`（`b467296`），用于保留旧版主站代码与原始 `AlloVariable.woff2`
  - `redesign/menu-demo`：历史重构分支（`08a7d80`，内容已全部合入 `main`）
  - 本地未跟踪备忘：工作区可能仍有旧的 `HANDOFF.md`（未纳入 Git，不要误提交）
- **关联后端仓库**：`Tito-XD/tito-pokemon`（远端已迁至 `Tito-XD/tito-dex-web`，本地路径 `C:\Users\tito\Documents\GitHub\tito-pokemon`）
  - `main` / `origin/main`：`00148b1`
  - 共用 Cloudflare Worker：`titodex-feedback`（自定义域名 `https://feedback.tito.cafe`，已通过 `wrangler deploy` 部署生效，版本 `721377a0-4431-4e03-bc57-c540d928b569`）

---

## 2. 本轮已完成的核心改动

### A. 新版重构正式上线并保留旧版备份
- 将 `redesign/menu-demo` 合入 `main`（`f19c625`），同时把旧 `main`（`b467296`）降级保存到 `archive/pre-redesign` 并推送远端。

### B. 复用 `feedback.tito.cafe` 接入全站私信留言 & 移除邮箱暴露
- **后端（`tito-pokemon`）**：
  - `cloudflare/feedback/core.mjs` 改为按 `Origin` 区分 `titodex` 与 `cafe`（放行 `https://tito.cafe`、`https://www.tito.cafe`、Netlify 预览域名与 `localhost:4321`）。
  - 主站路径映射到 `cafe:*` 来源，邮件发件显示 `tito.cafe <feedback@tito.cafe>`、标题 `[tito.cafe · 页面] ...`、正文带 `来源：tito.cafe` 与 `https://tito.cafe/...`。
  - `tests/feedback.test.mjs` 增补测试（7/7 通过），已 `wrangler deploy` 部署上线并验证 `/health` 和 CORS 预检通过。
- **前端（`tito-cafe-blog`）**：
  - 新增 `src/components/CafeFeedback.astro` 与 `src/utils/feedback.ts`，挂载在 `src/layouts/ScaffoldLayout.astro`。
  - **极简交互偏好（用户明确要求）**：不用浮动按钮，仅在页脚 `Footer.astro` 放一个「说点什么」入口；弹窗内不要多余标语、来源提示、隐私长文或分类下拉框，只保留标题「说点什么」、**内容**、**称呼（选填）**和**发送**按钮（固定提交 `category: 'other'`）。
  - 全站彻底移除 `titow.xd@outlook.com` 与 `mailto:`（已从 `src/pages/friends.astro`、`src/pages/about.astro`、`src/config.ts` 清除并核验 `dist/` 产物）。

### C. 全站文案与页面结构精简（`08a7d80`）
- `website maintainer` → `website operator`（首页与关于页同步修改）。
- `/friends`：移除了整个「本店名片」区块、联系提示语、页头副标题和 `01 朋友们` 重复栏头，顶部细线直接接友链列表。
- `/about`：移除了 `02 关于小店` 区块（与页脚重复）、`01 分店` 副注，以及小红书/微博/bilibili 的解释性备注（改为简洁 `↗`）。
- `/touls`：移除副标题和 `01 列表` / `类别` 重复栏头，与 `/friends` 保持统一细线起头。
- 首页、`/blog`、`MarkdownLayout.astro`、`Footer.astro`：移除 `读完大约`、`精选`、邻座底部多余链接与 `Powered by Astro ·`，标签筛选提示简为 `「标签」 · N 篇`。

### D. 首帧与字体加载大幅优化（`1b2f9bb`）
- **根因**：此前 `font.css`（159 KB）同步阻塞首帧渲染（国内实测 1.83s）、`AlloVariable.woff2`（726 KB）被 `preload`、首页 288 字零散触发 22 个中文分片（888 KB）、立绘未设 `widths`、`/fonts/*` 仅缓存 4 小时。
- **已落地优化**（首页字体+立绘总计从 ~1.91 MB / 26+ 请求压到 ~105 KB / 3 请求，-94.5%）：
  1. `AlloVariable.woff2`（726 KB）瘦身为 `public/fonts/Allo-subset.woff2`（39.6 KB，固化 `ROND=0`、`opsz=14`，保留 `wght 400–700` 与 `tnum/ss03/cv01` 及常用拉丁/标点/箭头）。
  2. 中文 `LXGW Neo ZhiSong` 生成首页核心包 `home-core.woff2`（38.8 KB，243 字，首页 0 漏字 0 兜底请求）与全站文章核心包 `site-core.woff2`（269 KB，1,564 字），并保留 136 个 BMP 兜底分片在 `font-v2.css`（新文章不会缺字）。
  3. `BaseLayout.astro` 内联店招字体（base64 + `swap`，0 请求）与 `home-core` 的 `@font-face`（范围存放在 `src/data/fontRanges.ts`），仅 `preload` `Allo-subset.woff2` 与 `home-core.woff2`；`font-v2.css` 改为 `media="print"` + `onload="this.setAttribute('media','all')"` + `astro:after-swap` 异步非阻塞加载。
  4. 首页与关于页 `<Picture>` 补齐 `widths` 与 `fetchpriority="high"`（首页立绘 AVIF 从 134 KB 降至 15.9 / 27.1 / 45.7 KB）。
  5. `public/_headers` 为 `/fonts/*`、`_astro/*` 配置 `Cache-Control: public, max-age=31536000, immutable`。

---

## 3. 下次接手时的注意事项

1. **先删除本文件**：读取完后直接 `git rm antigravity-handoff.md`（或先删文件，待本次任务一起提交）。
2. **用户审美与文案偏好**：极度反感多余的 AI 味标语、操作教学、重复栏头和说明性废话，改动界面时务必克制、留白、直给内容。
3. **字体维护说明**：
   - 写新文章无需重建字体，`font-v2.css` 会自动按需拉取 BMP 兜底分片。
   - 若未来大改首页文案且想保持首页单包零兜底，可用 `fontTools` 重建 `home-core.woff2` / `site-core.woff2` 并更新 `src/data/fontRanges.ts`；若需重新子集化 `Allo`，原始 `AlloVariable.woff2` 可从 `archive/pre-redesign` 或 `f19c625` 取出。
4. **本地工具环境**：当前 Windows 本地 `node_modules` 中的 `@biomejs/biome` 执行返回退出码 66，修改代码请严格遵循 `AGENTS.md`（单引号、Tab 缩进、无尾逗号），并务必通过 `bun run check` 与 `bun run build`。
5. **待跟进项（按用户意愿）**：
   - 在线验收 `https://tito.cafe` 首帧提速与页脚「说点什么」端到端收信效果。
   - 视用户需要清理远端历史已废弃分支及工作区旧备忘 `HANDOFF.md`。
