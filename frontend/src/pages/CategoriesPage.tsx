import { Badge, Card } from '../components/ui';

const categories = [
  { name: 'Technology', description: 'AI, gadgets, design, software, and digital culture.' },
  { name: 'World', description: 'Global affairs, diplomacy, and policy updates.' },
  { name: 'Sports', description: 'Scores, highlights, and the stories behind the games.' },
  { name: 'Lifestyle', description: 'Culture, food, wellness, and daily inspiration.' },
];

function CategoriesPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">Categories</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">Discover the topics that keep you informed.</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {categories.map((category) => (
          <Card key={category.name}>
            <Badge>{category.name}</Badge>
            <p className="mt-3 text-sm leading-6 text-slate-400">{category.description}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default CategoriesPage;
