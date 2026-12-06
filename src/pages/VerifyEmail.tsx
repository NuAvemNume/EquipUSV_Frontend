import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Brand, Button } from "../components/ui";
import { resendEmailVerification, verifyEmailAddress } from "../data/authApi";

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const routeState = location.state as { email?: string; from?: string; message?: string } | null;
  const [email, setEmail] = useState(routeState?.email ?? "");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const normalizedEmail = email.trim().toLowerCase();

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!isValidEmail(normalizedEmail)) {
      setError("Enter the email address used to create your account.");
      return;
    }
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code from your email.");
      return;
    }

    setBusy(true);
    try {
      await verifyEmailAddress(normalizedEmail, code);
      navigate("/", {
        replace: true,
        state: {
          from: routeState?.from ?? "/catalog",
          message: "Your email is verified. Sign in to continue.",
        },
      });
    } catch (verifyError) {
      setError(verifyError instanceof Error ? verifyError.message : "Could not verify this email address.");
    } finally {
      setBusy(false);
    }
  }

  async function handleResend() {
    setError("");
    setNotice("");
    if (!isValidEmail(normalizedEmail)) {
      setError("Enter the email address used to create your account.");
      return;
    }

    setResending(true);
    try {
      await resendEmailVerification(normalizedEmail);
      setCode("");
      setNotice("If this address belongs to an unverified account, a new code has been sent.");
    } catch (resendError) {
      setError(resendError instanceof Error ? resendError.message : "Could not resend the verification code.");
    } finally {
      setResending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 p-5">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl sm:p-9">
        <Brand />
        <p className="mt-8 text-sm font-semibold text-teal-700">Account verification</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Verify your email</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">Enter the 6-digit code sent to your institutional email address.</p>
        {routeState?.message && <p className="mt-5 rounded-xl bg-teal-50 p-3 text-sm text-teal-900" role="status">{routeState.message}</p>}

        <form onSubmit={(event) => void handleVerify(event)} className="mt-6 grid gap-4">
          <label className="block text-sm font-semibold text-slate-700">
            Institutional email
            <input type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => { setEmail(event.target.value); setError(""); }} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal text-slate-900 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Verification code
            <input type="text" inputMode="numeric" autoComplete="one-time-code" required minLength={6} maxLength={6} pattern="[0-9]{6}" value={code} onChange={(event) => { setCode(event.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-center font-mono text-lg tracking-[.45em] text-slate-900 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10" placeholder="000000" />
          </label>
          {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800" role="alert">{error}</p>}
          {notice && <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800" role="status">{notice}</p>}
          <Button type="submit" disabled={busy || code.length !== 6} className="mt-1 w-full justify-center">{busy ? "Verifying…" : "Verify email"}</Button>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="text-slate-500">Didn’t receive the code?</span>
          <button type="button" onClick={() => void handleResend()} disabled={resending} className="font-bold text-teal-800 hover:text-teal-950 disabled:opacity-50">{resending ? "Sending…" : "Resend code"}</button>
        </div>
        <button type="button" onClick={() => navigate("/", { replace: true, state: { from: routeState?.from } })} className="mt-6 text-sm font-semibold text-slate-500 hover:text-slate-900">Back to sign in</button>
      </section>
    </main>
  );
}
