import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, inputClassName } from '../components/ui';
import { login as loginApi } from '../services/auth';
import { useAuth } from '../contexts/AuthContext';

function LoginPage() {
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const isValid = useMemo(() => {
    const nextErrors: {
      email?: string;
      password?: string;
    } = {};

    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.';
    }

    if (!form.password.trim()) {
      nextErrors.password = 'Password is required.';
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }, [form.email, form.password]);


  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isValid) return;

    try {
      setLoading(true);
      setMessage('');

      const response = await loginApi({
        email: form.email,
        password: form.password,
      });

      if (response.data.access_token) {
        await login(response.data.access_token, response.data.user);
        setMessage('Login successful');
      } else {
        setMessage('Login failed: no token received');
      }

    } catch (error: any) {

      setMessage(
        error.response?.data?.detail?.message ||
        'Login failed'
      );

    } finally {
      setLoading(false);
    }
  }


  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 lg:flex-row lg:items-center">

      <div className="flex-1 space-y-4">

        <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">
          Welcome back
        </p>

        <h1 className="text-4xl font-semibold text-white sm:text-5xl">
          Sign in to your Flashly dashboard.
        </h1>

      </div>


      <Card className="w-full max-w-md">


        <div className="flex items-center justify-between">

          <div>
            <h2 className="text-2xl font-semibold text-white">
              Login
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Use your credentials to continue
            </p>
          </div>


          <Link
            to="/signup"
            className="text-sm font-semibold text-sky-400"
          >
            Create account
          </Link>

        </div>



        <form
          className="mt-6 space-y-4"
          onSubmit={handleSubmit}
        >


          <div>

            <label className="mb-2 block text-sm text-slate-300">
              Email
            </label>

            <input
              value={form.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  email: e.target.value
                })
              }
              className={inputClassName}
              placeholder="you@example.com"
            />

            {errors.email &&
              <p className="text-sm text-rose-400">
                {errors.email}
              </p>
            }

          </div>




          <div>

            <label className="mb-2 block text-sm text-slate-300">
              Password
            </label>


            <div className="relative">

              <input
                type={
                  showPassword
                    ? 'text'
                    : 'password'
                }

                value={form.password}

                onChange={(e) =>
                  setForm({
                    ...form,
                    password: e.target.value
                  })
                }

                className={inputClassName}

                placeholder="••••••••"
              />


              <button
                type="button"
                onClick={() =>
                  setShowPassword(!showPassword)
                }

                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400"
              >
                {
                  showPassword
                    ? 'Hide'
                    : 'Show'
                }

              </button>

            </div>

          </div>



          {message &&
            <p className="rounded-xl bg-slate-800 p-3 text-sm text-sky-300">
              {message}
            </p>
          }



          <button
            disabled={loading}
            className="w-full rounded-full bg-sky-500 px-4 py-3 font-semibold text-slate-950"
          >

            {
              loading
                ? 'Signing in...'
                : 'Login'
            }

          </button>


        </form>


      </Card>


    </div>
  );
}


export default LoginPage;