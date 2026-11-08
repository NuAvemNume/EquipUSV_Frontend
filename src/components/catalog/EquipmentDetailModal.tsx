import type { Equipment } from "../../data/equipment";
import { Button, ModalShell, Status } from "../ui";

interface EquipmentDetailModalProps {
  item: Equipment;
  onClose: () => void;
  onReserve: (item: Equipment) => void;
}

export default function EquipmentDetailModal({ item, onClose, onReserve }: EquipmentDetailModalProps) {
  return (
    <ModalShell title={item.name} eyebrow={`${item.category} · ${item.assetId}`} onClose={onClose}>
      <div className="p-6">
        <img src={item.image} alt={item.name} className="aspect-video w-full rounded-2xl object-cover" />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><Status value={item.status} /><span className="text-sm font-bold text-slate-700">Maximum {item.maxBookingDays} days per booking</span></div>
        <p className="mt-4 text-sm leading-6 text-slate-500">University equipment supplied with its standard accessories. Pickup requires your university ID.</p>
        <div className="mt-6 flex justify-end gap-3"><Button variant="secondary" onClick={onClose}>Close</Button><Button disabled={item.status !== "Available"} onClick={() => onReserve(item)}>Reserve equipment</Button></div>
      </div>
    </ModalShell>
  );
}
