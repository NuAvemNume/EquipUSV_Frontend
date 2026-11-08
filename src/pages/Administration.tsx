import { useState } from "react";
import { Button, DashboardShell, Icon } from "../components/ui";
import { useToast } from "../components/ToastContext";
import AddEquipmentModal from "../components/admin/AddEquipmentModal";
import CheckInOutView from "../components/admin/CheckInOutView";
import DamageReportModal from "../components/admin/DamageReportModal";
import EquipmentManagementTable from "../components/admin/EquipmentManagementTable";
import GeneralHistoryView from "../components/admin/GeneralHistoryView";
import UserReportsView from "../components/admin/UserReportsView";
import { equipment as initialEquipment, type Equipment } from "../data/equipment";

type AdminTab = "inventory" | "rentals" | "reports";
type AdminDialog = "equipment" | "damage" | null;

interface MetricProps {
  label: string;
  value: string;
  note: string;
  tone: "teal" | "blue" | "amber" | "rose";
}

function Metric({ label, value, note, tone }: MetricProps) {
  const iconTone = { teal: "bg-teal-50 text-teal-700", blue: "bg-blue-50 text-blue-700", amber: "bg-amber-50 text-amber-700", rose: "bg-rose-50 text-rose-700" };
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between"><div><p className="text-sm font-semibold text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{value}</p></div><span className={`rounded-xl p-2.5 ${iconTone[tone]}`}><Icon name="box" /></span></div><p className={`mt-4 text-xs font-semibold ${tone === "rose" ? "text-rose-600" : "text-slate-400"}`}>{note}</p></div>;
}

export default function Administration() {
  const [tab, setTab] = useState<AdminTab>("inventory");
  const [dialog, setDialog] = useState<AdminDialog>(null);
  const [items, setItems] = useState(initialEquipment);
  const notify = useToast();

  function addEquipment(item: Equipment) {
    setItems((current) => [item, ...current]);
    setDialog(null);
    notify("Equipment record saved successfully.");
  }

  function markForMaintenance(assetId: string) {
    setItems((current) => current.map((item) => item.assetId === assetId ? { ...item, status: "Maintenance" } : item));
    const item = items.find((equipmentItem) => equipmentItem.assetId === assetId);
    notify(`${item?.name ?? "Equipment"} marked for maintenance.`);
  }

  return (
    <DashboardShell admin>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><div className="mb-2 flex items-center gap-2"><span className="rounded-md bg-teal-100 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-teal-800">Admin workspace</span><span className="text-xs text-slate-500">Inventory control</span></div><h1 className="text-3xl font-bold tracking-tight text-slate-950">Operations overview</h1></div>
        <Button onClick={() => setDialog("equipment")}><Icon name="plus" /> Add equipment</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Total stock" value={`${248 + items.length - initialEquipment.length}`} note="+12 this month" tone="teal" />
        <Metric label="Items in use" value="64" note="26% utilization" tone="blue" />
        <Metric label="In maintenance" value="9" note="3 due today" tone="amber" />
        <Metric label="Broken / damaged" value="4" note="Requires action" tone="rose" />
      </div>

      <div className="mt-8 flex gap-6 overflow-x-auto border-b border-slate-300">
        {([["inventory", "Equipment"], ["rentals", "Active rentals"], ["reports", "Reports & delays"]] as const).map(([key, label]) => <button key={key} onClick={() => setTab(key)} className={`shrink-0 border-b-2 px-1 pb-3 text-sm font-bold ${tab === key ? "border-teal-700 text-slate-950" : "border-transparent text-slate-500"}`}>{label}</button>)}
      </div>

      {tab === "inventory" && <EquipmentManagementTable items={items} onEdit={() => setDialog("equipment")} onMaintenance={markForMaintenance} />}
      {tab === "rentals" && <CheckInOutView onDamageReport={() => setDialog("damage")} onReturnConfirmed={() => notify("Check-in complete. Item is now available.")} />}
      {tab === "reports" && <><UserReportsView onContact={(name) => notify(`Reminder sent to ${name}.`)} /><GeneralHistoryView /></>}

      {dialog === "equipment" && <AddEquipmentModal onClose={() => setDialog(null)} onSave={addEquipment} />}
      {dialog === "damage" && <DamageReportModal onClose={() => setDialog(null)} onConfirm={() => { setDialog(null); notify("Damage report created and fee workflow started."); }} />}
    </DashboardShell>
  );
}
