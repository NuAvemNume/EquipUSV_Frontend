import { useMemo, useState } from "react";
import type { Equipment } from "../../data/equipment";
import { Button, Icon, Status } from "../ui";

interface EquipmentManagementTableProps {
  items: Equipment[];
  onEdit: () => void;
  onMaintenance: (assetId: string) => void;
}

export default function EquipmentManagementTable({ items, onEdit, onMaintenance }: EquipmentManagementTableProps) {
  const [query, setQuery] = useState("");
  const filteredItems = useMemo(() => items.filter((item) => `${item.name} ${item.assetId} ${item.category}`.toLowerCase().includes(query.toLowerCase())), [items, query]);

  function exportCsv() {
    const rows = [["Asset", "Asset ID", "Category", "Status", "Max booking days"], ...filteredItems.map((item) => [item.name, item.assetId, item.category, item.status, String(item.maxBookingDays)])];
    const csv = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "equipusv-inventory.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
        <label className="relative"><Icon name="search" className="absolute left-3 top-2.5 size-4 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search asset or ID…" className="w-64 rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-teal-600" /></label>
        <Button variant="secondary" onClick={exportCsv}>Export CSV</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-200 text-left text-sm">
          <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500"><tr><th className="p-4">Asset</th><th className="p-4">Category</th><th className="p-4">Status</th><th className="p-4">Bookings</th><th className="p-4">Last serviced</th><th className="p-4 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {filteredItems.map((item) => <tr key={item.assetId} className="hover:bg-slate-50/80">
              <td className="p-4"><div className="flex items-center gap-3"><img src={item.image} className="size-10 rounded-lg object-cover" alt="" /><div><p className="font-bold text-slate-900">{item.name}</p><p className="text-xs text-slate-400">{item.assetId}</p></div></div></td>
              <td className="p-4 text-slate-500">{item.category}</td><td className="p-4"><Status value={item.status} /></td><td className="p-4 text-slate-600">{Math.floor(item.maxBookingDays * 4.7)}</td><td className="p-4 text-slate-500">Oct 18, 2026</td>
              <td className="p-4 text-right"><div className="flex justify-end gap-1"><button onClick={onEdit} className="rounded-lg px-3 py-2 text-xs font-bold text-teal-700 hover:bg-teal-50">Edit</button><button onClick={() => onMaintenance(item.assetId)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-900" aria-label={`Mark ${item.name} for maintenance`}><Icon name="more" /></button></div></td>
            </tr>)}
            {!filteredItems.length && <tr><td colSpan={6} className="p-8 text-center text-sm text-slate-500">No matching equipment records.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
