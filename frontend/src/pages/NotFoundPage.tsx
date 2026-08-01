import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <section className="mx-auto max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center shadow-xl">
      <p className="text-sm uppercase tracking-[0.3em] text-sky-400">404</p>
      <h1 className="mt-3 text-3xl font-semibold text-white">Page not found</h1>
      <p className="mt-3 text-slate-400">The page you are looking for does not exist.</p>
      <Link to="/" className="mt-6 inline-flex rounded-lg bg-sky-600 px-4 py-3 font-medium text-white hover:bg-sky-500">
        Return home
      </Link>
    </section>
  );
}

export default NotFoundPage;
