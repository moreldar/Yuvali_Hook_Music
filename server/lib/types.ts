export type Language = "he" | "en";

export type SongStyle =
  | "rap"
  | "hiphop"
  | "pop"
  | "rock"
  | "rnb"
  | "mizrahi"
  | "reggae"
  | "jazz";

export interface SongSection {
  label: string;
  lines: string[];
}

export interface Song {
  title: string;
  sections: SongSection[];
  source: "ai" | "template";
}

export interface GenerateRequestBody {
  sentence: string;
  language: Language;
  style: SongStyle;
}

export const STYLE_BPM: Record<SongStyle, number> = {
  rap: 92,
  hiphop: 88,
  pop: 118,
  rock: 128,
  rnb: 78,
  mizrahi: 100,
  reggae: 74,
  jazz: 96,
};

export type Gender = "female" | "male";
export type SpeechStyle = "narration" | "dramatic" | "calm";
export type SpeechMode = "sing" | "speak";
export type SpeechRate = "slow" | "medium" | "normal" | "fast";

export interface TtsRequestBody {
  text: string;
  language: Language;
  gender: Gender;
  style: SpeechStyle;
  mode: SpeechMode;
  rate: SpeechRate;
}
