import { useState, type ChangeEvent, type FormEvent } from "react";
import { Button, Field, ModalShell } from "../ui";
import { equipmentCategories, equipmentStatuses, formatEquipmentValue, type Equipment, type EquipmentInput } from "../../data/equipment";

interface AddEquipmentModalProps {
  item?: Equipment;
  onClose: () => void;
  onSave: (item: EquipmentInput, quantity: number) => Promise<void>;
}

const maxPhotoFileSize = 8 * 1024 * 1024;
const maxPhotoDataLength = 2_000_000;

async function prepareImage(file: File) {
  if (file.size > maxPhotoFileSize) throw new Error("Choose an image smaller than 8 MB.");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Choose a JPEG, PNG, or WebP image.");
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not process this image.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const data = canvas.toDataURL("image/jpeg", 0.78);
  if (data.length > maxPhotoDataLength) throw new Error("The processed image is still too large. Choose a smaller image.");
  return data;
}

export default function AddEquipmentModal({ item, onClose, onSave }: AddEquipmentModalProps) {
  const [saving, setSaving] = useState(false);
  const [processingImage, setProcessingImage] = useState(false);
  const [error, setError] = useState("");
  const [imageData, setImageData] = useState<string | null>(item?.imageData ?? null);

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setError("");
    setProcessingImage(true);
    try {
      setImageData(await prepareImage(file));
    } catch (imageError) {
      setError(imageError instanceof Error ? imageError.message : "Could not process this image.");
      input.value = "";
    } finally {
      setProcessingImage(false);
    }
  }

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
      maxBorrowDays: Number(formData.get("maxBorrowDays") ?? 14),
      imageData,
    };
    const quantity = item ? 1 : Number(formData.get("quantity") ?? 1);

    try {
      await onSave(equipment, quantity);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this equipment record.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell title={item ? "Edit equipment unit" : "Add equipment units"} eyebrow="Inventory management" onClose={onClose}>
      <form onSubmit={handleSubmit} className="grid gap-4 p-6 sm:grid-cols-2">
        <div className="sm:col-span-2"><Field label="Equipment name / model" name="name" placeholder="e.g. Laptop Pro 14" defaultValue={item?.name ?? ""} minLength={2} maxLength={100} required /></div>
        {!item && <Field label="Number of units to add" name="quantity" type="number" defaultValue="1" min="1" max="100" required />}
        <label className="block text-sm font-semibold text-slate-700">Category
          <select name="category" defaultValue={item?.category ?? "OTHER"} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal">
            {equipmentCategories.map((category) => <option key={category} value={category}>{formatEquipmentValue(category)}</option>)}
          </select>
        </label>
        <label className="block text-sm font-semibold text-slate-700">Unit status
          <select name="status" defaultValue={item?.status ?? "AVAILABLE"} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal">
            {equipmentStatuses.map((status) => <option key={status} value={status}>{formatEquipmentValue(status)}</option>)}
          </select>
        </label>
        <label className="block text-sm font-semibold text-slate-700">Maximum borrow time
          <select name="maxBorrowDays" defaultValue={item?.maxBorrowDays ?? 14} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal">
            {Array.from({ length: 14 }, (_, index) => index + 1).map((days) => <option key={days} value={days}>{days} {days === 1 ? "day" : "days"}</option>)}
          </select>
        </label>
        <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">Description
          <textarea name="description" rows={3} maxLength={1000} defaultValue={item?.description ?? ""} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal outline-none focus:border-teal-600" placeholder="Optional equipment details" />
        </label>
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-slate-700">Product picture
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void handleImageChange(event)} className="mt-2 block w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-teal-50 file:px-3 file:py-2 file:font-semibold file:text-teal-800" />
          </label>
          {imageData && <div className="mt-3 flex items-center gap-3"><img src={imageData} alt="Equipment preview" className="size-20 rounded-xl border border-slate-200 object-cover" /><Button type="button" variant="secondary" onClick={() => setImageData(null)}>Remove picture</Button></div>}
          <p className="mt-2 text-xs text-slate-500">{processingImage ? "Resizing image…" : "The image is resized before it is stored with each equipment unit."}</p>
        </div>
        {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800 sm:col-span-2" role="alert">{error}</p>}
        <div className="mt-2 flex justify-end gap-3 sm:col-span-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving || processingImage}>Cancel</Button>
          <Button type="submit" disabled={saving || processingImage}>{processingImage ? "Processing image…" : saving ? "Saving…" : item ? "Save unit" : "Add units"}</Button>
        </div>
      </form>
    </ModalShell>
  );
}
