# MEO + SEO 网页版

打开链接即用。

## 发布公开链接（最短步骤）

1. 打开 [https://vercel.com/new](https://vercel.com/new)
2. 选择「Import Git Repository」→ 选中 `meo-seo-web` 这个仓库 → Deploy
3. 部署完成后，进入项目 Settings → Environment Variables，添加：
   - `GOOGLE_PLACES_API_KEY` = 你的 Google Places API Key
   - `XAI_API_KEY` = 你的 xAI API Key（可选）
4. 重新 Deploy 一次（或等自动部署）

完成后会得到一个 `xxx.vercel.app` 链接，打开即可使用。
