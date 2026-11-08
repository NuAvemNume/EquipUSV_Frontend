import { Icon } from "../ui";
import ConfirmationModal from "../design-system/ConfirmationModal";

interface CancelReservationModalProps {
  onClose: () => void;
  onConfirm: () => void;
}

export default function CancelReservationModal({ onClose, onConfirm }: CancelReservationModalProps) {
  return (
    <ConfirmationModal title="Cancel reservation?" eyebrow="Booking policy" cancelLabel="Keep booking" confirmLabel="Cancel reservation" destructive onClose={onClose} onConfirm={onConfirm}>
      <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900"><Icon name="alert" className="size-5 shrink-0" /><p className="min-w-0 leading-6"><b>This reservation is eligible for cancellation.</b><br /><span className="text-amber-800">Bookings may be canceled up to 12 hours before the scheduled start.</span></p></div>
      <label className="mt-5 block text-sm font-semibold text-slate-700">Reason (optional)<select className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 font-normal"><option>Plans changed</option><option>No longer need equipment</option><option>Booked by mistake</option></select></label>
    </ConfirmationModal>
  );
}
