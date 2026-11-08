import { useState } from "react";
import type { Equipment } from "../../data/equipment";
import { Button, ModalShell } from "../ui";

interface GdprConsentModalProps {
  item: Equipment;
  selectedPeriod: string;
  onClose: () => void;
  onBack: () => void;
  onConfirm: () => void;
}

export default function GdprConsentModal({ item, selectedPeriod, onClose, onBack, onConfirm }: GdprConsentModalProps) {
  const [accepted, setAccepted] = useState(false);
  const [signature, setSignature] = useState("");

  return (
    <ModalShell title="Liability & consent" eyebrow="Step 2 of 2" onClose={onClose}>
      <div className="p-6">
        <div className="mb-4 rounded-xl bg-teal-50 p-4 text-sm">
          <p className="font-bold text-slate-900">Reservation summary</p>
          <p className="mt-1 text-slate-600">{item.name} · {selectedPeriod}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
          <p className="font-bold text-slate-900">GDPR & Equipment Liability Agreement</p>
          <p className="mt-2">Your booking data is processed solely to administer university equipment loans. You agree to use equipment responsibly, report defects immediately, and pay assessed damage fees in person upon return when damage results from misuse.</p>
        </div>
        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4">
          <input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} className="mt-1 accent-teal-700" />
          <span className="text-sm leading-6 text-slate-600">I have read and accept the GDPR notice and equipment liability terms, including the in-person damage fee process.</span>
        </label>
        <label className="mt-5 block">
          <span className="mb-2 block text-sm font-semibold text-slate-700">Digital signature (full legal name)</span>
          <input value={signature} onChange={(event) => setSignature(event.target.value)} placeholder="Type your full name" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10" />
        </label>
        <div className="mt-6 flex justify-end gap-3"><Button variant="secondary" onClick={onBack}>Back</Button><Button disabled={!accepted || signature.trim().length < 3} onClick={onConfirm}>Confirm reservation</Button></div>
      </div>
    </ModalShell>
  );
}
