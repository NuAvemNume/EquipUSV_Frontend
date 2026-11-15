import { useMemo, useState } from "react";
import type { Equipment } from "../../data/equipment";
import { formatEquipmentValue } from "../../data/equipment";
import { Button, Icon, Status } from "../ui";

interface EquipmentManagementTableProps {
  items: Equipment[];
  availableEquipmentIds: ReadonlySet<string>;
  onEdit: (item: Equipment) => void;
  onDelete: (item: Equipment) => void;
}

export default function EquipmentManagementTable({ items, availableEquipmentIds, onEdit, onDelete }: EquipmentManagementTableProps) {
  const [query, setQuery] = useState("");
  const filteredItems = useMemo(() => items.filter((item) => `${item.name} ${item.id} ${item.category} ${item.description ?? ""}`.toLowerCase().includes(query.toLowerCase())), [items, query]);

  function displayStatus(item: Equipment) {
    return item.status === "AVAILABLE" && !availableEquipmentIds.has(item.id)
      ? "BORROWED"
      : item.status;
  }

  function exportCsv() {
    const rows = [["ID", "Name", "Description", "Category", "Status", "Maximum borrow days"], ...filteredItems.map((item) => [item.id, item.name, item.description ?? "", item.category, displayStatus(item), String(item.maxBorrowDays)])];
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
        <label className="relative"><Icon name="search" className="absolute left-3 top-2.5 size-4 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search equipment or ID…" className="w-64 rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-teal-600" /></label>
        <Button variant="secondary" onClick={exportCsv}>Export CSV</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-left text-sm">
          <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500"><tr><th className="p-4">Equipment unit</th><th className="p-4">ID</th><th className="p-4">Category</th><th className="p-4">Status</th><th className="p-4">Max borrow</th><th className="p-4">Description</th><th className="p-4 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {filteredItems.map((item) => <tr key={item.id} className="hover:bg-slate-50/80">
              <td className="p-4"><div className="flex items-center gap-3">{item.imageData ? <img src={item.imageData} alt="" className="size-12 rounded-lg object-cover" /> : <span className="grid size-12 place-items-center rounded-lg bg-slate-100 text-slate-400"><Icon name="box" /></span>}<p className="font-bold text-slate-900">{item.name}</p></div></td>
              <td className="max-w-52 break-all p-4 font-mono text-xs text-slate-500">{item.id}</td>
              <td className="p-4 text-slate-500">{formatEquipmentValue(item.category)}</td>
              <td className="p-4"><Status value={formatEquipmentValue(displayStatus(item))} /></td>
              <td className="p-4 text-slate-600">{item.maxBorrowDays} {item.maxBorrowDays === 1 ? "day" : "days"}</td>
              <td className="max-w-72 p-4 text-slate-500">{item.description || "—"}</td>
              <td className="p-4 text-right"><div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => onEdit(item)}>Edit</Button><Button variant="danger" onClick={() => onDelete(item)}>Delete</Button></div></td>
            </tr>)}
            {!filteredItems.length && <tr><td colSpan={7} className="p-8 text-center text-sm text-slate-500">{items.length ? "No matching equipment records." : "The database has no equipment records yet."}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
