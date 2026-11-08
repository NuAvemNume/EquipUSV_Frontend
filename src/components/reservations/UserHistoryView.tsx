import { Status } from "../ui";

const pastReservations = [
  { name: "Zoom H6 Recorder", dates: "Oct 12–14, 2026" },
  { name: "Nikon Z6 II", dates: "Sep 02–08, 2026" },
  { name: "Dell Precision 5680", dates: "Aug 14–21, 2026" },
];

export default function UserHistoryView() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-162.5 text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr><th className="p-4">Equipment</th><th className="p-4">Rental period</th><th className="p-4">Returned</th><th className="p-4">Status</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {pastReservations.map((item) => <tr key={item.name}><td className="p-4 font-semibold text-slate-900">{item.name}</td><td className="p-4 text-slate-500">{item.dates}</td><td className="p-4 text-slate-500">On time</td><td className="p-4"><Status value="Available" /></td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
