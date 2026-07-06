import { useEffect, useMemo, useState } from "react";
import { Header } from "./components/Header";
import { SongForm } from "./components/SongForm";
import { VoiceSettingsPanel } from "./components/VoiceSettingsPanel";
import { SongCard } from "./components/SongCard";
import { fetchStatus, generateSong } from "./lib/api";
import { addHistoryEntry, loadHistory } from "./lib/history";
import { songPlayer } from "./lib/player";
import { usePlayerState } from "./lib/usePlayerState";
import { STYLE_META, STYLES_BY_LANGUAGE } from "./lib/styles";
import type { HistoryEntry, Language, SongStyle, VoiceSettings } from "./lib/types";

function newId(): string {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function App() {
  const [sentence, setSentence] = useState("");
  const [language, setLanguage] = useState<Language>("he");
  const [style, setStyle] = useState<SongStyle>("rap");
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>({
    gender: "female",
    style: "narration",
    mode: "sing",
    rate: "normal",
    beatEnabled: true,
  });
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiEnabled, setAiEnabled] = useState<boolean | null>(null);

  const playerState = usePlayerState();

  useEffect(() => {
    setHistory(loadHistory());
    fetchStatus()
      .then((s) => setAiEnabled(s.aiEnabled))
      .catch(() => setAiEnabled(null));
    return () => songPlayer.stop();
  }, []);

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    const available = STYLES_BY_LANGUAGE[lang];
    if (!available.includes(style)) setStyle(available[0]);
  };

  const handleSubmit = async () => {
    const trimmed = sentence.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const song = await generateSong(trimmed, language, style);
      const entry: HistoryEntry = {
        id: newId(),
        createdAt: Date.now(),
        sentence: trimmed,
        language,
        style,
        song,
      };
      setHistory((prev) => addHistoryEntry(prev, entry));
    } catch (err) {
      setError(err instanceof Error ? err.message : "משהו השתבש ביצירת השיר");
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (entry: HistoryEntry) => {
    const bpm = STYLE_META[entry.style].bpm;
    void songPlayer.play(entry.id, entry.song.sections, entry.language, bpm, voiceSettings);
  };

  const [latest, ...rest] = history;
  const sortedRest = useMemo(() => rest, [rest]);

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center gap-6 px-4 pb-16">
      <Header />

      <SongForm
        sentence={sentence}
        onSentenceChange={setSentence}
        language={language}
        onLanguageChange={handleLanguageChange}
        style={style}
        onStyleChange={setStyle}
        onSubmit={handleSubmit}
        loading={loading}
        aiEnabled={aiEnabled}
      />

      <VoiceSettingsPanel value={voiceSettings} onChange={setVoiceSettings} />

      {error && (
        <div className="w-full max-w-2xl rounded-xl border border-red-400/40 bg-red-500/10 p-4 text-center text-red-200">
          {error}
        </div>
      )}

      {playerState.error && (
        <div className="w-full max-w-2xl rounded-xl border border-red-400/40 bg-red-500/10 p-4 text-center text-red-200">
          {playerState.error}
        </div>
      )}

      {latest && (
        <SongCard
          entry={latest}
          voiceSettings={voiceSettings}
          isPlaying={playerState.playingId === latest.id}
          isLoading={playerState.loadingId === latest.id}
          onToggle={() => handleToggle(latest)}
          highlighted
        />
      )}

      {!latest && !loading && (
        <div className="w-full max-w-2xl rounded-2xl border border-dashed border-white/15 p-10 text-center text-brand-200/60">
          <div className="text-4xl mb-2">🎶</div>
          תן למחשבה שלך להפוך למוזיקה ✨
        </div>
      )}

      {sortedRest.length > 0 && (
        <div className="w-full max-w-2xl">
          <div className="mb-3 text-sm font-bold text-brand-200/80">
            היסטוריית שירים ({sortedRest.length})
          </div>
          <div className="flex flex-col gap-4">
            {sortedRest.map((entry) => (
              <SongCard
                key={entry.id}
                entry={entry}
                voiceSettings={voiceSettings}
                isPlaying={playerState.playingId === entry.id}
                isLoading={playerState.loadingId === entry.id}
                onToggle={() => handleToggle(entry)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
