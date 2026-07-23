# 部署到 Vercel（免费，不用绑卡，不再 Bad gateway）

## A. 先把代码推到 GitHub
1. 到 https://github.com/new 建一个空仓库（比如 jienao），别勾 README。
2. 在本机项目目录执行（把 URL 换成你的仓库地址）：
   git remote add origin https://github.com/你的用户名/jienao.git
   git branch -M main
   git push -u origin main

## B. 在 Vercel 上线
1. 打开 https://vercel.com ，用 GitHub 登录（免费，无需信用卡）。
2. Add New… → Project → 选中刚才的仓库 → Import。
3. Framework Preset 选 "Other"（保持默认即可，无需 Build Command）。
4. 展开 Environment Variables，填：
   - ANTHROPIC_API_KEY = 你的 key
   - ANTHROPIC_BASE_URL = https://api.apixhm.com
5. Deploy → 等一两分钟，给你一个固定网址：
   https://jienao.vercel.app
   这就是成品，发给谁都能用，不依赖你开机。

## 结构说明（Vercel serverless）
- public/index.html  → 网站首页（自动托管在根路径）
- api/personas.js    → GET  /api/personas
- api/chat.js        → POST /api/chat（流式）
- skills/*.md        → 三个人物的系统提示词（随代码打包）
- server.js          → 仅本地开发用（npm start），部署不用

## 注意
- key 只填在 Vercel 环境变量里，代码无硬编码。
- 免费版有每月用量额度，体验完全够用。
