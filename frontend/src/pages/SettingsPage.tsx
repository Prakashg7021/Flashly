import { Link } from 'react-router-dom';
import { Card } from '../components/ui';

function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">Preferences</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">Customize your Flashly experience.</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-xl font-semibold text-white">Appearance</h2>
          <div className="mt-4 space-y-4 text-sm text-slate-400">
            <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <span>Dark theme</span>
              <button className="rounded-full bg-sky-500 px-3 py-1 text-sm font-semibold text-slate-950">On</button>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <span>Notifications</span>
              <button className="rounded-full bg-slate-800 px-3 py-1 text-sm font-semibold text-slate-200">Enabled</button>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold text-white">Language & Account</h2>
          <div className="mt-4 space-y-4 text-sm text-slate-400">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <p className="font-medium text-white">Language</p>
              <p className="mt-1">English (US)</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <p className="font-medium text-white">Account</p>
              <p className="mt-1">Manage email, security, and profile visibility.</p>
            </div>
            <Link to="/login" className="inline-flex rounded-full border border-slate-700 px-4 py-2 font-semibold text-slate-200 transition hover:border-rose-400 hover:text-white">
              Logout
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default SettingsPage;
