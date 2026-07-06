export function Header() {
  return (
    <header className="flex flex-col items-center gap-2 py-8 text-center">
      <div className="flex items-center gap-3">
        <span className="text-4xl">🎣</span>
        <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-l from-brand-300 via-fuchsia-300 to-brand-400 bg-clip-text text-transparent">
          Hook Music
        </h1>
      </div>
      <p className="text-brand-200/80 text-sm sm:text-base">
        תן למחשבה שלך להפוך למוזיקה ✨ — משפט אחד, שיר מלא
      </p>
    </header>
  );
}
