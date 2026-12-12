import { useCallback, useEffect, useState } from "react";
import { Button, DashboardShell, Icon } from "../components/ui";
import { useToast } from "../components/ToastContext";
import AddEquipmentModal from "../components/admin/AddEquipmentModal";
import AdminReservationsTable from "../components/admin/AdminReservationsTable";
import EquipmentManagementTable from "../components/admin/EquipmentManagementTable";
import ConfirmationModal from "../components/design-system/ConfirmationModal";
import { createEquipmentBatch, deleteEquipment, fetchEquipment, updateEquipment } from "../data/equipmentApi";
import { fetchAvailableEquipmentIds } from "../data/reservationApi";
import type { Equipment, EquipmentInput } from "../data/equipment";

type AdminView = "inventory" | "reservations";
function deleteErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "Could not delete this equipment record.";
  const isGenericConflict = /^(conflict|request failed \(409\))$/i.test(message.trim());
  const isReservationConflict = /reservation|borrow history|conflict|409/i.test(message);
  if (!isReservationConflict) return message;

  const reason = isGenericConflict
    ? "Equipment cannot be deleted while reservation records reference it."
    : message;
  return `${reason} Update the status to OUT OF STOCK to move it to the end of the user catalog and prevent users from interacting with it.`;
}

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}
function Metric({ label, value }: { label: string; value: number }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm font-semibold text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{value}</p></div>;
}

export default function Administration() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [availableTodayIds, setAvailableTodayIds] = useState<string[]>([]);
  const [view, setView] = useState<AdminView>("inventory");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<Equipment | undefined>();
  const [deleting, setDeleting] = useState<Equipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingDelete, setSavingDelete] = useState(false);
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const notify = useToast();
  const today = localDateString();

  const loadEquipment = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [equipment, availableIds] = await Promise.all([
        fetchEquipment(),
        fetchAvailableEquipmentIds(today, today),
      ]);
      setItems(equipment);
      setAvailableTodayIds(availableIds);
    }
    catch (loadError) { setError(loadError instanceof Error ? loadError.message : "Could not load equipment."); }
    finally { setLoading(false); }
  }, [today]);
  useEffect(() => {
    queueMicrotask(() => { void loadEquipment(); });
  }, [loadEquipment]);
  useEffect(() => {
    let active = true;
    const refreshAvailability = () => {
      fetchAvailableEquipmentIds(today, today)
        .then((ids) => { if (active) setAvailableTodayIds(ids); })
        .catch(() => undefined);
    };
    const timer = window.setInterval(refreshAvailability, 60_000);
    window.addEventListener("focus", refreshAvailability);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshAvailability);
    };
  }, [today]);

  async function saveEquipment(input: EquipmentInput, quantity: number) {
    if (editing) {
      const saved = await updateEquipment(editing.id, input);
      setItems((current) => current.map((item) => item.id === saved.id ? saved : item));
      notify("Equipment unit updated.");
    } else {
      const created = await createEquipmentBatch({ ...input, quantity });
      setItems((current) => [...created, ...current]);
      notify(created.length + " equipment " + (created.length === 1 ? "unit" : "units") + " added.");
    }
    void loadEquipment();
    setIsFormOpen(false);
    setEditing(undefined);
  }

  async function confirmDelete() {
    if (!deleting) return;
    setSavingDelete(true);
    setDeleteError("");
    try {
      await deleteEquipment(deleting.id);
      setItems((current) => current.filter((item) => item.id !== deleting.id));
      setAvailableTodayIds((current) => current.filter((id) => id !== deleting.id));
      setDeleting(null);
      notify("Equipment deleted.");
    } catch (deleteFailure) {
      setDeleteError(deleteErrorMessage(deleteFailure));
    } finally { setSavingDelete(false); }
  }

  return (
    <DashboardShell admin>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><div className="mb-2 flex items-center gap-2"><span className="rounded-md bg-teal-100 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-teal-800">Admin</span><span className="text-xs text-slate-500">Inventory and returns</span></div><h1 className="text-3xl font-bold tracking-tight text-slate-950">Equipment management</h1><p className="mt-2 text-sm text-slate-500">Track stock, add equipment and review reservations as items are returned.</p></div>
        {view === "inventory" && <Button onClick={() => { setEditing(undefined); setIsFormOpen(true); }}><Icon name="plus" /> Add equipment</Button>}
      </div>
      <div className="mb-5 flex gap-2" role="tablist" aria-label="Admin sections">
        <button role="tab" aria-selected={view === "inventory"} onClick={() => { setView("inventory"); void loadEquipment(); }} className={"rounded-xl px-4 py-2 text-sm font-bold " + (view === "inventory" ? "bg-slate-950 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200")}>Equipment inventory</button>
        <button role="tab" aria-selected={view === "reservations"} onClick={() => setView("reservations")} className={"rounded-xl px-4 py-2 text-sm font-bold " + (view === "reservations" ? "bg-slate-950 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200")}>Reservations and returns</button>
      </div>
      {view === "reservations" ? <AdminReservationsTable /> : error ? (
        <div className="mt-5 flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-800" role="alert"><span>{error}</span><Button variant="secondary" onClick={() => void loadEquipment()}>Retry</Button></div>
      ) : loading ? (
        <div className="mt-5 grid min-h-48 place-items-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500">Loading equipment…</div>
      ) : (
        <><div className="grid gap-4 sm:grid-cols-3"><Metric label="Equipment records" value={items.length} /><Metric label="Available today" value={availableTodayIds.length} /><Metric label="Unavailable today" value={Math.max(0, items.length - availableTodayIds.length)} /></div><EquipmentManagementTable items={items} availableEquipmentIds={new Set(availableTodayIds)} onEdit={(item) => { setEditing(item); setIsFormOpen(true); }} onDelete={(item) => { setDeleteError(""); setDeleting(item); }} /></>
      )}
      {isFormOpen && <AddEquipmentModal item={editing} onClose={() => { setIsFormOpen(false); setEditing(undefined); }} onSave={saveEquipment} />}
      {deleting && <ConfirmationModal title="Delete equipment?" eyebrow="Inventory management" confirmLabel={savingDelete ? "Deleting…" : "Delete equipment"} cancelLabel="Cancel" destructive onClose={() => { if (!savingDelete) setDeleting(null); }} onConfirm={() => void confirmDelete()}><p className="text-sm leading-6 text-slate-600">Delete <strong>{deleting.name}</strong> from the inventory database? This cannot be undone.</p>{deleteError && <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800" role="alert">{deleteError}</p>}</ConfirmationModal>}
    </DashboardShell>
  );
}
