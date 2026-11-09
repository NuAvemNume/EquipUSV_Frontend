import { useState, type FormEvent } from "react";
import { Button, Field, ModalShell } from "../ui";
import { equipmentCategories, equipmentStatuses, formatEquipmentValue, type Equipment, type EquipmentInput } from "../../data/equipment";

interface AddEquipmentModalProps {
  item?: Equipment;
  onClose: () => void;
  onSave: (item: EquipmentInput) => Promise<void>;
}

export default function AddEquipmentModal({ item, onClose, onSave }: AddEquipmentModalProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const formData = new FormData(event.currentTarget);
    const equipment: EquipmentInput = {
      name: String(formData.get("name") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim() || null,
      category: String(formData.get("category") ?? "OTHER") as EquipmentInput["category"],
      status: String(formData.get("status") ?? "AVAILABLE") as EquipmentInput["status"],
    };

    try {
      await onSave(equipment);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this equipment record.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell title={item ? "Edit equipment" : "Add equipment"} eyebrow="Inventory management" onClose={onClose}>
      <form onSubmit={handleSubmit} className="grid gap-4 p-6">
        <Field label="Equipment name" name="name" placeholder="Name stored in the inventory" defaultValue={item?.name ?? ""} minLength={2} maxLength={100} required />
        <label className="block text-sm font-semibold text-slate-700">
          Description
          <textarea name="description" rows={4} maxLength={1000} defaultValue={item?.description ?? ""} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal outline-none focus:border-teal-600" placeholder="Optional equipment details" />
        </label>
        <label className="block text-sm font-semibold text-slate-700">Category
          <select name="category" defaultValue={item?.category ?? "OTHER"} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal">
            {equipmentCategories.map((category) => <option key={category} value={category}>{formatEquipmentValue(category)}</option>)}
          </select>
        </label>
        <label className="block text-sm font-semibold text-slate-700">Status
          <select name="status" defaultValue={item?.status ?? "AVAILABLE"} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal">
            {equipmentStatuses.map((status) => <option key={status} value={status}>{formatEquipmentValue(status)}</option>)}
          </select>
        </label>
        {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800" role="alert">{error}</p>}
        <div className="mt-2 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : item ? "Save changes" : "Create equipment"}</Button>
        </div>
      </form>
    </ModalShell>
  );
}
