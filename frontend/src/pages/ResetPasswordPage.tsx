import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, inputClassName } from '../components/ui';

function ResetPasswordPage() {
  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [success, setSuccess] = useState('');
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string }>({});

  const passwordStrength = useMemo(() => {
    const value = form.password;
    let score = 0;
    if (value.length >= 8) score += 1;
    if (/[A-Z]/.test(value)) score += 1;
    if (/\d/.test(value)) score += 1;
    if (/[^A-Za-z0-9]/.test(value)) score += 1;
    if (score <= 1) return { label: 'Weak', color: 'text-rose-400' };
    if (score <= 2) return { label: 'Fair', color: 'text-amber-400' };
    if (score <= 3) return { label: 'Good', color: 'text-sky-400' };
    return { label: 'Strong', color: 'text-emerald-400' };
  }, [form.password]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: { password?: string; confirmPassword?: string } = {};
    if (!form.password.trim()) nextErrors.password = 'New password is required.';
    else if (form.password.length < 8) nextErrors.password = 'Password must be at least 8 characters.';
    if (!form.confirmPassword.trim()) nextErrors.confirmPassword = 'Please confirm your password.';
    else if (form.password !== form.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setSuccess('');
      return;
    }
    setSuccess('Password updated successfully. You can sign in with your new password.');
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 lg:flex-row lg:items-center">
      <div className="flex-1 space-y-4">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">Secure update</p>
        <h1 className="text-4xl font-semibold text-white sm:text-5xl">Create a stronger password for your account.</h1>
        <p className="max-w-xl text-lg text-slate-400">Use a combination of letters, numbers, and symbols to keep your news profile protected.</p>
      </div>

      <Card className="w-full max-w-md">
        <h2 className="text-2xl font-semibold text-white">Reset password</h2>
        <p className="mt-2 text-sm text-slate-400">Choose a new password for your account.</p>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <label htmlFor="password" className="mb-2 block text-sm text-slate-300">New password</label>
            <input id="password" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className={inputClassName} placeholder="••••••••" />
            {form.password ? <p className={`mt-2 text-sm ${passwordStrength.color}`}>Strength: {passwordStrength.label}</p> : null}
            {errors.password ? <p className="mt-2 text-sm text-rose-400">{errors.password}</p> : null}
          </div>
          <div>
            <label htmlFor="confirmPassword" className="mb-2 block text-sm text-slate-300">Confirm password</label>
            <input id="confirmPassword" type="password" value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} className={inputClassName} placeholder="••••••••" />
            {errors.confirmPassword ? <p className="mt-2 text-sm text-rose-400">{errors.confirmPassword}</p> : null}
          </div>
          {success ? <p className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</p> : null}
          <button type="submit" className="w-full rounded-full bg-sky-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-sky-400">
            Update password
          </button>
          <Link to="/login" className="block text-center text-sm font-semibold text-sky-400 transition hover:text-sky-300">
            Back to login
          </Link>
        </form>
      </Card>
    </div>
  );
}

export default ResetPasswordPage;
