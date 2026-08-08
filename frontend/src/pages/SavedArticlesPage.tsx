import { Card, EmptyState } from '../components/ui';

const saved = [
  { title: 'How cities are using AI to improve transit', summary: 'A practical look at how digital tools are improving daily travel.' },
  { title: 'The future of local journalism', summary: 'Why credible, community-led reporting remains essential.' },
];

function SavedArticlesPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">Saved articles</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">Keep your favorite stories organized.</h1>
      </div>

      {saved.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {saved.map((article) => (
            <Card key={article.title}>
              <h2 className="text-xl font-semibold text-white">{article.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">{article.summary}</p>
              <button className="mt-4 rounded-full bg-sky-500 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">Open article</button>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState title="Nothing saved yet" description="Bookmark stories you want to revisit later and they’ll appear here." />
      )}
    </div>
  );
}

export default SavedArticlesPage;
