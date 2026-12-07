import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { Button, DashboardShell, Icon, Status } from "../components/ui";
import { fetchMyReservations } from "../data/reservationApi";
import { isInstitutionalEmail } from "../data/auth";
import type { Reservation } from "../data/reservations";
import { fetchMyProfile, updateMyProfile, type UserProfile } from "../data/userApi";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatReservationPeriod(startDate: string, endDate: string) {
  const firstDay = new Date(startDate);
  const lastDay = new Date(endDate);
  const fullDayRange = firstDay.getHours() === 0 && firstDay.getMinutes() === 0 && firstDay.getSeconds() === 0
    && lastDay.getHours() === 0 && lastDay.getMinutes() === 0 && lastDay.getSeconds() === 0;

  if (!fullDayRange) {
    return new Date(startDate).toLocaleString() + " – " + new Date(endDate).toLocaleString();
  }

  lastDay.setDate(lastDay.getDate() - 1);
  const firstLabel = formatDate(startDate);
  const lastLabel = lastDay.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  return firstLabel === lastLabel
    ? firstLabel + " · Full day"
    : firstLabel + " – " + lastLabel + " · Full days";
}

export default function Profile() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [currentProfile, myReservations] = await Promise.all([
        fetchMyProfile(),
        fetchMyReservations(),
      ]);
      setProfile(currentProfile);
      setName(currentProfile.name);
      setEmail(currentProfile.email);
      setReservations([...myReservations].sort((first, second) =>
        new Date(second.startDate).getTime() - new Date(first.startDate).getTime(),
      ));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load your profile.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => { void loadProfile(); });
  }, [loadProfile]);

  const hasChanges = profile !== null
    && (name.trim() !== profile.name || email.trim().toLowerCase() !== profile.email.toLowerCase());

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveError("");
    setSaved(false);

    const updatedName = name.trim();
    const updatedEmail = email.trim().toLowerCase();
    if (updatedName.length < 2) {
      setSaveError("Name must contain at least 2 characters.");
      return;
    }
    if (!isInstitutionalEmail(updatedEmail)) {
      setSaveError("Use an institutional email address ending in @usv.ro or @usm.ro or @student.usv.ro.");
      return;
    }
    if (!profile) return;

    setSaving(true);
    try {
      const updatedProfile = await updateMyProfile({ name: updatedName, email: updatedEmail });
      setProfile(updatedProfile);
      setName(updatedProfile.name);
      setEmail(updatedProfile.email);

      if (updatedProfile.email.toLowerCase() !== profile.email.toLowerCase()) {
        signOut();
        navigate("/", {
          replace: true,
          state: { message: "Your email was updated. Sign in again with your new address." },
        });
        return;
      }

      setSaved(true);
    } catch (saveErrorValue) {
      setSaveError(saveErrorValue instanceof Error ? saveErrorValue.message : "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell>
      <div className="mb-8">
        <p className="text-sm font-semibold text-teal-700">My account</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Profile</h1>
        <p className="mt-2 text-sm text-slate-500">Update your account details and review your equipment reservations.</p>
      </div>

      {loading ? (
        <div className="grid min-h-64 place-items-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500">Loading your profile…</div>
      ) : error ? (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-800" role="alert">
          <span>{error}</span>
          <Button variant="secondary" onClick={() => void loadProfile()}>Retry</Button>
        </div>
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(300px,.8fr)_minmax(0,1.2fr)]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-4">
              <span className="grid size-12 place-items-center rounded-xl bg-teal-50 text-teal-800"><Icon name="user" className="size-6" /></span>
              <div><h2 className="font-bold text-slate-950">Personal details</h2><p className="mt-1 break-all text-sm text-slate-500">User ID: {profile?.id}</p></div>
            </div>
            <form onSubmit={(event) => void handleSave(event)} className="grid gap-4">
              <label className="block text-sm font-semibold text-slate-700">
                Full name
                <input autoComplete="name" required minLength={2} maxLength={100} value={name} onChange={(event) => { setName(event.target.value); setSaved(false); }} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal text-slate-900 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10" />
              </label>
              <label className="block text-sm font-semibold text-slate-700">
                Institutional email
                <input type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => { setEmail(event.target.value); setSaved(false); }} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal text-slate-900 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10" />
              </label>
              <p className="text-xs leading-5 text-slate-500">Changing your email signs you out. You’ll need to sign in again using the new address.</p>
              {saveError && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800" role="alert">{saveError}</p>}
              {saved && <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800" role="status">Profile updated.</p>}
              <Button type="submit" disabled={saving || !hasChanges} className="justify-center">
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div><h2 className="font-bold text-slate-950">My reservations</h2><p className="mt-1 text-sm text-slate-500">Your upcoming, active and past reservations.</p></div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">{reservations.length} total</span>
            </div>
            {reservations.length ? (
              <div className="grid gap-3">
                {reservations.map((reservation) => (
                  <article key={reservation.id} className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center">
                    <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600"><Icon name="box" /></span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-950">{reservation.equipmentName || "Equipment"}</h3>
                        <Status value={reservation.status} />
                      </div>
                      <p className="mt-1 text-sm text-slate-600">{formatReservationPeriod(reservation.startDate, reservation.endDate)}</p>
                    </div>
                    <p className="font-mono text-[11px] text-slate-400">#{reservation.id.slice(0, 8)}</p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="grid min-h-48 place-items-center rounded-xl border border-dashed border-slate-300 p-6 text-center">
                <div><Icon name="calendar" className="mx-auto size-8 text-slate-300" /><p className="mt-3 text-sm font-semibold text-slate-700">No reservations yet</p><p className="mt-1 text-sm text-slate-500">Your equipment reservations will appear here.</p></div>
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardShell>
  );
}
