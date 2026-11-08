import { useState, type FormEvent } from "react";
import { Button, Field, ModalShell } from "../ui";
import type { Equipment, EquipmentStatus } from "../../data/equipment";

interface AddEquipmentModalProps {
  onClose: () => void;
  onSave: (item: Equipment) => void;
}

export default function AddEquipmentModal({ onClose, onSave }: AddEquipmentModalProps) {
  const [status, setStatus] = useState<EquipmentStatus>("Available");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSave({
      name: String(formData.get("name") ?? "New equipment"),
      category: String(formData.get("category") ?? "Cameras"),
      status,
      assetId: String(formData.get("assetId") ?? "NEW-000").toUpperCase(),
      maxBookingDays: Number(formData.get("maxBookingDays") ?? 7),
      image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
    });
  }

  return (
    <ModalShell title="Equipment record" eyebrow="Inventory management" onClose={onClose}>
      <form onSubmit={handleSubmit} className="grid gap-4 p-6 sm:grid-cols-2">
        <div className="sm:col-span-2"><Field label="Equipment name" name="name" placeholder="e.g. Sony Alpha A7 IV" required /></div>
        <label className="text-sm font-semibold text-slate-700">Category<select name="category" className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 font-normal"><option>Cameras</option><option>Audio</option><option>Video</option><option>Computing</option><option>Presentation</option></select></label>
        <Field label="Asset ID" name="assetId" placeholder="CAM-000" required />
        <Field label="Stock quantity" name="quantity" type="number" defaultValue="1" min="1" />
        <Field label="Maximum booking (days)" name="maxBookingDays" type="number" defaultValue="7" min="1" required />
        <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2"><p className="text-sm font-bold">Initial state</p>
          <label className="mt-3 flex items-center gap-2 text-sm text-slate-600"><input type="radio" checked={status === "Available"} onChange={() => setStatus("Available")} className="accent-teal-700" />Available for reservations</label>
          <label className="mt-2 flex items-center gap-2 text-sm text-slate-600"><input type="radio" checked={status === "Maintenance"} onChange={() => setStatus("Maintenance")} className="accent-teal-700" />Maintenance / unavailable</label>
        </div>
        <div className="flex justify-end gap-3 sm:col-span-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit">Save equipment</Button></div>
      </form>
    </ModalShell>
  );
}
