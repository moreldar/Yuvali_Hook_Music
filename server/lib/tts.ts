import { MsEdgeTTS, OUTPUT_FORMAT, ProsodyOptions } from "msedge-tts";
import type { Readable } from "stream";
import type { Gender, Language, SpeechMode, SpeechRate, SpeechStyle } from "./types.js";

const VOICES: Record<Language, Record<Gender, string>> = {
  he: { female: "he-IL-HilaNeural", male: "he-IL-AvriNeural" },
  en: { female: "en-US-JennyNeural", male: "en-US-GuyNeural" },
};

const RATE_PERCENT: Record<SpeechRate, number> = {
  slow: -30,
  medium: -15,
  normal: 0,
  fast: 20,
};

const STYLE_ADJUST: Record<SpeechStyle, { pitchSt: number; ratePct: number; volumePct: number }> = {
  narration: { pitchSt: 0, ratePct: 0, volumePct: 0 },
  dramatic: { pitchSt: -1, ratePct: -5, volumePct: 15 },
  calm: { pitchSt: -2, ratePct: -15, volumePct: -10 },
};

const MODE_PITCH_ST: Record<SpeechMode, number> = {
  sing: 3,
  speak: 0,
};

function formatSigned(value: number, unit: string): string {
  const rounded = Math.round(value);
  return `${rounded >= 0 ? "+" : ""}${rounded}${unit}`;
}

export function resolveVoice(language: Language, gender: Gender): string {
  return VOICES[language][gender];
}

export function buildProsody(
  rate: SpeechRate,
  style: SpeechStyle,
  mode: SpeechMode
): ProsodyOptions {
  const styleAdjust = STYLE_ADJUST[style];
  const pitchSt = MODE_PITCH_ST[mode] + styleAdjust.pitchSt;
  const ratePct = RATE_PERCENT[rate] + styleAdjust.ratePct;
  return {
    pitch: formatSigned(pitchSt, "st"),
    rate: formatSigned(ratePct, "%"),
    volume: formatSigned(styleAdjust.volumePct, "%"),
  };
}

export async function synthesizeSpeech(
  text: string,
  voiceName: string,
  prosody: ProsodyOptions
): Promise<Readable> {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text, prosody);
  audioStream.on("close", () => tts.close());
  audioStream.on("error", () => tts.close());
  return audioStream;
}
