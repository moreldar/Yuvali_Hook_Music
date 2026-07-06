import type { Gender, Language, Song, SongStyle, SpeechMode, SpeechRate, SpeechStyle } from "./types";

export async function fetchStatus(): Promise<{ aiEnabled: boolean }> {
  const res = await fetch("/api/status");
  if (!res.ok) throw new Error("Failed to fetch status");
  return res.json();
}

export async function generateSong(
  sentence: string,
  language: Language,
  style: SongStyle
): Promise<Song> {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sentence, language, style }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Failed to generate song");
  }
  return res.json();
}

export interface SpeakParams {
  text: string;
  language: Language;
  gender: Gender;
  style: SpeechStyle;
  mode: SpeechMode;
  rate: SpeechRate;
  signal?: AbortSignal;
}

export async function fetchSpeechAudioUrl(params: SpeakParams): Promise<string> {
  const { signal, ...body } = params;
  const res = await fetch("/api/tts/speak", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || "Failed to synthesize speech");
  }
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}
