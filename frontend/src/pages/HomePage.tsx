function HomePage() {
  return (
    <section className="flex flex-col gap-6 rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-sky-400">AI News. In a Flash.</p>
        <h1 className="text-4xl font-semibold text-white">Experience the future of personalized news.</h1>
        <p className="max-w-2xl text-lg text-slate-400">
          Flashly is a production-ready monorepo foundation for news discovery, intelligent summaries, and future AI-powered personalization.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
          <h2 className="font-semibold text-white">Fast APIs</h2>
          <p className="mt-2 text-sm text-slate-400">FastAPI backend with auth, logging, health, and middleware foundations.</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
          <h2 className="font-semibold text-white">Modern Frontend</h2>
          <p className="mt-2 text-sm text-slate-400">Vite, React, TypeScript, Tailwind, and React Router are ready to scale.</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
          <h2 className="font-semibold text-white">AI Architecture</h2>
          <p className="mt-2 text-sm text-slate-400">Gemini, OpenAI, and Ollama provider hooks are prepared for integration.</p>
        </div>
      </div>
    </section>
  );
}

export default HomePage;
