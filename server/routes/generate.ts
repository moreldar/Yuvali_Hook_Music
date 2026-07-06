import { Router } from "express";
import type { GenerateRequestBody, Language, SongStyle } from "../lib/types.js";
import { generateSongWithAi, hasAiGenerator } from "../lib/groq.js";
import { generateSongFromTemplate } from "../lib/fallbackGenerator.js";
import { STYLES_BY_LANGUAGE } from "../lib/styleLabels.js";

const LANGUAGES: Language[] = ["he", "en"];
const MAX_SENTENCE_LENGTH = 300;

export const generateRouter = Router();

generateRouter.get("/status", (_req, res) => {
  res.json({ aiEnabled: hasAiGenerator() });
});

generateRouter.post("/generate", async (req, res) => {
  const body = req.body as Partial<GenerateRequestBody>;
  const sentence = typeof body.sentence === "string" ? body.sentence.trim() : "";
  const language = body.language;
  const style = body.style;

  if (!sentence) {
    return res.status(400).json({ error: "sentence is required" });
  }
  if (sentence.length > MAX_SENTENCE_LENGTH) {
    return res.status(400).json({ error: `sentence must be at most ${MAX_SENTENCE_LENGTH} characters` });
  }
  if (!language || !LANGUAGES.includes(language)) {
    return res.status(400).json({ error: "language must be 'he' or 'en'" });
  }
  if (!style || !STYLES_BY_LANGUAGE[language].includes(style as SongStyle)) {
    return res.status(400).json({ error: "invalid style for this language" });
  }

  const validated: GenerateRequestBody = { sentence, language, style: style as SongStyle };

  if (hasAiGenerator()) {
    try {
      const song = await generateSongWithAi(validated);
      return res.json(song);
    } catch (err) {
      console.error("AI song generation failed, falling back to template:", err);
    }
  }

  return res.json(generateSongFromTemplate(validated));
});
