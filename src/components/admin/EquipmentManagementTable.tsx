import { useMemo, useState } from "react";
import type { Equipment } from "../../data/equipment";
import { formatEquipmentValue } from "../../data/equipment";
import { Button, Icon, Status } from "../ui";

interface EquipmentManagementTableProps {
  items: Equipment[];
  onEdit: (item: Equipment) => void;
  onDelete: (item: Equipment) => void;
}

export default function EquipmentManagementTable({ items, onEdit, onDelete }: EquipmentManagementTableProps) {
  const [query, setQuery] = useState("");
  const filteredItems = useMemo(() => items.filter((item) => `${item.name} ${item.id} ${item.category} ${item.description ?? ""}`.toLowerCase().includes(query.toLowerCase())), [items, query]);

  function exportCsv() {
    const rows = [["ID", "Name", "Description", "Category", "Status"], ...filteredItems.map((item) => [item.id, item.name, item.description ?? "", item.category, item.status])];
    const csv = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "equipusv-equipment.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
        <label className="relative"><Icon name="search" className="absolute left-3 top-2.5 size-4 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search equipment…" className="w-64 rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-teal-600" /></label>
        <Button variant="secondary" onClick={exportCsv}>Export CSV</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-220 text-left text-sm">
          <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500"><tr><th className="p-4">Equipment</th><th className="p-4">Category</th><th className="p-4">Status</th><th className="p-4">Description</th><th className="p-4 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {filteredItems.map((item) => <tr key={item.id} className="hover:bg-slate-50/80">
              <td className="p-4"><p className="font-bold text-slate-900">{item.name}</p><p className="mt-1 text-xs text-slate-400" title={item.id}>{item.id.slice(0, 8)}</p></td>
              <td className="p-4 text-slate-500">{formatEquipmentValue(item.category)}</td>
              <td className="p-4"><Status value={formatEquipmentValue(item.status)} /></td>
              <td className="max-w-80 p-4 text-slate-500">{item.description || "—"}</td>
              <td className="p-4 text-right"><div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => onEdit(item)}>Edit</Button><Button variant="danger" onClick={() => onDelete(item)}>Delete</Button></div></td>
            </tr>)}
            {!filteredItems.length && <tr><td colSpan={5} className="p-8 text-center text-sm text-slate-500">{items.length ? "No matching equipment records." : "The database has no equipment records yet."}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
