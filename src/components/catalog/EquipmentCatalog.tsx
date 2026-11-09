import type { EquipmentGroup } from "../../data/equipment";
import { Icon } from "../ui";
import EquipmentCard from "./EquipmentCard";

interface EquipmentCatalogProps {
  items: EquipmentGroup[];
  totalCount: number;
  onSelect: (item: EquipmentGroup) => void;
}

export default function EquipmentCatalog({ items, totalCount, onSelect }: EquipmentCatalogProps) {
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-600"><b className="text-slate-950">{items.length}</b> equipment types</p>
      </div>
      {items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => <EquipmentCard key={item.key} item={item} onSelect={onSelect} />)}
        </div>
      ) : (
        <div className="grid min-h-96 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white text-center">
          <div><Icon name="search" className="mx-auto size-9 text-slate-300" /><h2 className="mt-4 font-bold text-slate-900">{totalCount ? "No matching equipment" : "No equipment records yet"}</h2><p className="mt-1 text-sm text-slate-500">{totalCount ? "Try clearing a filter or using a broader search." : "Equipment added to the inventory database will appear here."}</p></div>
        </div>
      )}
    </section>
  );
}
