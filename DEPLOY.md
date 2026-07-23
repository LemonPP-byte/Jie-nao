# 部署到 Render（一劳永逸，不再 Bad gateway）

## A. 先把代码推到 GitHub
1. 到 https://github.com/new 建一个空仓库（比如 jienao），别勾 README。
2. 在本机项目目录执行（把 URL 换成你新建的仓库地址）：
   git remote add origin https://github.com/你的用户名/jienao.git
   git branch -M main
   git push -u origin main
   （首次 push 会让你登录 GitHub / 输入 token）

## B. 在 Render 上线
1. 打开 https://render.com ，用 GitHub 登录。
2. New +  →  Web Service  →  选中刚才的仓库。
3. Render 会自动读到 render.yaml。确认：
   - Build Command: npm install
   - Start Command: npm start
4. 在 Environment 里填环境变量：
   - ANTHROPIC_API_KEY = 你的 key
   - ANTHROPIC_BASE_URL = https://api.apixhm.com   （render.yaml 已带默认值，可不填）
5. Create Web Service → 等它 build 完，给你一个固定网址：
   https://jienao.xxxx.onrender.com
   这个网址就是最终成品，发给谁都能用，不依赖你开机。

## 注意
- 免费版闲置一段时间会休眠，首次访问要等几十秒唤醒（属正常）。
- key 只填在 Render 的环境变量里，代码里没有硬编码。
