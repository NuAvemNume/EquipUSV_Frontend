import { Button } from "../ui";

interface OverdueUserListProps {
  onContact: (name: string) => void;
}

const overdueUsers = ["Jamie Lee · 3h overdue", "Chris Doe · 1 day overdue", "Sam Patel · 2 days overdue"];

export default function OverdueUserList({ onContact }: OverdueUserListProps) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-white p-6">
      <div className="flex items-center justify-between"><h2 className="font-bold text-slate-950">Overdue users</h2><span className="rounded-full bg-rose-100 px-2 py-1 text-xs font-bold text-rose-700">{overdueUsers.length} delays</span></div>
      <div className="mt-5 divide-y divide-slate-100">{overdueUsers.map((user, index) => { const [name] = user.split(" · "); return <div className="flex items-center justify-between gap-3 py-4" key={user}><div><p className="text-sm font-semibold">{user}</p><p className="text-xs text-slate-400">Reminder {index ? "sent" : "pending"}</p></div><Button variant="ghost" onClick={() => onContact(name)}>Contact</Button></div>; })}</div>
    </div>
  );
}
