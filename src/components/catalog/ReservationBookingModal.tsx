import { useState, type FormEvent } from "react";
import type { Equipment, EquipmentGroup } from "../../data/equipment";
import { createReservation } from "../../data/reservationApi";
import { Button, ModalShell } from "../ui";

interface ReservationBookingModalProps {
  item: EquipmentGroup;
  availableUnits: Equipment[];
  onClose: () => void;
  onCreated: () => void;
}

function toDateTimeLocal(value: Date) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  const hour = String(value.getHours()).padStart(2, "0");
  const minute = String(value.getMinutes()).padStart(2, "0");
  return year + "-" + month + "-" + day + "T" + hour + ":" + minute;
}

function initialTimes() {
  const start = new Date();
  start.setMinutes(0, 0, 0);
  start.setHours(start.getHours() + 1);
  const end = new Date(start);
  end.setHours(end.getHours() + 4);
  return { start: toDateTimeLocal(start), end: toDateTimeLocal(end) };
}

function toApiDateTime(value: string) { return value.length === 16 ? value + ":00" : value; }

export default function ReservationBookingModal({ item, availableUnits, onClose, onCreated }: ReservationBookingModalProps) {
  const [times] = useState(initialTimes);
  const [startDate, setStartDate] = useState(times.start);
  const [endDate, setEndDate] = useState(times.end);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const start = new Date(startDate);
    const end = new Date(endDate);
    const durationMinutes = (end.getTime() - start.getTime()) / 60000;
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      setError("Choose a valid start and end time.");
      return;
    }
    if (start.getTime() < Date.now() - 120000) {
      setError("The reservation cannot start in the past.");
      return;
    }
    if (durationMinutes < 120) {
      setError("A reservation must last at least 2 hours.");
      return;
    }
    if (durationMinutes > item.maxBorrowDays * 24 * 60) {
      setError("This equipment can be reserved for up to " + item.maxBorrowDays + " days.");
      return;
    }
    const unit = availableUnits[0];
    if (!unit) {
      setError("There are no available units to reserve right now.");
      return;
    }

    setSaving(true);
    try {
      await createReservation({ equipmentId: unit.id, startDate: toApiDateTime(startDate), endDate: toApiDateTime(endDate) });
      onCreated();
    } catch (bookingError) {
      setError(bookingError instanceof Error ? bookingError.message : "Could not create this reservation.");
    } finally {
      setSaving(false);
    }
  }

  const minDateTime = toDateTimeLocal(new Date());
  const maxDateTime = startDate
    ? toDateTimeLocal(new Date(new Date(startDate).getTime() + item.maxBorrowDays * 24 * 60 * 60 * 1000))
    : undefined;

  return (
    <ModalShell title={"Reserve " + item.name} eyebrow="Free equipment booking" onClose={() => { if (!saving) onClose(); }}>
      <form onSubmit={(event) => void handleSubmit(event)} className="grid gap-4 p-6">
        <div className="rounded-xl bg-teal-50 p-4 text-sm leading-6 text-teal-900">
          <p className="font-bold">{availableUnits.length} unit{availableUnits.length === 1 ? "" : "s"} available now</p>
          <p className="mt-1">Borrowing is free. Return equipment to the responsible staff member for inspection.</p>
          <p className="mt-1 text-teal-800">Maximum duration: {item.maxBorrowDays} days. The server checks date conflicts when you submit.</p>
        </div>
        <label className="block text-sm font-semibold text-slate-700">Start date and time
          <input type="datetime-local" required min={minDateTime} value={startDate} onChange={(event) => setStartDate(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal focus:border-teal-600" />
        </label>
        <label className="block text-sm font-semibold text-slate-700">End date and time
          <input type="datetime-local" required min={startDate || minDateTime} max={maxDateTime} value={endDate} onChange={(event) => setEndDate(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal focus:border-teal-600" />
        </label>
        {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800" role="alert">{error}</p>}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" disabled={saving} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving || !availableUnits.length}>{saving ? "Submitting…" : "Confirm reservation"}</Button>
        </div>
      </form>
    </ModalShell>
  );
}
