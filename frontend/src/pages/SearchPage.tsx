import { Card, EmptyState } from '../components/ui';

const recentSearches = ['AI news', 'Climate', 'Sports', 'Design'];
const popularTopics = ['Technology', 'Politics', 'Climate', 'Health'];
const results = [
  { title: 'How AI is changing daily routines', summary: 'A closer look at how assistant tools are becoming essential to modern life.' },
  { title: 'What investors are watching this week', summary: 'Markets are reacting to new policy shifts and resilient consumer demand.' },
];

function SearchPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">Search</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">Find stories quickly and stay informed.</h1>
      </div>

      <Card>
        <input className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20" placeholder="Search topics, authors, or keywords" />
        <div className="mt-4 flex flex-wrap gap-2 text-sm text-slate-400">
          <span className="font-semibold text-slate-200">Recent searches</span>
          {recentSearches.map((item) => (
            <span key={item} className="rounded-full bg-slate-800 px-3 py-1">{item}</span>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-sm text-slate-400">
          <span className="font-semibold text-slate-200">Popular topics</span>
          {popularTopics.map((item) => (
            <span key={item} className="rounded-full bg-slate-800 px-3 py-1">{item}</span>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {results.map((result) => (
          <Card key={result.title}>
            <h2 className="text-xl font-semibold text-white">{result.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">{result.summary}</p>
            <button className="mt-4 rounded-full bg-sky-500 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">View result</button>
          </Card>
        ))}
      </div>

      <EmptyState title="No results yet" description="Try a different keyword or browse popular topics to get started." />
    </div>
  );
}

export default SearchPage;
