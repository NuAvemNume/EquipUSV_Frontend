import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Brand, Field, Icon, ModalShell } from "../components/ui";
import { useToast } from "../components/ToastContext";

const heroImage =
  "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1600&q=85";

export default function Auth() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [showReset, setShowReset] = useState(false);
  const navigate = useNavigate();
  const notify = useToast();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    if (!/@(usv|usm)\./i.test(email)) {
      setError("Use your institutional @usv or @usm email address.");
      return;
    }
    setError("");
    navigate("/catalog");
  }

  return (
    <main className="grid min-h-screen bg-stone-50 lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 opacity-35">
          <img src={heroImage} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-linear-to-br from-slate-950 via-slate-950/75 to-teal-950/60" />
        </div>
        <div className="relative flex items-center gap-3">
          <Brand light />
          <span className="ml-2 border-l border-white/20 pl-5 text-sm text-slate-300">
            University resource services
          </span>
        </div>
        <div className="relative max-w-2xl">
          <p className="mb-5 text-sm font-bold uppercase tracking-[.22em] text-teal-300">
            Access what moves your work forward
          </p>
          <h1 className="text-5xl font-semibold leading-[1.08] tracking-tight">
            Campus equipment,
            <br />
            ready when you are.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">
            Reserve cameras, audio kits, laptops and lab equipment through one trusted university
            platform.
          </p>
          <div className="mt-10 flex gap-8 text-sm text-slate-300">
            <span>
              <b className="block text-2xl text-white">240+</b>assets
            </span>
            <span>
              <b className="block text-2xl text-white">12</b>departments
            </span>
            <span>
              <b className="block text-2xl text-white">98%</b>on-time returns
            </span>
          </div>
        </div>
        <p className="relative text-xs text-slate-400">
          Authorized students and faculty only · Secure institutional access
        </p>
      </section>

      <section className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <Brand />
          </div>
          <p className="text-sm font-semibold text-teal-700">Welcome to EquipUSV</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            {tab === "login" ? "Sign in to your account" : "Create your account"}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {tab === "login"
              ? "Reserve and manage university equipment."
              : "Registration is limited to university members."}
          </p>
          <div className="mt-8 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            {(["login", "register"] as const).map((value) => (
              <button
                key={value}
                onClick={() => {
                  setTab(value);
                  setError("");
                }}
                className={`rounded-lg py-2 text-sm font-semibold capitalize transition ${tab === value ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"}`}
              >
                {value}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <Field
              label="Institutional email"
              name="email"
              type="email"
              placeholder="name@usv.ro"
              required
            />
            {error && (
              <div className="flex gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700" role="alert">
                <Icon name="alert" className="size-5 shrink-0" />
                {error}
              </div>
            )}
            {tab === "register" && (
              <Field label="University ID number" name="id" placeholder="e.g. 20241234" required />
            )}
            <Field
              label="Password"
              name="password"
              type="password"
              placeholder="At least 8 characters"
              minLength={8}
              required
            />
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-600">
                <input type="checkbox" className="accent-teal-700" /> Remember me
              </label>
              <button
                type="button"
                onClick={() => setShowReset(true)}
                className="font-semibold text-teal-700 hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <Button className="w-full" type="submit">
              {tab === "login" ? "Sign in" : "Create account"}
              <Icon name="arrow" />
            </Button>
          </form>
          <button
            onClick={() => navigate("/catalog")}
            className="mt-5 w-full text-center text-xs font-medium text-slate-400 hover:text-teal-700"
          >
            Preview student workspace
          </button>
        </div>
      </section>

      {showReset && (
        <ResetModal
          onClose={() => setShowReset(false)}
          onSubmit={() => {
            setShowReset(false);
            notify("Password reset link sent. Check your university inbox.");
          }}
        />
      )}
    </main>
  );
}

interface ResetModalProps {
  onClose: () => void;
  onSubmit: () => void;
}

function ResetModal({ onClose, onSubmit }: ResetModalProps) {
  return (
    <ModalShell title="Reset your password" eyebrow="Account recovery" onClose={onClose}>
      <form
        className="p-6"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <p className="mb-5 text-sm leading-6 text-slate-500">
          Enter your institutional email and we’ll send a secure reset link valid for 30 minutes.
        </p>
        <Field
          label="Institutional email"
          name="email"
          type="email"
          placeholder="name@usv.ro"
          required
        />
        <div className="mt-6 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Send reset link</Button>
        </div>
      </form>
    </ModalShell>
  );
}
