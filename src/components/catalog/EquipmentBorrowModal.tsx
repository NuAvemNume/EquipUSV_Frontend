import { useState, type FormEvent } from "react";
import type { Equipment } from "../../data/equipment";
import { borrowingAgreementVersion, type BorrowingRecord } from "../../data/borrowing";
import { Button, Icon, ModalShell } from "../ui";

interface EquipmentBorrowModalProps {
  item: Equipment;
  onClose: () => void;
  onBorrow: (record: BorrowingRecord) => Promise<void>;
}

function createRecordId() {
  return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function EquipmentBorrowModal({ item, onClose, onBorrow }: EquipmentBorrowModalProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [borrowDays, setBorrowDays] = useState(1);
  const [openedAt] = useState(() => Date.now());
  const estimatedDueAt = new Date(openedAt + borrowDays * 24 * 60 * 60 * 1000);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const selectedBorrowDays = Number(formData.get("borrowDays"));
    const agreementAccepted = formData.get("agreement") === "on";
    const now = new Date();

    if (!agreementAccepted) {
      setError("Accept the responsibility and privacy notice before borrowing.");
      return;
    }
    if (!Number.isInteger(selectedBorrowDays) || selectedBorrowDays < 1 || selectedBorrowDays > item.maxBorrowDays) {
      setError(`Choose a borrowing period between 1 and ${item.maxBorrowDays} days.`);
      return;
    }

    const borrowedAt = now.toISOString();
    const dueAt = new Date(now.getTime() + selectedBorrowDays * 24 * 60 * 60 * 1000);
    const record: BorrowingRecord = {
      id: createRecordId(),
      equipmentId: item.id,
      equipmentName: item.name,
      equipmentCategory: item.category,
      borrowedAt,
      dueAt: dueAt.toISOString(),
      acknowledgedAt: borrowedAt,
      agreementVersion: borrowingAgreementVersion,
      returnedAt: null,
    };

    setSaving(true);
    try {
      await onBorrow(record);
    } catch (borrowError) {
      setError(borrowError instanceof Error ? borrowError.message : "Could not complete this borrowing.");
      setSaving(false);
    }
  }

  return (
    <ModalShell title={`Borrow ${item.name}`} eyebrow="Equipment responsibility agreement" onClose={() => { if (!saving) onClose(); }}>
      <form onSubmit={(event) => void handleSubmit(event)} className="grid gap-5 p-6">
        <div className="flex items-start gap-3 rounded-xl bg-teal-50 p-4 text-sm text-teal-900">
          <Icon name="box" className="mt-0.5 size-5 shrink-0" />
          <p><strong>{item.name}</strong> is available to borrow. The loan starts when you confirm. Choose a period from 1 to {item.maxBorrowDays} {item.maxBorrowDays === 1 ? "day" : "days"}.</p>
        </div>

        <label className="block text-sm font-semibold text-slate-700">
          Borrowing period
          <select name="borrowDays" value={borrowDays} onChange={(event) => setBorrowDays(Number(event.target.value))} required className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal outline-none focus:border-teal-600">
            {Array.from({ length: item.maxBorrowDays }, (_, index) => index + 1).map((days) => (
              <option key={days} value={days}>{days} {days === 1 ? "day" : "days"}</option>
            ))}
          </select>
          <span className="mt-1 block text-xs font-normal text-slate-500">Return by {estimatedDueAt.toLocaleString()} · maximum {item.maxBorrowDays} {item.maxBorrowDays === 1 ? "day" : "days"}</span>
        </label>

        <fieldset className="rounded-xl border border-slate-200 p-4">
          <legend className="px-1 text-sm font-bold text-slate-900">Privacy notice & equipment responsibility</legend>
          <p className="text-xs leading-5 text-slate-600">This prototype stores the equipment, loan dates, agreement version, and acceptance time in this browser so the reservation can be shown here. It does not collect your name or send reservation details to the backend. Clearing this site’s browser data removes these local records.</p>
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-600">
            <input name="agreement" type="checkbox" required className="mt-1 size-4 shrink-0 accent-teal-700" />
            <span>I acknowledge that the equipment is assigned to me for the selected borrowing period. I accept full responsibility for any damage to, loss of, or theft of the equipment while it is in my care. I will return it by the agreed end date and promptly report any damage, loss, or theft.</span>
          </label>
          <p className="mt-3 pl-7 text-xs leading-5 text-slate-500">Checking this box records your acceptance of the equipment responsibility agreement.</p>
        </fieldset>

        {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800" role="alert">{error}</p>}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" disabled={saving} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Confirm & accept responsibility"}</Button>
        </div>
      </form>
    </ModalShell>
  );
}
