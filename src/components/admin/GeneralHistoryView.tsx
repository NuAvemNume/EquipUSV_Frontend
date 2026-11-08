const history = [
  { activity: "Sony Alpha A7 IV returned", owner: "Alex Morgan", time: "Today · 10:42", result: "Checked in" },
  { activity: "Epson Projector 4K added", owner: "Admin team", time: "Yesterday · 15:10", result: "Available" },
  { activity: "DJI Ronin RS 3 flagged", owner: "Admin team", time: "Nov 05 · 11:28", result: "Maintenance" },
];

export default function GeneralHistoryView() {
  return (
    <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 p-5"><h2 className="font-bold text-slate-950">Recent activity</h2><p className="mt-1 text-xs text-slate-500">Latest inventory and rental events</p></div>
      <div className="overflow-x-auto"><table className="w-full min-w-140 text-left text-sm"><thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500"><tr><th className="p-4">Activity</th><th className="p-4">User</th><th className="p-4">Time</th><th className="p-4">Result</th></tr></thead><tbody className="divide-y divide-slate-100">{history.map((row) => <tr key={row.activity}><td className="p-4 font-semibold text-slate-900">{row.activity}</td><td className="p-4 text-slate-500">{row.owner}</td><td className="p-4 text-slate-500">{row.time}</td><td className="p-4 text-slate-600">{row.result}</td></tr>)}</tbody></table></div>
    </section>
  );
}
