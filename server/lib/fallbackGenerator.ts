import type { GenerateRequestBody, Song, SongSection, SongStyle } from "./types.js";

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const ADLIBS: Record<SongStyle, { he: string[]; en: string[] }> = {
  rap: { he: ["יאללה", "תשמע את זה", "אחי, זה אמיתי", "בום"], en: ["Yeah", "Uh-huh", "Listen up", "Let's go"] },
  hiphop: { he: ["יו", "זה הקצב שלנו", "תרגיש את זה", "בום בום"], en: ["Yo", "Feel the beat", "Check it", "Uh"] },
  pop: { he: ["אה אה", "בוא נרקוד", "זוהר כמו כוכב", "לה לה לה"], en: ["Oh-oh", "Let's dance", "Shine bright", "La la la"] },
  rock: { he: ["הידד", "תרימו ידיים", "רועם וחזק", "יאץ"], en: ["Hey hey", "Raise your hands", "Loud and proud", "Yeah!"] },
  rnb: { he: ["בעדינות", "מרגיש את זה עמוק", "לאט לאט", "מממ"], en: ["Smooth", "Feel it deep", "Slow down", "Mmm"] },
  mizrahi: { he: ["הופה", "יאללה חביבי", "עם כל הלב", "וואי וואי"], en: ["Habibi", "With all my heart", "Whoa", "Yalla"] },
  reggae: { he: ["אחי, תירגע", "אחוה ואהבה", "זורם עם הקצב", "יה"], en: ["Easy now", "One love", "Feel the flow", "Yeah mon"] },
  jazz: { he: ["בשקט", "עם קצת סווינג", "תרגיש את הרגע", "מממ"], en: ["Smooth now", "With a little swing", "Feel the moment", "Mmm"] },
};

function buildHebrew(sentence: string, style: SongStyle): SongSection[] {
  const ad = ADLIBS[style].he;
  const chorus: SongSection = {
    label: "פזמון",
    lines: [sentence, `${pick(ad)}, ${sentence}`, sentence, pick(ad)],
  };
  const verse1: SongSection = {
    label: "בית 1",
    lines: [
      `כתבתי את זה כשחשבתי על ${sentence}`,
      `כל מילה כאן מרגישה כמו האמת שלי`,
      `${pick(ad)}, אני הולך עם זה עד הסוף`,
      `${sentence}, זה מה שיש לי להגיד`,
    ],
  };
  const verse2: SongSection = {
    label: "בית 2",
    lines: [
      `הדרך הייתה ארוכה אבל אני עדיין כאן`,
      `${sentence} — זה מה שדוחף אותי קדימה`,
      `${pick(ad)}, לא עוצרים עכשיו`,
      `כל יום אני שר את זה מחדש`,
    ],
  };
  return [verse1, chorus, verse2, chorus];
}

function buildEnglish(sentence: string, style: SongStyle): SongSection[] {
  const ad = ADLIBS[style].en;
  const chorus: SongSection = {
    label: "Chorus",
    lines: [sentence, `${pick(ad)}, ${sentence}`, sentence, pick(ad)],
  };
  const verse1: SongSection = {
    label: "Verse 1",
    lines: [
      `I wrote this down thinking about ${sentence.toLowerCase()}`,
      `Every word in here feels like my truth`,
      `${pick(ad)}, I'm riding with it till the end`,
      `${sentence}, that's all I've got to say`,
    ],
  };
  const verse2: SongSection = {
    label: "Verse 2",
    lines: [
      `The road's been long but I'm still standing here`,
      `${sentence} — that's what keeps me moving on`,
      `${pick(ad)}, we don't stop right now`,
      `Every day I sing it all again`,
    ],
  };
  return [verse1, chorus, verse2, chorus];
}

export function generateSongFromTemplate(body: GenerateRequestBody): Song {
  const sections =
    body.language === "he" ? buildHebrew(body.sentence, body.style) : buildEnglish(body.sentence, body.style);
  return {
    title: body.sentence,
    sections,
    source: "template",
  };
}
