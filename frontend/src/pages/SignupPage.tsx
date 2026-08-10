import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, inputClassName } from '../components/ui';
import { signup } from '../services/auth';

function SignupPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    terms: false,
  });

  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    terms?: string;
    api?: string;
  }>({});

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const passwordStrength = useMemo(() => {
    const value = form.password;

    let score = 0;

    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/\d/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;

    if (score <= 1)
      return { label: 'Weak', color: 'text-rose-400' };

    if (score <= 2)
      return { label: 'Fair', color: 'text-amber-400' };

    if (score <= 3)
      return { label: 'Good', color: 'text-sky-400' };

    return {
      label: 'Strong',
      color: 'text-emerald-400',
    };
  }, [form.password]);


  const validateForm = () => {

    const nextErrors: typeof errors = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Full name is required.';
    }


    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.';
    }
    else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      nextErrors.email = 'Enter a valid email address.';
    }


    if (!form.password.trim()) {
      nextErrors.password = 'Password is required.';
    }
    else if (form.password.length < 8) {
      nextErrors.password =
        'Password must be at least 8 characters.';
    }


    if (!form.confirmPassword.trim()) {
      nextErrors.confirmPassword =
        'Please confirm your password.';
    }
    else if (
      form.password !== form.confirmPassword
    ) {
      nextErrors.confirmPassword =
        'Passwords do not match.';
    }


    if (!form.terms) {
      nextErrors.terms =
        'You must accept the terms and conditions.';
    }


    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };


  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {

    event.preventDefault();


    if (!validateForm()) {
      setSuccess('');
      return;
    }


    try {

      setLoading(true);

      setErrors({});


      await signup({
        full_name: form.fullName,
        email: form.email,
        password: form.password,
      });


      setSuccess(
        'Account created successfully. Please verify your email.'
      );


      setTimeout(() => {

        navigate('/login');

      }, 2000);


    } catch (error: any) {

      setErrors({
        api:
          error.response?.data?.detail?.message ||
          error.response?.data?.message ||
          'Signup failed. Please try again.',
      });

    }
    finally {

      setLoading(false);

    }

  };


  return (

    <div className="mx-auto flex max-w-6xl flex-col gap-8 lg:flex-row lg:items-center">


      <div className="flex-1 space-y-4">

        <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">
          Join Flashly
        </p>


        <h1 className="text-4xl font-semibold text-white sm:text-5xl">
          Create your account and tailor your news experience.
        </h1>


        <p className="max-w-xl text-lg text-slate-400">
          Get smarter briefings, save stories, and stay on top of the topics that matter to you.
        </p>

      </div>



      <Card className="w-full max-w-md">


        <div className="flex items-center justify-between">

          <div>

            <h2 className="text-2xl font-semibold text-white">
              Sign up
            </h2>


            <p className="mt-1 text-sm text-slate-400">
              It's quick and free
            </p>

          </div>


          <Link
            to="/login"
            className="text-sm font-semibold text-sky-400"
          >
            Login
          </Link>


        </div>



        <form
          className="mt-6 space-y-4"
          onSubmit={handleSubmit}
        >


          <div>

            <label className="mb-2 block text-sm text-slate-300">
              Full Name
            </label>


            <input

              value={form.fullName}

              onChange={(e) =>
                setForm({
                  ...form,
                  fullName: e.target.value
                })
              }

              className={inputClassName}

            />


            {
              errors.fullName &&
              <p className="text-sm text-rose-400">
                {errors.fullName}
              </p>
            }

          </div>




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

            />

            {
              errors.email &&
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


            {
              form.password &&
              <p className={`mt-2 text-sm ${passwordStrength.color}`}>
                Strength: {passwordStrength.label}
              </p>
            }


          </div>





          <div>

            <label className="mb-2 block text-sm text-slate-300">
              Confirm Password
            </label>


            <input

              type="password"

              value={form.confirmPassword}

              onChange={(e) =>
                setForm({
                  ...form,
                  confirmPassword: e.target.value
                })
              }

              className={inputClassName}

            />

            {
              errors.confirmPassword &&
              <p className="text-sm text-rose-400">
                {errors.confirmPassword}
              </p>
            }

          </div>





          <label className="flex gap-3 text-sm text-slate-400">

            <input

              type="checkbox"

              checked={form.terms}

              onChange={(e) =>
                setForm({
                  ...form,
                  terms: e.target.checked
                })
              }

            />


            I agree to Terms & Conditions and Privacy Policy.

          </label>

          {
            errors.terms &&
            <p className="text-sm text-rose-400">
              {errors.terms}
            </p>
          }





          {
            errors.api &&
            <p className="text-sm text-rose-400">
              {errors.api}
            </p>
          }


          {
            success &&
            <p className="rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-300">
              {success}
            </p>
          }





          <button

            disabled={loading}

            className="w-full rounded-full bg-sky-500 px-4 py-3 font-semibold text-slate-950"

          >

            {
              loading
                ? 'Creating account...'
                : 'Create account'
            }

          </button>



        </form>


      </Card>


    </div>

  );
}


export default SignupPage;