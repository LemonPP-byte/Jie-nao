import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPTS } from "./_skills.js";

const MODEL = process.env.MODEL || "claude-opus-4-8";
const MAX_TOKENS = 1024;
const MAX_INPUT_CHARS = 2000;
const RATE_LIMIT_PER_MIN = 6;

const BASE_URL = process.env.ANTHROPIC_BASE_URL || "https://api.apixhm.com";
const client = new Anthropic({ baseURL: BASE_URL });

// 极简限流（serverless 下为尽力而为，实例复用时生效）
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > RATE_LIMIT_PER_MIN;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "只支持 POST。" });

  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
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
}
