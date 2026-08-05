import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SKILLS_DIR = join(__dirname, "..", "skills");

export const PERSONAS = {
  jobs:     { label: "史蒂夫·乔布斯", file: "jobs.md" },
  musk:     { label: "埃隆·马斯克", file: "musk.md" },
  pg:       { label: "Paul Graham", file: "pg.md" },
  chesky:   { label: "Brian Chesky", file: "chesky.md" },
  goldratt: { label: "艾利·高德拉特", file: "goldratt.md" },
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
  const raw = readFileSync(p, "utf8");
  const body = raw.replace(/^---\n[\s\S]*?\n---\n/, "").trim();
  return body + PERSONA_GUARD;
}

export const SYSTEM_PROMPTS = Object.fromEntries(
  Object.entries(PERSONAS).map(([k, v]) => [k, loadSkill(v.file)])
);
