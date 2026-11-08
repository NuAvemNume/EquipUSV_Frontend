import { equipment } from "../../data/equipment";
import { Button, Status } from "../ui";

interface UserReservationListProps {
  onManage: () => void;
  onReturnDetails: () => void;
}

function ReservationCard({ item, status, meta, alert = false, action, onAction }: { item: (typeof equipment)[number]; status: string; meta: string; alert?: boolean; action: string; onAction: () => void }) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
      <img src={item.image} alt="" className="h-24 w-full rounded-xl object-cover sm:w-32" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2"><Status value={status} />{alert && <span className="text-xs font-semibold text-rose-600">Due in 4h</span>}</div>
        <h3 className="mt-2 font-bold text-slate-950">{item.name}</h3>
        <p className="mt-1 text-sm text-slate-500">{meta}</p>
        <p className="mt-1 text-xs text-slate-400">Pickup: Media Lab A · {item.assetId}</p>
      </div>
      <Button variant="secondary" onClick={onAction}>{action}</Button>
    </article>
  );
}

export default function UserReservationList({ onManage, onReturnDetails }: UserReservationListProps) {
  return (
    <div className="grid gap-6 xl:grid-cols-[1.3fr_.7fr]">
      <div className="space-y-5">
        <div className="flex items-center gap-3"><h2 className="text-lg font-bold text-slate-950">Active rentals</h2><span className="grid size-6 place-items-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">1</span></div>
        <ReservationCard item={equipment[0]} status="Active" meta="Due today · 17:00" alert action="Return details" onAction={onReturnDetails} />
        <div className="flex items-center gap-3"><h2 className="text-lg font-bold text-slate-950">Upcoming bookings</h2><span className="grid size-6 place-items-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">2</span></div>
        <ReservationCard item={equipment[4]} status="Upcoming" meta="Nov 11, 09:00 → Nov 15, 17:00" action="Manage" onAction={onManage} />
        <ReservationCard item={equipment[2]} status="Upcoming" meta="Nov 20, 10:00 → Nov 22, 16:00" action="Manage" onAction={onManage} />
      </div>
      <aside className="h-fit rounded-2xl bg-slate-950 p-6 text-white">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-300">Next action</p>
        <h2 className="mt-3 text-xl font-bold">Sony Alpha A7 IV is due today</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">Return it to Media Lab A before 17:00. Bring your university ID.</p>
        <div className="mt-6 rounded-xl bg-white/10 p-4"><p className="text-xs text-slate-400">Return location</p><p className="mt-1 text-sm font-semibold">Building C · Room 204</p><p className="mt-1 text-xs text-slate-400">Open until 18:00</p></div>
      </aside>
    </div>
  );
}
