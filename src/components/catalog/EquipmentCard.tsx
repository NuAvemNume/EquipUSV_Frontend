import type { EquipmentGroup } from "../../data/equipment";
import { formatEquipmentValue } from "../../data/equipment";
import { Icon } from "../ui";

interface EquipmentCardProps { item: EquipmentGroup; onSelect: (item: EquipmentGroup) => void; }

export default function EquipmentCard({ item, onSelect }: EquipmentCardProps) {
  return (
    <article className={"group overflow-hidden rounded-2xl border shadow-sm " + (item.isOutOfStock ? "border-slate-200 bg-slate-50" : "border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg")}>
      <button disabled={item.isOutOfStock} className={"relative grid aspect-16/10 w-full place-items-center overflow-hidden text-slate-400 transition " + (item.isOutOfStock ? "cursor-not-allowed bg-slate-100" : "bg-linear-to-br from-slate-100 to-teal-50 group-hover:text-teal-700")} onClick={() => onSelect(item)} aria-label={"View " + item.name}>
        {item.imageData ? <img src={item.imageData} alt={item.name} className={"absolute inset-0 size-full object-cover " + (item.isOutOfStock ? "grayscale-60 opacity-90" : "")} /> : <Icon name="box" className={"size-14 stroke-1 " + (item.isOutOfStock ? "text-slate-500" : "")} />}
        {item.isOutOfStock && <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-slate-900/10" />}
        <span className={"absolute bottom-3 left-3 rounded-lg px-3 py-1.5 text-xs font-bold text-white " + (item.availableCount && !item.isOutOfStock ? "bg-teal-800/90" : "bg-slate-800/90")}>{item.isOutOfStock ? (item.totalCount === 1 ? "Out of stock" : `${item.totalCount} units out of stock`) : `${item.availableCount} available today · ${item.totalCount} total`}</span>
      </button>
      <button disabled={item.isOutOfStock} onClick={() => onSelect(item)} className="block w-full p-5 text-left disabled:cursor-not-allowed">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">{formatEquipmentValue(item.category)}</p>
        <h2 className="mt-1 text-lg font-bold text-slate-950">{item.name}</h2>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-500">{item.description || "No description provided."}</p>
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-sm"><span className="font-semibold text-slate-600">Maximum full-day period</span><span className="font-bold text-slate-900">{item.maxBorrowDays} {item.maxBorrowDays === 1 ? "day" : "days"}</span></div>
      </button>
    </article>
  );
}
