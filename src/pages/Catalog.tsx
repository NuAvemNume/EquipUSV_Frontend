import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, DashboardShell, Icon } from "../components/ui";
import EquipmentCatalog from "../components/catalog/EquipmentCatalog";
import EquipmentDetailModal from "../components/catalog/EquipmentDetailModal";
import EquipmentFilters, { allCategories, allStatuses } from "../components/catalog/EquipmentFilters";
import ReservationBookingModal from "../components/catalog/ReservationBookingModal";
import { fetchEquipment } from "../data/equipmentApi";
import { groupEquipment, type EquipmentGroup, type Equipment } from "../data/equipment";
import { fetchAvailableEquipmentIds } from "../data/reservationApi";
import type { Reservation } from "../data/reservations";
import { useToast } from "../components/ToastContext";

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

export default function Catalog() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [category, setCategory] = useState(allCategories);
  const [status, setStatus] = useState(allStatuses);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<EquipmentGroup | null>(null);
  const [booking, setBooking] = useState<EquipmentGroup | null>(null);
  const [availableEquipmentIds, setAvailableEquipmentIds] = useState<string[]>([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(true);
  const [availabilityError, setAvailabilityError] = useState("");
  const [availabilityAttempt, setAvailabilityAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const notify = useToast();

  const loadEquipment = useCallback(async () => {
    setLoading(true);
    setError("");
    try { setItems(await fetchEquipment()); }
    catch (loadError) { setError(loadError instanceof Error ? loadError.message : "Could not load equipment."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    queueMicrotask(() => { void loadEquipment(); });
  }, [loadEquipment]);

  const today = localDateString();
  useEffect(() => {
    let active = true;
    let initialLoad = true;
    const refreshAvailability = () => {
      if (initialLoad) setAvailabilityLoading(true);
      setAvailabilityError("");
      fetchAvailableEquipmentIds(today, today)
        .then((ids) => { if (active) setAvailableEquipmentIds(ids); })
        .catch((loadError: unknown) => {
          if (active) {
            setAvailableEquipmentIds([]);
            setAvailabilityError(loadError instanceof Error ? loadError.message : "Could not check today's availability.");
          }
        })
        .finally(() => {
          if (active && initialLoad) setAvailabilityLoading(false);
          initialLoad = false;
        });
    };
    refreshAvailability();
    const timer = window.setInterval(refreshAvailability, 60_000);
    window.addEventListener("focus", refreshAvailability);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshAvailability);
    };
  }, [availabilityAttempt, today]);

  const availableIds = useMemo(() => new Set(availableEquipmentIds), [availableEquipmentIds]);
  const groups = useMemo(() => groupEquipment(items, availableIds), [availableIds, items]);
  const filtered = useMemo(
    () => groups.filter((item) =>
      (category === allCategories || item.category === category) &&
      (status === allStatuses || item.statuses.includes(status as Equipment["status"])) &&
      (item.name + " " + (item.description ?? "") + " " + item.category).toLowerCase().includes(query.toLowerCase()),
    ),
    [category, groups, query, status],
  );
  const reservableUnits = useMemo(() => {
    if (!booking) return [];
    return items.filter((unit) =>
      unit.status === "AVAILABLE" &&
      unit.category === booking.category &&
      unit.maxBorrowDays === booking.maxBorrowDays &&
      unit.name.trim().toLocaleLowerCase() === booking.name.trim().toLocaleLowerCase(),
    );
  }, [booking, items]);

  function matchesGroup(unit: Equipment, group: EquipmentGroup) {
    return unit.category === group.category &&
      unit.maxBorrowDays === group.maxBorrowDays &&
      unit.name.trim().toLocaleLowerCase() === group.name.trim().toLocaleLowerCase();
  }

  function resetFilters() { setCategory(allCategories); setStatus(allStatuses); setQuery(""); }
  function completeBooking(reservation: Reservation) {
    setBooking(null);
    setSelected(null);
    const acceptanceTime = reservation.gdprAcceptedAt
      ? new Date(reservation.gdprAcceptedAt).toLocaleString()
      : "";
    const agreementEvidence = reservation.gdprAgreementVersion
      ? " GDPR agreement v" + reservation.gdprAgreementVersion + (acceptanceTime ? " accepted " + acceptanceTime + "." : ".")
      : "";
    notify("Reservation confirmed. A confirmation email with the reservation details and GDPR acceptance proof is being sent." + agreementEvidence);
    navigate("/reservations");
  }

  return (
    <DashboardShell>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div><p className="text-sm font-semibold text-teal-700">Equipment catalog</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">University inventory</h1><p className="mt-2 text-sm text-slate-500">Browse equipment models, filter by category and see units available today. Choose your dates when you reserve.</p></div>
        <Button variant="secondary" onClick={() => navigate("/reservations")}><Icon name="calendar" /> My reservations</Button>
      </div>
      {availabilityLoading && <p className="mb-5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">Checking today's availability…</p>}
      {availabilityError && <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert"><span>{availabilityError}</span><Button variant="secondary" onClick={() => setAvailabilityAttempt((attempt) => attempt + 1)}>Retry</Button></div>}
      {loading ? (
        <div className="grid min-h-64 place-items-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500">Loading equipment…</div>
      ) : error ? (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-800" role="alert"><span>{error}</span><Button variant="secondary" onClick={() => void loadEquipment()}>Retry</Button></div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[260px_1fr]">
          <EquipmentFilters category={category} status={status} query={query} onCategoryChange={setCategory} onStatusChange={setStatus} onQueryChange={setQuery} onReset={resetFilters} />
          <EquipmentCatalog items={filtered} totalCount={groups.length} onSelect={setSelected} />
        </div>
      )}
      {selected && (
        <EquipmentDetailModal
          item={selected}
          availableCount={items.filter((unit) => matchesGroup(unit, selected) && availableIds.has(unit.id)).length}
          bookableCount={items.filter((unit) => matchesGroup(unit, selected) && unit.status === "AVAILABLE").length}
          onReserve={() => setBooking(selected)}
          onClose={() => setSelected(null)}
        />
      )}
      {booking && <ReservationBookingModal item={booking} units={reservableUnits} onClose={() => setBooking(null)} onCreated={completeBooking} />}
    </DashboardShell>
  );
}
