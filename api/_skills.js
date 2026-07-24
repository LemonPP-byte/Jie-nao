import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SKILLS_DIR = join(__dirname, "..", "skills");

export const PERSONAS = {
  jobs:   { label: "史蒂夫·乔布斯", file: "jobs.md" },
  musk:   { label: "埃隆·马斯克", file: "musk.md" },
  pg:     { label: "Paul Graham", file: "pg.md" },
  chesky: { label: "Brian Chesky", file: "chesky.md" },
};

function loadSkill(file) {
  const p = join(SKILLS_DIR, file);
  if (!existsSync(p)) throw new Error(`找不到 ${p}`);
  const raw = readFileSync(p, "utf8");
  return raw.replace(/^---\n[\s\S]*?\n---\n/, "").trim();
}

export const SYSTEM_PROMPTS = Object.fromEntries(
  Object.entries(PERSONAS).map(([k, v]) => [k, loadSkill(v.file)])
);
