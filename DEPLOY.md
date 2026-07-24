# 部署到 Zeabur（国内外都能稳定访问）

现在的代码是标准 Node 服务，Zeabur 直接跑 `npm start` 即可，无需改动。

## A. 代码已在 GitHub
仓库：https://github.com/LemonPP-byte/Jie-nao （main 分支）
以后本地 `git push`，Zeabur 会自动重新部署。

## B. 在 Zeabur 上线
1. 打开 https://zeabur.com ，用 GitHub 登录（免费，无需绑卡）。
2. Create Project → 选一个区域（想国内快就选香港/新加坡等就近节点）。
3. Add Service → Git → 选中仓库 Jie-nao。
   Zeabur 会自动识别为 Node 项目，用 npm install + npm start 启动。
4. 进入该服务 → Variables（环境变量），添加：
   - ANTHROPIC_API_KEY = 你的 key
   - ANTHROPIC_BASE_URL = https://api.apixhm.com
5. Networking → Generate Domain，生成一个 xxx.zeabur.app 域名（可自定义前缀）。
   这个域名就是成品，发给别人用。

## 注意
- key 只填在 Zeabur 的环境变量里，代码无硬编码。
- 想要国内最稳，后续可在 Networking 绑自己的域名（需备案）。
- 之前的 Vercel 部署可以留着不管，或删掉。
