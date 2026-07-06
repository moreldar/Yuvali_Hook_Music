import type { VoiceSettings } from "../lib/types";

interface Props {
  value: VoiceSettings;
  onChange: (value: VoiceSettings) => void;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
      <div className="w-24 shrink-0 text-sm font-semibold text-brand-200">{label}</div>
      <div className="flex flex-1 flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
        active
          ? "bg-brand-500 text-white shadow shadow-brand-500/40"
          : "bg-white/10 text-brand-100 hover:bg-white/20"
      }`}
    >
      {children}
    </button>
  );
}

export function VoiceSettingsPanel({ value, onChange }: Props) {
  const set = <K extends keyof VoiceSettings>(key: K, v: VoiceSettings[K]) =>
    onChange({ ...value, [key]: v });

  return (
    <div className="w-full max-w-2xl rounded-2xl border border-brand-500/20 bg-white/5 p-5 shadow-lg backdrop-blur space-y-3">
      <div className="text-sm font-bold text-brand-100">🎙️ הגדרות קול</div>

      <Row label="מי שרה/שר">
        <Pill active={value.gender === "female"} onClick={() => set("gender", "female")}>
          👩 היא
        </Pill>
        <Pill active={value.gender === "male"} onClick={() => set("gender", "male")}>
          👨 הוא
        </Pill>
      </Row>

      <Row label="מצב">
        <Pill active={value.mode === "sing"} onClick={() => set("mode", "sing")}>
          🎵 שירה
        </Pill>
        <Pill active={value.mode === "speak"} onClick={() => set("mode", "speak")}>
          📖 הקראה
        </Pill>
      </Row>

      <Row label="סגנון דיבור">
        <Pill active={value.style === "narration"} onClick={() => set("style", "narration")}>
          🗣️ קריינות
        </Pill>
        <Pill active={value.style === "dramatic"} onClick={() => set("style", "dramatic")}>
          🎭 דרמטי
        </Pill>
        <Pill active={value.style === "calm"} onClick={() => set("style", "calm")}>
          😎 רגוע
        </Pill>
      </Row>

      <Row label="קצב">
        <Pill active={value.rate === "slow"} onClick={() => set("rate", "slow")}>
          איטי
        </Pill>
        <Pill active={value.rate === "medium"} onClick={() => set("rate", "medium")}>
          בינוני
        </Pill>
        <Pill active={value.rate === "normal"} onClick={() => set("rate", "normal")}>
          רגיל
        </Pill>
        <Pill active={value.rate === "fast"} onClick={() => set("rate", "fast")}>
          מהיר
        </Pill>
      </Row>

      <Row label="ליווי">
        <Pill active={value.beatEnabled} onClick={() => set("beatEnabled", true)}>
          🥁 עם ביט
        </Pill>
        <Pill active={!value.beatEnabled} onClick={() => set("beatEnabled", false)}>
          ❌ בלי ביט
        </Pill>
      </Row>
    </div>
  );
}
