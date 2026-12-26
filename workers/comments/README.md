# 站内评论

Netlify 仅在生产构建启用 `PUBLIC_CAFE_COMMENTS=1`。关闭开关并重新构建可回退到 Giscus。站内新增评论保存在 D1，不会同步回 GitHub。

## 本地预览

预览把 Astro 静态产物和 Worker 放在同一回环地址，独立的 D1 只保存到本机。使用仓库的 Bun、Node 24+、Wrangler 4 和已登录的 GitHub CLI。

在仓库根目录执行。首次导入需要对公开 Discussions 的只读访问，文件路径需在仓库外且不能已存在。可省略导出与导入两行，以空库启动。

```sh
bun workers/comments/threads.mjs
PUBLIC_CAFE_COMMENTS=1 bun run build
cd workers/comments
wrangler d1 migrations apply DB --config wrangler.local.jsonc --local
archive_dir=$(mktemp -d)
node import/giscus.mjs "$archive_dir/comments.sql"
wrangler d1 execute DB --config wrangler.local.jsonc --local --file "$archive_dir/comments.sql"
wrangler dev --config wrangler.local.jsonc --local
```

打开 [REWIND 2026](http://127.0.0.1:47863/posts/REWIND-2026#comments)。本地启动请用 127.0.0.1，端口与 SITE_ORIGIN 需要一致。Wrangler 不解析部分 Netlify 专用重定向，本站评论路径不依赖这些规则。

`threads.mjs` 按公开文章的 translationKey 或 slug 生成写入白名单，增删文章后重新运行。不同语言共用同一串评论，About 只读。原站的私密反馈和蓝心不在导入范围。原评论按公开链接识别文章，保留正文、作者、时间、回复和评论表情快照。运行导入前核对是否有原评论被撤回。重复导入只补缺少的 ID，不会自动同步编辑、删除或后续反应，也不会改变本地审核状态。

## 登录与防刷

如需在本机测试真实 Turnstile，请创建仅允许 `127.0.0.1` 的独立组件，在本目录的 `.dev.vars` 设置 `TURNSTILE_SITE_KEY`、`TURNSTILE_SECRET` 和 `LOCAL_PREVIEW=0`，重启 Wrangler。核对评论接口返回非空的 `turnstileKey`，并确认缺少验证令牌的访客请求被拒绝。不要将密钥写入前端或提交到 Git。

- 默认允许访客直接提交。可选的 GitHub OAuth App 回调地址为 `http://127.0.0.1:47863/api/comments/auth/callback`。在本目录忽略的 `.dev.vars` 中配 `GITHUB_CLIENT_ID` 和 `GITHUB_CLIENT_SECRET` 后重启。授权仅取公开账号名和数字 ID，站内使用独立的 HttpOnly 会话，不沿用 Giscus 令牌。不要将凭据放到 PUBLIC_ 变量。
- 每分钟同一来源最多 5 条，同一来源和文章 10 分钟内去重，含链接的内容待审。只在 `LOCAL_PREVIEW=1` 且源为回环地址时省略外部人机验证。正式环境始终进行服务端验证。
- 待审内容可在本地 D1 查看。审核时确认目标 ID 后，只修改对应记录的 status 为 published 或 hidden。隐藏上级评论也会隐藏其下属回复。

```sh
wrangler d1 execute DB --config wrangler.local.jsonc --local --command "SELECT id,thread,name,body FROM comments WHERE status='pending'"
node --test test/*.test.mjs import/*.test.mjs
```

测试用内存 SQLite 和模拟外部响应，不发送真实登录或评论。

## 生产发布

在 `workers/comments` 下执行。域名为 `https://tito.cafe`，GitHub OAuth 回调为 `https://tito.cafe/api/comments/auth/callback`。Turnstile 绑定 `tito.cafe`。生产 Worker 的四个密钥使用与上文相同的变量名，取值与本机独立。首次部署时通过 `--secrets-file` 传入仓库外的受限文件，后续部署保留 Cloudflare 中的密钥。

```sh
wrangler d1 migrations apply DB --config wrangler.production.jsonc --remote
wrangler deploy --config wrangler.production.jsonc
```

增删文章或修改评论主题后也要部署 Worker。构建时自动生成白名单。切换前端前，检查 `/api/comments?thread=rewind-2026` 能返回旧评论、GitHub 登录开关和 Turnstile 站点密钥，未验证的提交应返回 403。首次迁移时用上面的导出命令核对公开评论，再将导入命令的配置换为 `wrangler.production.jsonc`，将 `--local` 换为 `--remote`。审核正式评论也使用这两个生产参数。
