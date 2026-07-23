# 思维顾问 · Skill 网页版

把三个人物 skill（乔布斯 / 马斯克 / Paul Graham）做成网页，访客选人物提问，
后端拼上对应 SKILL.md 作为系统提示词，调 Claude API 返回。无数据库、不存对话。

## 架构
访客浏览器 → 本机 Node 后端（藏 API Key + 拼 skill）→ Claude API → 流式返回

## 运行（3 步）

### 1. 设置你的 Claude API Key（后端用，绝不进前端）
    export ANTHROPIC_API_KEY=sk-ant-你的key

### 2. 启动本地服务
    cd ~/myproject/skill-web
    npm start
打开 http://localhost:3000 自测。

### 3. 变成公网网址（Cloudflare Tunnel）
先装 cloudflared（Mac）：
    brew install cloudflared
临时公网网址（一条命令，无需账号）：
    cloudflared tunnel --url http://localhost:3000
终端会打印一个 https://xxxx.trycloudflare.com 网址，发给别人即可访问。
（电脑关机 / 终端关闭 = 网站下线。这是临时隧道，网址每次会变。）

## 成本与安全
- 每次访客对话都是你在付 Claude API 费。
- 已内置：每 IP 每分钟 6 次限流、单次输出上限 1024 token、输入上限 2000 字。
- 想再省：把 server.js 里的 MODEL 改成更便宜的模型、调低 MAX_TOKENS。

## 想长期在线？
把 server.js 部署到任意云（Railway / Render / Fly.io 等），
在平台环境变量里填 ANTHROPIC_API_KEY，就不依赖你本地开机了。
