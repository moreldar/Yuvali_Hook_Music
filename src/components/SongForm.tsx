import type { Language, SongStyle } from "../lib/types";
import { STYLE_META, STYLES_BY_LANGUAGE } from "../lib/styles";

interface Props {
  sentence: string;
  onSentenceChange: (value: string) => void;
  language: Language;
  onLanguageChange: (value: Language) => void;
  style: SongStyle;
  onStyleChange: (value: SongStyle) => void;
  onSubmit: () => void;
  loading: boolean;
  aiEnabled: boolean | null;
}

export function SongForm({
  sentence,
  onSentenceChange,
  language,
  onLanguageChange,
  style,
  onStyleChange,
  onSubmit,
  loading,
  aiEnabled,
}: Props) {
  const styles = STYLES_BY_LANGUAGE[language];

  return (
    <div className="w-full max-w-2xl rounded-2xl border border-brand-500/30 bg-white/5 p-6 shadow-xl shadow-brand-900/30 backdrop-blur">
      <div className="flex gap-2 mb-4">
        {(["he", "en"] as const).map((lang) => (
          <button
            key={lang}
            type="button"
            onClick={() => onLanguageChange(lang)}
            className={`flex-1 rounded-xl px-4 py-2 font-semibold transition ${
              language === lang
                ? "bg-brand-500 text-white shadow-lg shadow-brand-500/40"
                : "bg-white/10 text-brand-100 hover:bg-white/20"
            }`}
          >
            {lang === "he" ? "🇮🇱 עברית" : "🇺🇸 English"}
          </button>
        ))}
      </div>

      <textarea
        value={sentence}
        onChange={(e) => onSentenceChange(e.target.value)}
        placeholder="כתוב משפט אחד שיהפוך לשיר..."
        maxLength={300}
        rows={2}
        dir="auto"
        className="w-full resize-none rounded-xl border border-white/10 bg-black/20 p-4 text-lg text-white placeholder-brand-200/40 outline-none focus:border-brand-400"
      />

      <div className="mt-4">
        <div className="mb-2 text-sm font-semibold text-brand-200">סגנון מוזיקלי</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {styles.map((s) => {
            const meta = STYLE_META[s];
            return (
              <button
                key={s}
                type="button"
                onClick={() => onStyleChange(s)}
                className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
                  style === s
                    ? "bg-brand-500 text-white shadow-lg shadow-brand-500/40"
                    : "bg-white/10 text-brand-100 hover:bg-white/20"
                }`}
              >
                {meta.emoji} {language === "he" ? meta.he : meta.en}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={loading || !sentence.trim()}
        className="mt-5 w-full rounded-xl bg-gradient-to-l from-brand-500 to-fuchsia-500 py-3 text-lg font-bold text-white shadow-lg shadow-brand-500/40 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            יוצר שיר...
          </span>
        ) : (
          "✨ צור שיר"
        )}
      </button>

      {aiEnabled === false && (
        <p className="mt-3 text-center text-xs text-amber-300/80">
          מצב הדגמה ללא AI — השיר נוצר מתבנית מקומית. הוסיפו GROQ_API_KEY לשירים אמיתיים שנכתבים ב-AI.
        </p>
      )}
    </div>
  );
}
