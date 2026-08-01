function SignupPage() {
  return (
    <section className="mx-auto max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
      <h1 className="text-2xl font-semibold text-white">Create your account</h1>
      <p className="mt-2 text-sm text-slate-400">Join Flashly and unlock AI-curated news experiences.</p>
      <form className="mt-6 space-y-4">
        <input className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white" placeholder="Full name" />
        <input className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white" placeholder="Email" />
        <input className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white" placeholder="Password" type="password" />
        <button className="w-full rounded-lg bg-sky-600 px-4 py-3 font-medium text-white hover:bg-sky-500">Create account</button>
      </form>
    </section>
  );
}

export default SignupPage;
