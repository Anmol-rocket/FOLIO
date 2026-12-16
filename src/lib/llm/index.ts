import { ProfileSchema, type Profile } from "../types";

/**
 * Optional LLM-assisted parsing. Works with Anthropic, OpenAI or Gemini using
 * plain fetch (no SDKs). Enabled only when an API key is present in the
 * environment; otherwise the deterministic rule-based parser is used.
 */

export type LlmProvider = "anthropic" | "openai" | "gemini";

export interface LlmConfig {
  provider: LlmProvider;
  model: string;
  apiKey: string;
}

export function getLlmConfig(): LlmConfig | null {
  const pref = (process.env.LLM_PROVIDER ?? "auto").toLowerCase();
  if (pref === "none" || pref === "off") return null;
  const options: LlmConfig[] = [];
  if (process.env.ANTHROPIC_API_KEY)
    options.push({ provider: "anthropic", apiKey: process.env.ANTHROPIC_API_KEY, model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5" });
  if (process.env.OPENAI_API_KEY)
    options.push({ provider: "openai", apiKey: process.env.OPENAI_API_KEY, model: process.env.OPENAI_MODEL || "gpt-4o-mini" });
  if (process.env.GEMINI_API_KEY)
    options.push({ provider: "gemini", apiKey: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || "gemini-2.0-flash" });
  if (pref !== "auto") return options.find((o) => o.provider === pref) ?? null;
  return options[0] ?? null;
}

const SYSTEM_PROMPT = `You are a precise resume parser. Convert the resume text into JSON.
Rules:
- Extract ONLY information that is explicitly present. Never invent, embellish, summarise creatively or guess.
- Use "" for unknown strings and [] for unknown lists. Never use null.
- Keep the candidate's own wording for bullet points (fix only broken line-wraps and hyphenation).
- "about" is the resume's summary/objective/profile paragraph if one exists, otherwise "".
- "headline" is the professional title written under the name if present, otherwise "".
- Dates: keep as written, e.g. "Jan 2024", "2022", "Present".
- Put internships in "experience" with type "internship".
- "skills" groups: use the resume's own categories when present; otherwise one group with category "".
- Sections that don't fit (e.g. Positions of Responsibility, Languages, Publications, Interests) go to "extras".
- links.kind is one of: linkedin, github, portfolio, twitter, leetcode, codeforces, kaggle, medium, behance, dribbble, stackoverflow, other.
Return ONLY a JSON object with this exact shape:
{"name":"","headline":"","about":"","contact":{"email":"","phone":"","location":""},
"links":[{"kind":"","label":"","url":""}],
"education":[{"institution":"","degree":"","location":"","startDate":"","endDate":"","grade":"","details":[]}],
"experience":[{"role":"","company":"","location":"","startDate":"","endDate":"","type":"work","bullets":[]}],
"projects":[{"name":"","description":"","bullets":[],"tech":[],"link":"","date":""}],
"skills":[{"category":"","items":[]}],
"certifications":[{"title":"","issuer":"","date":"","link":""}],
"achievements":[],
"extras":[{"title":"","items":[]}]}`;

function stripNulls(v: unknown): unknown {
  if (v === null) return undefined;
  if (Array.isArray(v)) return v.map(stripNulls).filter((x) => x !== undefined);
  if (typeof v === "object" && v) {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, stripNulls(x)]).filter(([, x]) => x !== undefined));
  }
  return v;
}

function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("LLM returned no JSON");
  return JSON.parse(text.slice(start, end + 1));
}

async function call(config: LlmConfig, userText: string, signal: AbortSignal): Promise<string> {
  if (config.provider === "anthropic") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal,
      headers: { "content-type": "application/json", "x-api-key": config.apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: config.model, max_tokens: 8000, system: SYSTEM_PROMPT, messages: [{ role: "user", content: userText }] }),
    });
    if (!res.ok) throw new Error(`Anthropic ${res.status}`);
    const data = (await res.json()) as { content?: Array<{ type: string; text?: string }> };
    return data.content?.find((c) => c.type === "text")?.text ?? "";
  }
  if (config.provider === "openai") {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal,
      headers: { "content-type": "application/json", authorization: `Bearer ${config.apiKey}` },
      body: JSON.stringify({
        model: config.model,
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userText },
        ],
      }),
    });
    if (!res.ok) throw new Error(`OpenAI ${res.status}`);
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    return data.choices?.[0]?.message?.content ?? "";
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.model)}:generateContent`;
  const res = await fetch(url, {
    method: "POST",
    signal,
    headers: { "content-type": "application/json", "x-goog-api-key": config.apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: userText }] }],
      generationConfig: { temperature: 0, responseMimeType: "application/json" },
    }),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}`);
  const data = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
  return data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
}

export async function llmParse(config: LlmConfig, resumeText: string, links: string[], timeoutMs = 45000): Promise<Profile> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const userText = `RESUME TEXT:\n"""\n${resumeText.slice(0, 24000)}\n"""\n\nHYPERLINKS EMBEDDED IN THE PDF:\n${links.join("\n") || "(none)"}`;
    const raw = await call(config, userText, controller.signal);
    return ProfileSchema.parse(stripNulls(extractJson(raw)));
  } finally {
    clearTimeout(timer);
  }
}
