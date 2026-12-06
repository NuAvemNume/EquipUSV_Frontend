import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { Equipment, EquipmentGroup } from "../../data/equipment";
import { fetchCurrentGdprAgreement, type GdprAgreement } from "../../data/gdprApi";
import { createReservation, fetchAvailableEquipmentIds } from "../../data/reservationApi";
import type { Reservation } from "../../data/reservations";
import { Button, Icon, ModalShell } from "../ui";

interface ReservationBookingModalProps {
  item: EquipmentGroup;
  units: Equipment[];
  onClose: () => void;
  onCreated: (reservation: Reservation) => void;
}

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function addDays(value: string, days: number) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

function inclusiveDayCount(startDate: string, endDate: string) {
  return (Date.parse(endDate + "T00:00:00Z") - Date.parse(startDate + "T00:00:00Z")) / 86400000 + 1;
}

export default function ReservationBookingModal({ item, units, onClose, onCreated }: ReservationBookingModalProps) {
  const [startDate, setStartDate] = useState(localDateString);
  const [endDate, setEndDate] = useState(localDateString);
  const [availableUnitIds, setAvailableUnitIds] = useState<string[]>([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(true);
  const [availabilityError, setAvailabilityError] = useState("");
  const [availabilityAttempt, setAvailabilityAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [gdprAgreement, setGdprAgreement] = useState<GdprAgreement | null>(null);
  const [gdprLoading, setGdprLoading] = useState(true);
  const [gdprError, setGdprError] = useState("");
  const [gdprAttempt, setGdprAttempt] = useState(0);
  const [gdprAccepted, setGdprAccepted] = useState(false);
  const availableUnits = useMemo(
    () => units.filter((unit) => availableUnitIds.includes(unit.id)),
    [availableUnitIds, units],
  );

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) {
        setAvailabilityLoading(true);
        setAvailabilityError("");
      }
    });
    fetchAvailableEquipmentIds(startDate, endDate)
      .then((ids) => { if (active) setAvailableUnitIds(ids); })
      .catch((loadError: unknown) => {
        if (active) {
          setAvailableUnitIds([]);
          setAvailabilityError(loadError instanceof Error ? loadError.message : "Could not check availability.");
        }
      })
      .finally(() => { if (active) setAvailabilityLoading(false); });
    return () => { active = false; };
  }, [availabilityAttempt, endDate, startDate]);

  useEffect(() => {
    let active = true;
    setGdprLoading(true);
    setGdprError("");
    fetchCurrentGdprAgreement()
      .then((agreement) => {
        if (active) {
          setGdprAgreement(agreement);
          setGdprAccepted(false);
        }
      })
      .catch((agreementError: unknown) => {
        if (active) {
          setGdprAgreement(null);
          setGdprError(agreementError instanceof Error ? agreementError.message : "Could not load the GDPR agreement.");
        }
      })
      .finally(() => { if (active) setGdprLoading(false); });
    return () => { active = false; };
  }, [gdprAttempt]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const durationDays = inclusiveDayCount(startDate, endDate);
    if (!Number.isInteger(durationDays) || durationDays < 1) {
      setError("Choose a valid start and end date.");
      return;
    }
    if (durationDays > item.maxBorrowDays) {
      setError("This equipment can be reserved for up to " + item.maxBorrowDays + " full days.");
      return;
    }
    if (!gdprAgreement || !gdprAccepted) {
      setError("Review and accept the current GDPR agreement before reserving.");
      return;
    }
    const unit = availableUnits[0];
    if (!unit) {
      setError("There are no units available for the complete selected date range.");
      return;
    }

    setSaving(true);
    try {
      const reservation = await createReservation({
        equipmentId: unit.id,
        startDate: startDate + "T00:00:00",
        endDate: addDays(endDate, 1) + "T00:00:00",
        gdprAccepted: true,
        gdprAgreementVersion: gdprAgreement.version,
      });
      onCreated(reservation);
    } catch (bookingError) {
      setError(bookingError instanceof Error ? bookingError.message : "Could not create this reservation.");
    } finally {
      setSaving(false);
    }
  }

  const maxEndDate = addDays(startDate, item.maxBorrowDays - 1);
  const formattedStartDate = new Date(startDate + "T00:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  const formattedEndDate = new Date(endDate + "T00:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  const durationDays = inclusiveDayCount(startDate, endDate);

  return (
    <ModalShell title={"Reserve " + item.name} eyebrow="Free equipment booking" onClose={() => { if (!saving) onClose(); }}>
      <form onSubmit={(event) => void handleSubmit(event)} className="grid gap-4 p-6">
        <div className="rounded-xl bg-teal-50 p-4 text-sm leading-6 text-teal-900">
          <p className="font-bold">{availabilityLoading ? "Checking availability…" : availableUnits.length + " unit" + (availableUnits.length === 1 ? "" : "s") + " available for these dates"}</p>
          <p className="mt-1">Borrowing is free. Return equipment to the responsible staff member for inspection.</p>
          <p className="mt-1 text-teal-800">Reservations cover every selected day in full, up to {item.maxBorrowDays} days.</p>
        </div>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
            <div>
              <p className="text-sm font-bold text-slate-900">Choose your dates</p>
              <p className="mt-0.5 text-xs text-slate-500">Select the full period you need</p>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800">
              <Icon name="calendar" className="size-3.5" />
              {durationDays} {durationDays === 1 ? "day" : "days"}
            </div>
          </div>
          <div className="grid gap-3 p-3 sm:grid-cols-2">
            <label className="group rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition focus-within:border-teal-500 focus-within:ring-4 focus-within:ring-teal-500/10">
              <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Icon name="arrow" className="size-3.5 text-teal-600" /> Start date
              </span>
              <input type="date" required min={localDateString()} value={startDate} onChange={(event) => {
                const nextStart = event.target.value;
                const nextMaxEnd = addDays(nextStart, item.maxBorrowDays - 1);
                setStartDate(nextStart);
                setEndDate((current) => current < nextStart ? nextStart : current > nextMaxEnd ? nextMaxEnd : current);
              }} className="mt-2 w-full cursor-pointer border-0 bg-transparent p-0 text-base font-bold text-slate-900 focus:ring-0" />
            </label>
            <label className="group rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition focus-within:border-teal-500 focus-within:ring-4 focus-within:ring-teal-500/10">
              <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Icon name="arrow" className="size-3.5 rotate-180 text-teal-600" /> End date
              </span>
              <input type="date" required min={startDate} max={maxEndDate} value={endDate} onChange={(event) => setEndDate(event.target.value)} className="mt-2 w-full cursor-pointer border-0 bg-transparent p-0 text-base font-bold text-slate-900 focus:ring-0" />
            </label>
          </div>
          <div className="flex items-center gap-2 border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
            <Icon name="check" className="size-4 text-teal-600" />
            Reserved {formattedStartDate}{endDate !== startDate ? " – " + formattedEndDate : ""}, all day
          </div>
        </div>
        <section className="rounded-xl border border-slate-200 bg-white p-4">
          {gdprLoading ? (
            <p className="text-sm text-slate-500">Loading the current GDPR agreement…</p>
          ) : gdprError ? (
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-rose-800" role="alert">
              <span>{gdprError}</span>
              <Button type="button" variant="secondary" onClick={() => setGdprAttempt((attempt) => attempt + 1)}>Retry</Button>
            </div>
          ) : gdprAgreement && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">GDPR agreement</p>
                {gdprAgreement.url && <a href={gdprAgreement.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-teal-800 underline underline-offset-2 hover:text-teal-950">Read agreement</a>}
              </div>
              <label className="mt-3 flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-700">
                <input type="checkbox" required checked={gdprAccepted} onChange={(event) => { setGdprAccepted(event.target.checked); setError(""); }} className="mt-1 size-4 shrink-0 accent-teal-700" />
                <span>I have read and accept the GDPR agreement.</span>
              </label>
              <p className="mt-2 pl-7 text-xs leading-5 text-slate-500">The server records the accepted version and time and includes them in the reservation confirmation email.</p>
              <p className="mt-2 pl-7 text-xs leading-5 text-slate-700">The borrower is responsible for the borrowed item and must pay for damage that occurs while it is in their care.</p>
            </>
          )}
        </section>
        {availabilityError && <div className="flex items-center justify-between gap-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-800" role="alert"><span>{availabilityError}</span><Button type="button" variant="secondary" onClick={() => setAvailabilityAttempt((attempt) => attempt + 1)}>Retry</Button></div>}
        {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800" role="alert">{error}</p>}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" disabled={saving} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving || availabilityLoading || !!availabilityError || !availableUnits.length || gdprLoading || !!gdprError || !gdprAgreement || !gdprAccepted}>{saving ? "Submitting…" : "Confirm reservation"}</Button>
        </div>
      </form>
    </ModalShell>
  );
}
