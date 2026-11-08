import { Icon } from "../ui";
import OverdueUserList from "./OverdueUserList";

interface UserReportsViewProps {
  onContact: (name: string) => void;
}

const utilization = [["Cameras", "82%"], ["Audio", "67%"], ["Computing", "74%"], ["Presentation", "41%"]];

export default function UserReportsView({ onContact }: UserReportsViewProps) {
  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between"><div><p className="text-sm font-bold text-slate-900">Equipment utilization</p><p className="mt-1 text-xs text-slate-500">Last 30 days by category</p></div><Icon name="chart" className="text-teal-700" /></div>
        <div className="mt-8 space-y-5">{utilization.map(([label, value]) => <div key={label}><div className="mb-2 flex justify-between text-sm"><span className="font-semibold">{label}</span><span>{value}</span></div><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-teal-600" style={{ width: value }} /></div></div>)}</div>
      </div>
      <OverdueUserList onContact={onContact} />
    </div>
  );
}
