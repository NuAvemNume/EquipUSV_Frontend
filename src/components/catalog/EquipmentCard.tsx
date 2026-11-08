import type { Equipment } from "../../data/equipment";
import { Button, Status } from "../ui";

interface EquipmentCardProps {
  item: Equipment;
  onSelect: (item: Equipment) => void;
  onReserve: (item: Equipment) => void;
}

export default function EquipmentCard({ item, onSelect, onReserve }: EquipmentCardProps) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <button className="relative block aspect-16/10 w-full overflow-hidden bg-slate-100 text-left" onClick={() => onSelect(item)} aria-label={`View ${item.name}`}>
        <img src={item.image} alt={item.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <span className="absolute left-3 top-3"><Status value={item.status} /></span>
        <span className="absolute bottom-3 right-3 rounded-lg bg-slate-950/75 px-2 py-1 text-[10px] font-bold text-white backdrop-blur">{item.assetId}</span>
      </button>
      <div className="p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">{item.category}</p>
        <h2 className="mt-1 text-lg font-bold text-slate-950">{item.name}</h2>
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
          <div><p className="text-[11px] text-slate-400">Max. duration</p><p className="text-sm font-bold text-slate-700">Up to {item.maxBookingDays} days</p></div>
          <Button disabled={item.status !== "Available"} onClick={() => onReserve(item)}>Reserve</Button>
        </div>
      </div>
    </article>
  );
}
