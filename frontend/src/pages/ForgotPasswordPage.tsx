import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, inputClassName } from '../components/ui';

function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.');
      setSuccess('');
      return;
    }
    setError('');
    setSuccess('A recovery link has been sent to your inbox.');
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 lg:flex-row lg:items-center">
      <div className="flex-1 space-y-4">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">Recover access</p>
        <h1 className="text-4xl font-semibold text-white sm:text-5xl">Reset your password in minutes.</h1>
        <p className="max-w-xl text-lg text-slate-400">We’ll send a secure link to your email so you can regain access to your account.</p>
      </div>

      <Card className="w-full max-w-md">
        <h2 className="text-2xl font-semibold text-white">Forgot password</h2>
        <p className="mt-2 text-sm text-slate-400">Enter the email connected to your account.</p>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <label htmlFor="email" className="mb-2 block text-sm text-slate-300">Email</label>
            <input id="email" value={email} onChange={(event) => setEmail(event.target.value)} className={inputClassName} placeholder="you@example.com" />
            {error ? <p className="mt-2 text-sm text-rose-400">{error}</p> : null}
          </div>
          {success ? <p className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</p> : null}
          <button type="submit" className="w-full rounded-full bg-sky-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-sky-400">
            Send reset link
          </button>
          <Link to="/login" className="block text-center text-sm font-semibold text-sky-400 transition hover:text-sky-300">
            Back to login
          </Link>
        </form>
      </Card>
    </div>
  );
}

export default ForgotPasswordPage;
