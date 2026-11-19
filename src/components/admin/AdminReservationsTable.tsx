import { useCallback, useEffect, useMemo, useState } from "react";
import { useToast } from "../ToastContext";
import { Button, Status } from "../ui";
import { fetchAllReservations, updateReservationStatus } from "../../data/reservationApi";
import { fetchEquipment } from "../../data/equipmentApi";
import { formatEquipmentValue, type Equipment } from "../../data/equipment";
import type { Reservation, ReservationStatus } from "../../data/reservations";

type Filter = "toBeBorrowed" | "overdue" | "history";
function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}
function formatPeriod(startDate: string, endDate: string) {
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
function isOverdue(reservation: Reservation, now = Date.now()) {
  return reservation.status === "CONFIRMED" && new Date(reservation.endDate).getTime() <= now;
}

export default function AdminReservationsTable() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [filter, setFilter] = useState<Filter>("toBeBorrowed");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const notify = useToast();

  const loadReservations = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [allReservations, equipmentItems] = await Promise.all([fetchAllReservations(), fetchEquipment()]);
      setReservations(allReservations);
      setEquipment(equipmentItems);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load reservation records.");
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
  const overdueByUser = useMemo(() => {
    const counts = new Map<string, number>();
    reservations.filter((reservation) => isOverdue(reservation, now)).forEach((reservation) => counts.set(reservation.userId, (counts.get(reservation.userId) ?? 0) + 1));
    return counts;
  }, [now, reservations]);
  const overdueBookings = Array.from(overdueByUser.values()).reduce((sum, count) => sum + count, 0);
  const toBeBorrowed = reservations.filter((reservation) => reservation.status === "CONFIRMED" && !isOverdue(reservation, now));
  const history = reservations.filter((reservation) => reservation.status !== "CONFIRMED");
  const visibleReservations = useMemo(() => {
    const filtered = filter === "overdue"
      ? reservations.filter((reservation) => isOverdue(reservation, now))
      : filter === "history"
        ? reservations.filter((reservation) => reservation.status !== "CONFIRMED")
        : reservations.filter((reservation) => reservation.status === "CONFIRMED" && !isOverdue(reservation, now));
    return [...filtered].sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
  }, [filter, now, reservations]);

  async function updateStatus(reservation: Reservation, status: ReservationStatus) {
    setSavingId(reservation.id);
    try {
      const updated = await updateReservationStatus(reservation.id, status);
      setReservations((current) => current.map((item) => item.id === updated.id ? updated : item));
      notify("Reservation marked " + formatEquipmentValue(status).toLowerCase() + ".");
    } catch (updateError) {
      notify(updateError instanceof Error ? updateError.message : "Could not update reservation.");
    } finally { setSavingId(""); }
  }

  if (loading) return <div className="mt-5 grid min-h-48 place-items-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500">Loading reservation records…</div>;
  if (error) return <div className="mt-5 flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-800" role="alert"><span>{error}</span><Button variant="secondary" onClick={() => void loadReservations()}>Retry</Button></div>;

  return (
    <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4"><div><h2 className="font-bold text-slate-900">Reservations and returns</h2><p className="mt-1 text-xs text-slate-500">Bookings cover full calendar days. Unreturned items become overdue after their last reserved day ends.</p></div><div className="flex flex-wrap gap-2"><button onClick={() => setFilter("toBeBorrowed")} className={"rounded-lg px-3 py-2 text-xs font-bold " + (filter === "toBeBorrowed" ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-600")}>To be borrowed ({toBeBorrowed.length})</button><button onClick={() => setFilter("overdue")} className={"rounded-lg px-3 py-2 text-xs font-bold " + (filter === "overdue" ? "bg-rose-700 text-white" : "bg-rose-50 text-rose-800")}>Overdue ({overdueByUser.size} people · {overdueBookings} bookings)</button><button onClick={() => setFilter("history")} className={"rounded-lg px-3 py-2 text-xs font-bold " + (filter === "history" ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-600")}>History ({history.length})</button></div></div>
      <div className="border-b border-slate-100 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">The API returns a user ID but not the borrower’s name or email. Overdue items stay unavailable until an admin marks them returned. Update equipment condition in Inventory after inspection.</div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-250 text-left text-sm">
          <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500"><tr><th className="p-4">Borrower ID</th><th className="p-4">Equipment</th><th className="p-4">Reserved dates</th><th className="p-4">Overdue for borrower</th><th className="p-4">Status</th><th className="p-4 text-right">Review</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {visibleReservations.map((reservation) => {
              const item = equipmentById.get(reservation.equipmentId);
              const overdue = isOverdue(reservation, now);
              const busy = savingId === reservation.id;
              return <tr key={reservation.id} className="hover:bg-slate-50/80">
                <td className="max-w-56 break-all p-4 font-mono text-xs text-slate-600" title={reservation.userId}>{reservation.userId}</td>
                <td className="p-4"><p className="font-bold text-slate-900">{item?.name ?? "Unknown equipment"}</p><p className="mt-1 text-xs text-slate-500">{item ? formatEquipmentValue(item.category) : reservation.equipmentId}</p></td>
                <td className="p-4 text-xs leading-5 text-slate-600">{formatPeriod(reservation.startDate, reservation.endDate)}</td>
                <td className="p-4">{overdueByUser.get(reservation.userId) ?? 0}</td><td className="p-4"><Status value={overdue ? "OVERDUE" : reservation.status} /></td>
                <td className="p-4 text-right">{reservation.status === "CONFIRMED" ? <div className="flex justify-end gap-2"><Button variant="secondary" disabled={busy} onClick={() => void updateStatus(reservation, "COMPLETED")}>{busy ? "Saving…" : "Mark returned"}</Button><Button variant="danger" disabled={busy} onClick={() => void updateStatus(reservation, "CANCELLED")}>Cancel</Button></div> : <span className="text-xs text-slate-400">Reviewed</span>}</td>
              </tr>;
            })}
            {!visibleReservations.length && <tr><td colSpan={6} className="p-8 text-center text-sm text-slate-500">{filter === "overdue" ? "No confirmed reservations are overdue." : filter === "history" ? "No returned or cancelled reservations yet." : "Nothing is waiting to be borrowed."}</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
