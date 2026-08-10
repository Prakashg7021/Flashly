import { ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface AppLayoutProps {
  children: ReactNode;
}

const links = [
  { to: '/', label: 'Home' },
  { to: '/news', label: 'News Feed' },
  { to: '/saved', label: 'Saved' },
  { to: '/search', label: 'Search' },
  { to: '/notifications', label: 'Alerts' },
  { to: '/profile', label: 'Profile' },
];

function AppLayout({ children }: AppLayoutProps) {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_40%),#020617] text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3 text-lg font-semibold tracking-tight text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500/15 text-sky-300">F</span>
            Flashly
          </Link>
          <nav className="hidden gap-2 md:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-sm font-medium transition ${isActive ? 'bg-sky-500/20 text-sky-300' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {loading ? (
              <div className="h-9 w-20 animate-pulse rounded-full bg-slate-800" />
            ) : user ? (
              <>
                <button
                  onClick={() => navigate('/profile')}
                  className="flex items-center gap-2 rounded-full border border-slate-700 px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-sky-400 hover:text-white"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-500/20 text-xs text-sky-300">
                    {user.full_name?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                  </span>
                  {user.full_name || user.email}
                </button>
                <button
                  onClick={logout}
                  className="rounded-full bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-full border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-sky-400 hover:text-white">
                  Login
                </Link>
                <Link to="/signup" className="rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">
                  Join
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}

export default AppLayout;