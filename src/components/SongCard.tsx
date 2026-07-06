import type { HistoryEntry, VoiceSettings } from "../lib/types";
import { STYLE_META } from "../lib/styles";
import { formatShortDate } from "../lib/date";

interface Props {
  entry: HistoryEntry;
  voiceSettings: VoiceSettings;
  isPlaying: boolean;
  isLoading: boolean;
  onToggle: () => void;
  highlighted?: boolean;
}

const GENDER_LABEL: Record<VoiceSettings["gender"], string> = { female: "👩 היא", male: "👨 הוא" };
const MODE_LABEL: Record<VoiceSettings["mode"], string> = { sing: "🎵 שירה", speak: "📖 הקראה" };
const STYLE_LABEL: Record<VoiceSettings["style"], string> = {
  narration: "🗣️ קריינות",
  dramatic: "🎭 דרמטי",
  calm: "😎 רגוע",
};

export function SongCard({ entry, voiceSettings, isPlaying, isLoading, onToggle, highlighted }: Props) {
  const meta = STYLE_META[entry.style];

  return (
    <div
      className={`w-full max-w-2xl rounded-2xl border p-6 shadow-lg backdrop-blur transition ${
        highlighted
          ? "border-brand-400/60 bg-white/10 shadow-brand-500/30"
          : "border-white/10 bg-white/5"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-brand-100">
            {meta.emoji} {entry.song.title}
          </h3>
          <div className="mt-1 flex flex-wrap gap-x-2 text-xs text-brand-200/70">
            <span>{entry.language === "he" ? meta.he : meta.en}</span>
            <span>•</span>
            <span>{formatShortDate(entry.createdAt)}</span>
            {entry.song.source === "template" && (
              <>
                <span>•</span>
                <span className="text-amber-300/80">מצב הדגמה</span>
              </>
            )}
          </div>
          <div className="mt-1 text-xs text-brand-300/70">
            {MODE_LABEL[voiceSettings.mode]} • {GENDER_LABEL[voiceSettings.gender]} •{" "}
            {STYLE_LABEL[voiceSettings.style]}
          </div>
        </div>

        <button
          type="button"
          onClick={onToggle}
          disabled={isLoading}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${
            isPlaying
              ? "bg-red-500/90 text-white hover:brightness-110"
              : "bg-brand-500 text-white hover:brightness-110"
          } disabled:opacity-60`}
        >
          {isLoading ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              טוען
            </span>
          ) : isPlaying ? (
            "⏹ עצור"
          ) : (
            "🔊 הקרא"
          )}
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {entry.song.sections.map((section, i) => (
          <div key={i}>
            <div className="text-xs font-bold uppercase tracking-wide text-brand-400">
              {section.label}
            </div>
            <div className="whitespace-pre-line text-brand-50/90">{section.lines.join("\n")}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
