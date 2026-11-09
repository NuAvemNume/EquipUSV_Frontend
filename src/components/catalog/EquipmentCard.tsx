import type { Equipment } from "../../data/equipment";
import { formatEquipmentValue } from "../../data/equipment";
import { Icon, Status } from "../ui";

interface EquipmentCardProps {
  item: Equipment;
  onSelect: (item: Equipment) => void;
}

export default function EquipmentCard({ item, onSelect }: EquipmentCardProps) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <button className="relative grid aspect-16/10 w-full place-items-center overflow-hidden bg-linear-to-br from-slate-100 to-teal-50 text-slate-400 transition group-hover:text-teal-700" onClick={() => onSelect(item)} aria-label={`View ${item.name}`}>
        <Icon name="box" className="size-14 stroke-1" />
        <span className="absolute left-3 top-3"><Status value={formatEquipmentValue(item.status)} /></span>
      </button>
      <div className="p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">{formatEquipmentValue(item.category)}</p>
        <h2 className="mt-1 text-lg font-bold text-slate-950">{item.name}</h2>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-500">{item.description || "No description provided."}</p>
      </div>
    </article>
  );
}
