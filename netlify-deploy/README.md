# 金蝉脱壳 Netlify 部署项目

这个目录是 Netlify 部署根目录。

## 结构

```text
netlify-deploy/
  index.html
  netlify.toml
  package.json
  database/
    schema.sql
  netlify/
    functions/
      leaderboard.mjs
```

## 排行榜方案

- 全服排行榜：`Netlify Function + Netlify Database/Postgres`
- 个人战绩：继续使用浏览器 `localStorage`

## 下一步

1. 将 `netlify-deploy/` 作为独立项目提交到 GitHub。
2. 在 Netlify 创建站点并连接这个仓库。
3. 在 Netlify 后台启用 Database。
4. 用 `database/schema.sql` 初始化表结构，或者让 `leaderboard.mjs` 首次请求时自动创建表。
5. 修改 `index.html` 中的排行榜函数，让全服排行榜调用 `/api/leaderboard`。

当前已经准备好后端 API 文件，但 `index.html` 仍是本地排行榜逻辑。下一步需要把全服排行榜接到 API。
