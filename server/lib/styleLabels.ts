import type { SongStyle } from "./types.js";

export const STYLE_LABELS: Record<SongStyle, { he: string; en: string }> = {
  rap: { he: "ראפ", en: "Rap" },
  hiphop: { he: "היפ הופ", en: "Hip-Hop" },
  pop: { he: "פופ", en: "Pop" },
  rock: { he: "רוק", en: "Rock" },
  rnb: { he: "אר אנד בי", en: "R&B" },
  mizrahi: { he: "מזרחית", en: "Mizrahi" },
  reggae: { he: "רגאיי", en: "Reggae" },
  jazz: { he: "ג'אז", en: "Jazz" },
};

export const STYLES_BY_LANGUAGE: Record<"he" | "en", SongStyle[]> = {
  he: ["rap", "hiphop", "pop", "rock", "rnb", "mizrahi", "reggae", "jazz"],
  en: ["rap", "hiphop", "pop", "rock", "rnb", "reggae", "jazz"],
};
