import { useState } from "react";
import { Button, Icon, ModalShell, Status } from "../ui";
import { equipment } from "../../data/equipment";

interface CheckInOutViewProps {
  onDamageReport: () => void;
  onReturnConfirmed: () => void;
}

const activeRentals = [
  ["Alex Morgan", "Sony Alpha A7 IV", "Today, 17:00", "On time"],
  ["Jamie Lee", "RØDE Podcast Studio", "Today, 14:00", "Overdue"],
  ["Taylor Kim", "MacBook Pro 14″", "Nov 27, 12:00", "On time"],
];

function InspectionModal({ onClose, onConfirm, onDamage }: { onClose: () => void; onConfirm: () => void; onDamage: () => void }) {
  const [condition, setCondition] = useState<"ok" | "damage">("ok");
  return (
    <ModalShell title="Return & inspection" eyebrow="Check-in · CAM-042" onClose={onClose}>
      <div className="p-6">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4"><img src={equipment[0].image} className="size-14 rounded-lg object-cover" alt="" /><div><p className="font-bold text-slate-950">Sony Alpha A7 IV</p><p className="text-xs text-slate-500">Rented by Alex Morgan · Due today</p></div></div>
        <p className="mt-6 text-sm font-bold text-slate-900">Inspection outcome</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <button onClick={() => setCondition("ok")} className={`rounded-xl border p-4 text-left ${condition === "ok" ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/10" : "border-slate-200"}`}><span className="flex items-center gap-2 font-bold text-emerald-700"><Icon name="check" /> No defects</span><p className="mt-2 text-xs leading-5 text-slate-500">Confirm return, mark available, and email user.</p></button>
          <button onClick={() => setCondition("damage")} className={`rounded-xl border p-4 text-left ${condition === "damage" ? "border-rose-500 bg-rose-50 ring-2 ring-rose-500/10" : "border-slate-200"}`}><span className="flex items-center gap-2 font-bold text-rose-700"><Icon name="alert" /> Defective / damaged</span><p className="mt-2 text-xs leading-5 text-slate-500">Document damage and start fee workflow.</p></button>
        </div>
        <label className="mt-5 block text-sm font-semibold text-slate-700">Inspection notes<textarea rows={3} className="mt-2 w-full resize-none rounded-xl border border-slate-200 p-3 font-normal outline-none focus:border-teal-600" placeholder="Accessories checked, condition notes…" /></label>
        <div className="mt-6 flex justify-end gap-3"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button variant={condition === "damage" ? "danger" : "primary"} onClick={condition === "damage" ? onDamage : onConfirm}>{condition === "damage" ? "Open damage report" : "Confirm return"}</Button></div>
      </div>
    </ModalShell>
  );
}

export default function CheckInOutView({ onDamageReport, onReturnConfirmed }: CheckInOutViewProps) {
  const [showInspection, setShowInspection] = useState(false);
  return (
    <>
      <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-190 text-left text-sm"><thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500"><tr><th className="p-4">Borrower</th><th className="p-4">Equipment</th><th className="p-4">Due</th><th className="p-4">Health</th><th className="p-4 text-right">Action</th></tr></thead>
          <tbody className="divide-y divide-slate-100">{activeRentals.map(([borrower, item, due, status]) => <tr key={borrower}><td className="p-4"><p className="font-bold text-slate-900">{borrower}</p><p className="text-xs text-slate-400">student@usv.ro</p></td><td className="p-4 font-medium">{item}</td><td className="p-4 text-slate-500">{due}</td><td className="p-4"><Status value={status} /></td><td className="p-4 text-right"><Button variant="secondary" onClick={() => setShowInspection(true)}>Verify / check in</Button></td></tr>)}</tbody>
        </table>
      </div>
      {showInspection && <InspectionModal onClose={() => setShowInspection(false)} onConfirm={() => { setShowInspection(false); onReturnConfirmed(); }} onDamage={() => { setShowInspection(false); onDamageReport(); }} />}
    </>
  );
}
