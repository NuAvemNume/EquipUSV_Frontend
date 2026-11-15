import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, DashboardShell, Icon, Status } from "../components/ui";
import { fetchEquipment } from "../data/equipmentApi";
import { fetchMyReservationHistory, fetchMyReservations } from "../data/reservationApi";
import type { Equipment } from "../data/equipment";
import type { Reservation } from "../data/reservations";

type View = "upcoming" | "history";
function formatDate(value: string) {
  return new Date(value).toLocaleString(undefined, { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function Reservations() {
  const [view, setView] = useState<View>("upcoming");
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [history, setHistory] = useState<Reservation[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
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

  useEffect(() => { void loadReservations(); }, [loadReservations]);
  const equipmentById = useMemo(() => new Map(equipment.map((item) => [item.id, item] as const)), [equipment]);
  const visibleReservations = view === "upcoming" ? reservations.filter((item) => item.status === "CONFIRMED") : history;

  return (
    <DashboardShell>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-semibold text-teal-700">My account</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Reservations</h1><p className="mt-2 text-sm text-slate-500">See upcoming equipment bookings and items you have returned.</p></div>
        <Button variant="secondary" onClick={() => navigate("/catalog")}><Icon name="grid" /> Browse equipment</Button>
      </div>
      <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">Reservations are confirmed in the app. Email notifications are not currently provided by the backend.</div>
      <div className="mb-5 flex gap-2" role="tablist" aria-label="Reservation views">
        <button role="tab" aria-selected={view === "upcoming"} onClick={() => setView("upcoming")} className={"rounded-xl px-4 py-2 text-sm font-bold " + (view === "upcoming" ? "bg-slate-950 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200")}>Active ({reservations.filter((item) => item.status === "CONFIRMED").length})</button>
        <button role="tab" aria-selected={view === "history"} onClick={() => setView("history")} className={"rounded-xl px-4 py-2 text-sm font-bold " + (view === "history" ? "bg-slate-950 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200")}>History ({history.length})</button>
      </div>
      {loading ? (
        <div className="grid min-h-64 place-items-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500">Loading reservations…</div>
      ) : error ? (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-800" role="alert"><span>{error}</span><Button variant="secondary" onClick={() => void loadReservations()}>Retry</Button></div>
      ) : visibleReservations.length ? (
        <div className="grid gap-4">
          {visibleReservations.map((reservation) => {
            const item = equipmentById.get(reservation.equipmentId);
            return <article key={reservation.id} className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
              <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-800">{item?.imageData ? <img src={item.imageData} alt="" className="size-14 rounded-xl object-cover" /> : <Icon name="box" className="size-7" />}</div>
              <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-3"><h2 className="font-bold text-slate-950">{item?.name ?? "Equipment unit"}</h2><Status value={reservation.status} /></div><p className="mt-2 text-sm text-slate-600">{formatDate(reservation.startDate)} – {formatDate(reservation.endDate)}</p><p className="mt-1 truncate font-mono text-xs text-slate-400">Reservation {reservation.id}</p></div>
              <p className="text-xs font-semibold text-slate-500">{item ? item.maxBorrowDays + " day maximum" : "Equipment record unavailable"}</p>
            </article>;
          })}
        </div>
      ) : (
        <section className="grid min-h-72 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <div className="max-w-md"><Icon name="calendar" className="mx-auto size-10 text-slate-300" /><h2 className="mt-4 font-bold text-slate-900">{view === "upcoming" ? "No active reservations" : "No reservation history yet"}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{view === "upcoming" ? "Choose equipment from the catalog to make a free reservation." : "Completed and cancelled reservations will appear here."}</p><Button className="mt-5" onClick={() => navigate("/catalog")}>Browse equipment</Button></div>
        </section>
      )}
    </DashboardShell>
  );
}
