import type { Language, SongStyle } from "./types";

export const STYLE_META: Record<SongStyle, { emoji: string; he: string; en: string; bpm: number }> = {
  rap: { emoji: "🎤", he: "ראפ", en: "Rap", bpm: 92 },
  hiphop: { emoji: "🥁", he: "היפ הופ", en: "Hip-Hop", bpm: 88 },
  pop: { emoji: "✨", he: "פופ", en: "Pop", bpm: 118 },
  rock: { emoji: "🎸", he: "רוק", en: "Rock", bpm: 128 },
  rnb: { emoji: "🌙", he: "אר אנד בי", en: "R&B", bpm: 78 },
  mizrahi: { emoji: "🪗", he: "מזרחית", en: "Mizrahi", bpm: 100 },
  reggae: { emoji: "🌴", he: "רגאיי", en: "Reggae", bpm: 74 },
  jazz: { emoji: "🎷", he: "ג'אז", en: "Jazz", bpm: 96 },
};

export const STYLES_BY_LANGUAGE: Record<Language, SongStyle[]> = {
  he: ["rap", "hiphop", "pop", "rock", "rnb", "mizrahi", "reggae", "jazz"],
  en: ["rap", "hiphop", "pop", "rock", "rnb", "reggae", "jazz"],
};
