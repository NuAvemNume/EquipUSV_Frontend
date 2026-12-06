import { useEffect, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Brand, Button, Icon } from "../components/ui";
import { useAuth } from "../auth/useAuth";
import { isInstitutionalEmail } from "../data/auth";

type AuthMode = "login" | "register";

export default function Auth() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { user, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = location.state as { from?: string; message?: string } | null;
  const redirectTo = routeState?.from ?? "/catalog";

  useEffect(() => { if (user) navigate(user.role === "ADMIN" ? "/administration" : redirectTo, { replace: true }); }, [navigate, redirectTo, user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const normalizedEmail = email.trim().toLowerCase();
    if (mode === "register" && !isInstitutionalEmail(normalizedEmail)) {
      setError("Use an institutional email address ending in @usv.ro or @usm.ro.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "register") {
        const registration = await signUp({ name: name.trim(), email: normalizedEmail, password });
        navigate("/verify-email", {
          replace: true,
          state: {
            email: registration.email,
            from: redirectTo,
            message: "We sent a 6-digit verification code to your email address.",
          },
        });
        return;
      }

      const emailVerified = await signIn({ email: normalizedEmail, password });
      if (!emailVerified) {
        navigate("/verify-email", {
          replace: true,
          state: {
            email: normalizedEmail,
            from: redirectTo,
            message: "Verify your email address before using your account.",
          },
        });
        return;
      }
      navigate(redirectTo, { replace: true });
    } catch (authError) {
      let message = authError instanceof Error ? authError.message : "Could not sign in.";
      if (mode === "login" && ["Request failed (401)", "Unauthorized"].includes(message)) {
        message = "Invalid email or password";
      }
      if (mode === "register" && ["Request failed (409)", "Conflict"].includes(message)) {
        message = "Email is already registered";
      }
      setError(message);
    } finally { setBusy(false); }
  }

  return (
    <main className="grid min-h-screen bg-stone-50 lg:grid-cols-[1.05fr_.95fr]">
      <section className="flex flex-col justify-between bg-linear-to-br from-slate-950 via-slate-900 to-teal-950 p-8 text-white sm:p-12">
        <Brand light />
        <div className="my-16 max-w-2xl">
          <p className="mb-5 text-sm font-bold uppercase tracking-[.22em] text-teal-300">University equipment lending</p>
          <h1 className="text-5xl font-semibold leading-[1.08] tracking-tight">Borrow what your work needs.</h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">Browse campus equipment, check stock, make a free reservation and keep track of your returns.</p>
        </div>
        <p className="text-xs text-slate-400">For USV and USM students and staff.</p>
      </section>
      <section className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden"><Brand /></div>
          <p className="text-sm font-semibold text-teal-700">EquipUSV</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{mode === "login" ? "Welcome back" : "Create your account"}</h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">{mode === "login" ? "Sign in to browse and reserve university equipment." : "Register with your USV or USM institutional email."}</p>
          {routeState?.message && <p className="mt-5 rounded-xl bg-teal-50 p-3 text-sm text-teal-900" role="status">{routeState.message}</p>}
          <form onSubmit={(event) => void handleSubmit(event)} className="mt-8 grid gap-4">
            {mode === "register" && <label className="block text-sm font-semibold text-slate-700">Full name<input autoComplete="name" required minLength={2} maxLength={100} value={name} onChange={(event) => setName(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal focus:border-teal-600" placeholder="Your name" /></label>}
            <label className="block text-sm font-semibold text-slate-700">University email<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal focus:border-teal-600" placeholder="name@usv.ro" /></label>
            <label className="block text-sm font-semibold text-slate-700">Password<input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={mode === "register" ? 8 : undefined} maxLength={72} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal focus:border-teal-600" placeholder={mode === "register" ? "At least 8 characters" : "Your password"} /></label>
            {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800" role="alert">{error}</p>}
            <Button type="submit" disabled={busy} className="mt-2 w-full justify-center">{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}{!busy && <Icon name="arrow" />}</Button>
          </form>
          <p className="mt-5 text-center text-xs leading-5 text-slate-500">Borrowing is free. New accounts receive the standard user role.</p>
          <p className="mt-6 text-center text-sm text-slate-600">{mode === "login" ? "New to EquipUSV?" : "Already have an account?"}<button type="button" onClick={() => { setError(""); setMode(mode === "login" ? "register" : "login"); }} className="ml-2 font-bold text-teal-800 hover:text-teal-950">{mode === "login" ? "Create an account" : "Sign in"}</button></p>
        </div>
      </section>
    </main>
  );
}
