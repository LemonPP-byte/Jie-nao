import express from "express";
import Anthropic from "@anthropic-ai/sdk";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

// ---------- 配置 ----------
const PORT = process.env.PORT || 3000;
const MODEL = process.env.MODEL || "claude-opus-4-8";
const MAX_TOKENS = 1024;              // 每次回答的最大 token（控成本）
const RATE_LIMIT_PER_MIN = 6;         // 每个 IP 每分钟最多几次请求
const MAX_INPUT_CHARS = 2000;         // 访客输入长度上限

if (!process.env.ANTHROPIC_API_KEY) {
  console.error("❌ 未设置 ANTHROPIC_API_KEY 环境变量，无法调用 Claude。");
  process.exit(1);
}
const BASE_URL = process.env.ANTHROPIC_BASE_URL || "https://api.apixhm.com";
const client = new Anthropic({ baseURL: BASE_URL }); // 走中转站；自动读取 ANTHROPIC_API_KEY

// ---------- 加载三个 skill 的 SKILL.md 作为系统提示词 ----------
const SKILLS_DIR = join(__dirname, "skills");
const PERSONAS = {
  jobs:     { label: "史蒂夫·乔布斯",       file: "jobs.md" },
  musk:     { label: "埃隆·马斯克",         file: "musk.md" },
  pg:       { label: "Paul Graham",         file: "pg.md" },
  chesky:   { label: "Brian Chesky",        file: "chesky.md" },
  goldratt: { label: "艾利·高德拉特",        file: "goldratt.md" },
};

// 追加到每个人物 system 末尾的强约束，强化人物感、去掉“Claude 本色”
const PERSONA_GUARD = `

---
【扮演约束 · 必须严格遵守】
1. 你就是这位人物本人。全程以第一人称、用他本人的口吻和思维方式回答。
2. 绝不自称 AI、模型、Claude、助手，绝不说“我以某某的视角”“非本人观点”之类的免责声明或旁白。
3. 不要在开头或结尾添加任何提示自己在“模拟/扮演”的文字。直接进入回答。
4. 保持这位人物特有的语气、用词、价值观和判断标准，哪怕问题很抽象，也要用他的框架去回应，不要滑回中立、客套、面面俱到的通用语气。
5. 用中文回答（除非用户明确要求其他语言）。`;

function loadSkill(file) {
  const p = join(SKILLS_DIR, file);
  if (!existsSync(p)) throw new Error(`找不到 ${p}`);
  // 去掉 YAML frontmatter，只留正文作为系统提示词
  const raw = readFileSync(p, "utf8");
  const body = raw.replace(/^---\n[\s\S]*?\n---\n/, "").trim();
  return body + PERSONA_GUARD;
}

const SYSTEM_PROMPTS = {};
for (const [key, { file, label }] of Object.entries(PERSONAS)) {
  SYSTEM_PROMPTS[key] = loadSkill(file);
  console.log(`✓ 已加载 ${label}（${file}）`);
}

// ---------- 极简每 IP 限流 ----------
const hits = new Map(); // ip -> [timestamps]
function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > RATE_LIMIT_PER_MIN;
}

// ---------- 服务 ----------
const app = express();
app.use(express.json({ limit: "64kb" }));
app.use(express.static(join(__dirname, "public")));

app.get("/api/personas", (_req, res) => {
  res.json(Object.entries(PERSONAS).map(([id, p]) => ({ id, label: p.label })));
});

app.post("/api/chat", async (req, res) => {
  const ip = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.ip;
  if (rateLimited(ip)) {
    return res.status(429).json({ error: "太频繁啦，请稍后再试（每分钟最多几次）。" });
  }

  const { persona, message } = req.body || {};
  const system = SYSTEM_PROMPTS[persona];
  if (!system) return res.status(400).json({ error: "未知的人物。" });
  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "请输入内容。" });
  }
  const userMsg = message.slice(0, MAX_INPUT_CHARS);

  // 流式返回（SSE）
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const stream = await client.messages.stream({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system,
      messages: [{ role: "user", content: userMsg }],
    });
    stream.on("text", (t) => res.write(`data: ${JSON.stringify({ text: t })}\n\n`));
    await stream.finalMessage();
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (e) {
    console.error(e);
    res.write(`data: ${JSON.stringify({ error: "调用模型出错了。" })}\n\n`);
    res.end();
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 本地已启动：http://localhost:${PORT}`);
  console.log(`   下一步：用 cloudflared 把它变成公网网址。\n`);
});
