import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, DashboardShell, Icon, Status } from "../components/ui";
import { fetchEquipment } from "../data/equipmentApi";
import { fetchMyReservationHistory, fetchMyReservations } from "../data/reservationApi";
import type { Equipment } from "../data/equipment";
import type { Reservation } from "../data/reservations";

type View = "upcoming" | "history";
function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}
function formatDateTime(value: string) {
  return new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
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
  const lastLabel = lastDay.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  return firstLabel === lastLabel ? firstLabel + " · Full day" : firstLabel + " – " + lastLabel + " · Full days";
}
function isOverdue(reservation: Reservation, now: number) {
  return reservation.status === "CONFIRMED" && new Date(reservation.endDate).getTime() <= now;
}

export default function Reservations() {
  const [view, setView] = useState<View>("upcoming");
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [history, setHistory] = useState<Reservation[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const loadReservations = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [myReservations, myHistory, equipmentItems] = await Promise.all([
        fetchMyReservations(), fetchMyReservationHistory(), fetchEquipment(),
      ]);
      setReservations(myReservations);
      setHistory(myHistory);
      setEquipment(equipmentItems);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load your reservations.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    queueMicrotask(() => { void loadReservations(); });
  }, [loadReservations]);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const equipmentById = useMemo(() => new Map(equipment.map((item) => [item.id, item] as const)), [equipment]);
  const activeReservations = useMemo(() => reservations
    .filter((item) => item.status === "CONFIRMED" && new Date(item.startDate).getTime() <= now)
    .sort((first, second) => new Date(first.startDate).getTime() - new Date(second.startDate).getTime()), [now, reservations]);
  const upcomingReservations = useMemo(() => reservations
    .filter((item) => item.status === "CONFIRMED" && new Date(item.startDate).getTime() > now)
    .sort((first, second) => new Date(first.startDate).getTime() - new Date(second.startDate).getTime()), [now, reservations]);

  function renderReservationCards(items: Reservation[]) {
    return <div className="grid gap-4">
      {items.map((reservation) => {
        const item = equipmentById.get(reservation.equipmentId);
        return <article key={reservation.id} className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
          <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-800">{item?.imageData ? <img src={item.imageData} alt="" className="size-14 rounded-xl object-cover" /> : <Icon name="box" className="size-7" />}</div>
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-3"><h2 className="font-bold text-slate-950">{item?.name ?? "Equipment unit"}</h2><Status value={isOverdue(reservation, now) ? "OVERDUE" : reservation.status} /></div><p className="mt-2 text-sm text-slate-600">{formatReservationPeriod(reservation.startDate, reservation.endDate)}</p><p className="mt-1 truncate font-mono text-xs text-slate-400">Reservation {reservation.id}</p>{reservation.gdprAgreementVersion && reservation.gdprAcceptedAt && <p className="mt-2 text-xs text-slate-500">GDPR agreement v{reservation.gdprAgreementVersion} accepted {formatDateTime(reservation.gdprAcceptedAt)}</p>}</div>
          <p className="text-xs font-semibold text-slate-500">{item ? "Return to the responsible staff member" : "Equipment record unavailable"}</p>
        </article>;
      })}
    </div>;
  }

  return (
    <DashboardShell>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-semibold text-teal-700">My account</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Reservations</h1><p className="mt-2 text-sm text-slate-500">See upcoming equipment bookings and items you have returned.</p></div>
        <Button variant="secondary" onClick={() => navigate("/catalog")}><Icon name="grid" /> Browse equipment</Button>
      </div>
      <div className="mb-5 flex gap-2" role="tablist" aria-label="Reservation views">
        <button role="tab" aria-selected={view === "upcoming"} onClick={() => setView("upcoming")} className={"rounded-xl px-4 py-2 text-sm font-bold " + (view === "upcoming" ? "bg-slate-950 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200")}>Active ({reservations.filter((item) => item.status === "CONFIRMED").length})</button>
        <button role="tab" aria-selected={view === "history"} onClick={() => setView("history")} className={"rounded-xl px-4 py-2 text-sm font-bold " + (view === "history" ? "bg-slate-950 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200")}>History ({history.length})</button>
      </div>
      {loading ? (
        <div className="grid min-h-64 place-items-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500">Loading reservations…</div>
      ) : error ? (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-800" role="alert"><span>{error}</span><Button variant="secondary" onClick={() => void loadReservations()}>Retry</Button></div>
      ) : view === "upcoming" ? (
        <div className="space-y-8">
          <section>
            <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold text-slate-950">Active</h2><span className="text-sm font-semibold text-slate-500">{activeReservations.length}</span></div>
            {activeReservations.length ? renderReservationCards(activeReservations) : <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">No equipment is currently active.</p>}
          </section>
          <section>
            <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold text-slate-950">Upcoming</h2><span className="text-sm font-semibold text-slate-500">{upcomingReservations.length}</span></div>
            {upcomingReservations.length ? renderReservationCards(upcomingReservations) : <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">No upcoming reservations.</p>}
          </section>
        </div>
      ) : history.length ? renderReservationCards(history) : (
        <section className="grid min-h-72 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <div className="max-w-md"><Icon name="calendar" className="mx-auto size-10 text-slate-300" /><h2 className="mt-4 font-bold text-slate-900">No reservation history yet</h2><p className="mt-2 text-sm leading-6 text-slate-500">Completed and cancelled reservations will appear here.</p><Button className="mt-5" onClick={() => navigate("/catalog")}>Browse equipment</Button></div>
        </section>
      )}
    </DashboardShell>
  );
}
