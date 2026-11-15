import type { EquipmentGroup } from "../../data/equipment";
import { equipmentStatuses, formatEquipmentValue } from "../../data/equipment";
import { Button, Icon, ModalShell } from "../ui";

interface EquipmentDetailModalProps {
  item: EquipmentGroup;
  availableCount: number;
  onReserve: () => void;
  onClose: () => void;
}

export default function EquipmentDetailModal({ item, availableCount, onReserve, onClose }: EquipmentDetailModalProps) {
  return (
    <ModalShell title={item.name} eyebrow={formatEquipmentValue(item.category)} onClose={onClose}>
      <div className="p-6">
        <div className="grid aspect-video place-items-center overflow-hidden rounded-2xl bg-linear-to-br from-slate-100 to-teal-50 text-slate-400">
          {item.imageData ? <img src={item.imageData} alt={item.name} className="size-full object-cover" /> : <Icon name="box" className="size-16 stroke-1" />}
        </div>
        <div className="mt-5 rounded-xl bg-teal-50 p-4"><p className="text-lg font-bold text-teal-900">{availableCount} available now of {item.totalCount} units</p><p className="mt-1 text-sm text-teal-800">Maximum reservation: {item.maxBorrowDays} {item.maxBorrowDays === 1 ? "day" : "days"}</p></div>
        <div className="mt-4 flex flex-wrap gap-2">{equipmentStatuses.filter((status) => item.statusCounts[status]).map((status) => <span key={status} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{formatEquipmentValue(status)}: {item.statusCounts[status]}</span>)}</div>
        <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600">{item.description || "No description provided."}</p>
        <div className="mt-6 flex justify-end gap-3"><Button variant="secondary" onClick={onClose}>Close</Button><Button disabled={!availableCount} onClick={onReserve}>Reserve a unit</Button></div>
      </div>
    </ModalShell>
  );
}
