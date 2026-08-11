import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Card } from '../components/ui';
import { getCurrentUser, updateProfile, type AuthUser } from '../services/auth';
import { getCategories, getSavedArticleIds } from '../services/news';
import { useTheme } from '../contexts/ThemeContext';
import { getReadCount } from '../services/news';
function formatDate(dateStr?: string) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function ProfilePage() {
  const { theme, toggleTheme } = useTheme();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({ full_name: '', bio: '', preferred_categories: [] as string[] });
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const [allCategories, setAllCategories] = useState<string[]>([]);
  const [savedCount, setSavedCount] = useState(0);
  const [readCount, setReadCount] = useState(0);

  useEffect(() => {
    async function loadData() {
      try {
        const [userRes, categoriesRes, savedRes, readRes] = await Promise.all([
          getCurrentUser(),
          getCategories(),
          getSavedArticleIds().catch(() => ({ success: true, data: [] })),
          getReadCount().catch(() => ({ success: true, data: { count: 0 } })),
        ]);

        if (userRes.data.user) {
          setUser(userRes.data.user);
          setForm({
            full_name: userRes.data.user.full_name || '',
            bio: userRes.data.user.bio || '',
            preferred_categories: userRes.data.user.preferred_categories || [],
          });
        }

        setAllCategories(categoriesRes.data);
        setSavedCount(savedRes.data.length);
        setReadCount(readRes.data.count);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Unable to load profile');
      } finally {
        setLoading(false);
      }
    }

    void loadData();
  }, []);

  function toggleCategory(category: string) {
    setForm((prev) => ({
      ...prev,
      preferred_categories: prev.preferred_categories.includes(category)
        ? prev.preferred_categories.filter((c) => c !== category)
        : [...prev.preferred_categories, category],
    }));
  }

  async function handleSave() {
    try {
      setSaving(true);
      setSaveMessage('');

      const response = await updateProfile({
        full_name: form.full_name,
        bio: form.bio,
        preferred_categories: form.preferred_categories,
      });

      if (response.data.user) {
        setUser(response.data.user);
      }

      setSaveMessage('Profile updated successfully');
      setIsEditing(false);
    } catch (err: any) {
      setSaveMessage(err.response?.data?.detail?.message || 'Unable to update profile');
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMessage(''), 3000);
    }
  }

  function handleCancel() {
    if (user) {
      setForm({
        full_name: user.full_name || '',
        bio: user.bio || '',
        preferred_categories: user.preferred_categories || [],
      });
    }
    setIsEditing(false);
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <p className="text-slate-400">Loading profile...</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <Card>
        <p className="text-rose-400">{error || 'User not found'}</p>
        <Link to="/login" className="mt-4 inline-block text-sky-400">
          Go to login
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">Your profile</p>
          <h1 className="mt-2 text-3xl font-semibold text-white">
            Welcome back, {user.full_name || 'User'}.
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-sky-400"
          >
            {theme === 'dark' ? '🌙 Dark' : '☀️ Light'}
          </button>

          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-sky-400"
            >
              Edit profile
            </button>
          )}
        </div>
      </div>

      {saveMessage && (
        <div className="rounded-2xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-sm text-sky-300">
          {saveMessage}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="space-y-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sky-500/15 text-2xl font-semibold text-sky-300">
              {user.full_name ? user.full_name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
            </div>

            <div className="flex-1">
              {isEditing ? (
                <input
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-lg font-semibold text-white outline-none focus:border-sky-500"
                />
              ) : (
                <h2 className="text-xl font-semibold text-white">{user.full_name || 'Flashly User'}</h2>
              )}

              <p className="mt-1 text-sm text-slate-400">{user.email}</p>

              <div className="mt-2 flex flex-wrap gap-2">
                {user.is_verified ? <Badge>Verified</Badge> : <Badge>Not verified</Badge>}
                {user.created_at && (
                  <span className="text-xs text-slate-500">
                    Member since {formatDate(user.created_at)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">Bio</h3>
            {isEditing ? (
              <textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Tell us a bit about yourself"
                rows={3}
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-slate-200 outline-none focus:border-sky-500"
              />
            ) : (
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {user.bio || 'No bio added yet.'}
              </p>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">Preferences</h3>

            {isEditing ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {allCategories.map((category) => (
                  <button key={category} type="button" onClick={() => toggleCategory(category)}>
                    <Badge
                      className={
                        form.preferred_categories.includes(category)
                          ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                          : ''
                      }
                    >
                      {category}
                    </Badge>
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {user.preferred_categories && user.preferred_categories.length > 0 ? (
                  user.preferred_categories.map((item) => <Badge key={item}>{item}</Badge>)
                ) : (
                  <p className="text-sm text-slate-500">No preferences selected yet.</p>
                )}
              </div>
            )}
          </div>

          {isEditing && (
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save changes'}
              </button>
              <button
                onClick={handleCancel}
                disabled={saving}
                className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-rose-400"
              >
                Cancel
              </button>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-xl font-semibold text-white">Profile summary</h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-sm text-slate-400">Account Status</p>
              <p className="mt-2 text-xl font-semibold text-white">
                {user.is_verified ? 'Active' : 'Pending verification'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-sm text-slate-400">Saved Articles</p>
              <p className="mt-2 text-xl font-semibold text-white">{savedCount}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-sm text-slate-400">Articles Read</p>
              <p className="mt-2 text-xl font-semibold text-white">{readCount}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-sm text-slate-400">Following</p>
              <p className="mt-2 text-xl font-semibold text-white">
                {user.preferred_categories?.length || 0} categories
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-sm text-slate-400">Email</p>
              <p className="mt-2 text-sm font-semibold text-white break-all">{user.email}</p>
            </div>
          </div>

          <div className="mt-6">
            <Link
              to="/saved"
              className="inline-flex rounded-full bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
            >
              View saved articles
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default ProfilePage;