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

export type Gender = "female" | "male";
export type SpeechStyle = "narration" | "dramatic" | "calm";
export type SpeechMode = "sing" | "speak";
export type SpeechRate = "slow" | "medium" | "normal" | "fast";

export interface VoiceSettings {
  gender: Gender;
  style: SpeechStyle;
  mode: SpeechMode;
  rate: SpeechRate;
  beatEnabled: boolean;
}

export interface HistoryEntry {
  id: string;
  createdAt: number;
  sentence: string;
  language: Language;
  style: SongStyle;
  song: Song;
}
