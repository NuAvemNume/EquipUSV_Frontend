import type { Equipment } from "../../data/equipment";
import { formatEquipmentValue } from "../../data/equipment";
import { Button, Icon, ModalShell, Status } from "../ui";

interface EquipmentDetailModalProps {
  item: Equipment;
  onClose: () => void;
}

export default function EquipmentDetailModal({ item, onClose }: EquipmentDetailModalProps) {
  return (
    <ModalShell title={item.name} eyebrow={formatEquipmentValue(item.category)} onClose={onClose}>
      <div className="p-6">
        <div className="grid aspect-video place-items-center rounded-2xl bg-linear-to-br from-slate-100 to-teal-50 text-slate-400"><Icon name="box" className="size-16 stroke-1" /></div>
        <div className="mt-5"><Status value={formatEquipmentValue(item.status)} /></div>
        <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600">{item.description || "No description provided."}</p>
        <div className="mt-6 flex justify-end"><Button variant="secondary" onClick={onClose}>Close</Button></div>
      </div>
    </ModalShell>
  );
}
