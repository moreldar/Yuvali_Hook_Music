import { Router } from "express";
import type { Gender, Language, SpeechMode, SpeechRate, SpeechStyle, TtsRequestBody } from "../lib/types.js";
import { buildProsody, resolveVoice, synthesizeSpeech } from "../lib/tts.js";

const LANGUAGES: Language[] = ["he", "en"];
const GENDERS: Gender[] = ["female", "male"];
const STYLES: SpeechStyle[] = ["narration", "dramatic", "calm"];
const MODES: SpeechMode[] = ["sing", "speak"];
const RATES: SpeechRate[] = ["slow", "medium", "normal", "fast"];
const MAX_TEXT_LENGTH = 4000;

export const ttsRouter = Router();

ttsRouter.post("/tts/speak", async (req, res) => {
  const body = req.body as Partial<TtsRequestBody>;
  const text = typeof body.text === "string" ? body.text.trim() : "";

  if (!text) return res.status(400).json({ error: "text is required" });
  if (text.length > MAX_TEXT_LENGTH) {
    return res.status(400).json({ error: `text must be at most ${MAX_TEXT_LENGTH} characters` });
  }
  if (!body.language || !LANGUAGES.includes(body.language)) {
    return res.status(400).json({ error: "invalid language" });
  }
  if (!body.gender || !GENDERS.includes(body.gender)) {
    return res.status(400).json({ error: "invalid gender" });
  }
  if (!body.style || !STYLES.includes(body.style)) {
    return res.status(400).json({ error: "invalid style" });
  }
  if (!body.mode || !MODES.includes(body.mode)) {
    return res.status(400).json({ error: "invalid mode" });
  }
  if (!body.rate || !RATES.includes(body.rate)) {
    return res.status(400).json({ error: "invalid rate" });
  }

  try {
    const voice = resolveVoice(body.language, body.gender);
    const prosody = buildProsody(body.rate, body.style, body.mode);
    const audioStream = await synthesizeSpeech(text, voice, prosody);

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "no-store");
    audioStream.on("error", (err) => {
      console.error("TTS stream error:", err);
      if (!res.headersSent) res.status(502).end();
      else res.end();
    });
    audioStream.pipe(res);
  } catch (err) {
    console.error("TTS synthesis failed:", err);
    res.status(502).json({ error: "speech synthesis failed" });
  }
});
