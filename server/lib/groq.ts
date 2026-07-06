import Groq from "groq-sdk";
import type { GenerateRequestBody, Song } from "./types.js";
import { STYLE_LABELS } from "./styleLabels.js";

const MODEL = "llama-3.3-70b-versatile";

let client: Groq | null = null;

function getClient(): Groq | null {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;
  if (!client) client = new Groq({ apiKey });
  return client;
}

export function hasAiGenerator(): boolean {
  return Boolean(process.env.GROQ_API_KEY);
}

const SECTION_LABELS: Record<GenerateRequestBody["language"], { verse: string; chorus: string }> = {
  he: { verse: "בית", chorus: "פזמון" },
  en: { verse: "Verse", chorus: "Chorus" },
};

export async function generateSongWithAi(body: GenerateRequestBody): Promise<Song> {
  const groq = getClient();
  if (!groq) throw new Error("Groq API key not configured");

  const styleName = STYLE_LABELS[body.style][body.language];
  const languageName = body.language === "he" ? "Hebrew" : "English";
  const labels = SECTION_LABELS[body.language];

  const prompt = `You are a professional songwriter. Write a complete original song entirely in ${languageName}, in the "${styleName}" musical style, inspired by this idea from the user: "${body.sentence}".

Structure: an opening verse, a catchy repeating chorus (hook), a second verse, the chorus again, and optionally a short bridge. Make the chorus short, rhythmic, and memorable — it is the "hook" of the song. Lines should be short enough to read aloud naturally (roughly 4-10 words each).

Respond with ONLY strict JSON, no markdown fences, no commentary, matching exactly this shape:
{
  "title": "string, a short catchy song title in ${languageName}",
  "sections": [
    { "label": "${labels.verse} 1", "lines": ["line 1", "line 2", "..."] },
    { "label": "${labels.chorus}", "lines": ["line 1", "line 2", "..."] },
    { "label": "${labels.verse} 2", "lines": ["..."] },
    { "label": "${labels.chorus}", "lines": ["..."] }
  ]
}

All "label" and "lines" text must be written in ${languageName}. Every line must be non-empty.`;

  const completion = await groq.chat.completions.create({
    model: MODEL,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.9,
    max_tokens: 1200,
    response_format: { type: "json_object" },
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) throw new Error("Empty response from Groq");

  const parsed = JSON.parse(raw) as {
    title?: string;
    sections?: { label?: string; lines?: string[] }[];
  };

  const sections = (parsed.sections ?? [])
    .filter((s) => Array.isArray(s.lines) && s.lines.length > 0)
    .map((s) => ({
      label: s.label ?? "",
      lines: (s.lines ?? []).filter((line) => line && line.trim().length > 0),
    }))
    .filter((s) => s.lines.length > 0);

  if (sections.length === 0) throw new Error("Groq returned no usable song sections");

  return {
    title: parsed.title?.trim() || body.sentence,
    sections,
    source: "ai",
  };
}
