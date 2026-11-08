import type { Equipment } from "../../data/equipment";
import { Icon } from "../ui";
import EquipmentCard from "./EquipmentCard";

interface EquipmentCatalogProps {
  items: Equipment[];
  onSelect: (item: Equipment) => void;
  onReserve: (item: Equipment) => void;
}

export default function EquipmentCatalog({ items, onSelect, onReserve }: EquipmentCatalogProps) {
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-600"><b className="text-slate-950">{items.length}</b> items available to browse</p>
        <select aria-label="Sort equipment" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
          <option>Recommended</option><option>Availability</option><option>Duration: longest</option>
        </select>
      </div>
      {items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => <EquipmentCard key={item.assetId} item={item} onSelect={onSelect} onReserve={onReserve} />)}
        </div>
      ) : (
        <div className="grid min-h-96 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white text-center">
          <div><Icon name="search" className="mx-auto size-9 text-slate-300" /><h2 className="mt-4 font-bold text-slate-900">No equipment found</h2><p className="mt-1 text-sm text-slate-500">Try clearing a filter or using a broader search.</p></div>
        </div>
      )}
    </section>
  );
}
