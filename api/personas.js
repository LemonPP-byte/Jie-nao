import { PERSONAS } from "./_skills.js";

export default function handler(req, res) {
  res.status(200).json(
    Object.entries(PERSONAS).map(([id, p]) => ({ id, label: p.label }))
  );
}
