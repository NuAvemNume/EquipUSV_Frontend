import { Button, ModalShell } from "../ui";

interface DamageReportModalProps {
  onClose: () => void;
  onConfirm: () => void;
}

export default function DamageReportModal({ onClose, onConfirm }: DamageReportModalProps) {
  return (
    <ModalShell title="Damage report" eyebrow="Secondary inspection" onClose={onClose}>
      <div className="p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">Equipment status<select className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 font-normal"><option>Broken / unavailable</option><option>Maintenance required</option></select></label>
          <label className="text-sm font-semibold text-slate-700">Severity<select className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 font-normal"><option>Moderate</option><option>Minor</option><option>Severe</option></select></label>
        </div>
        <label className="mt-4 block text-sm font-semibold text-slate-700">Damage description<textarea rows={4} className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal" placeholder="Describe visible and functional defects…" /></label>
        <label className="mt-4 flex items-start gap-3 rounded-xl bg-rose-50 p-4 text-sm text-rose-900"><input type="checkbox" defaultChecked className="mt-1 accent-rose-700" /><span><b>Start in-person fee collection workflow</b><br />The borrower will receive instructions to visit the Equipment Office. No online payment will be requested.</span></label>
        <div className="mt-6 flex justify-end gap-3"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button variant="danger" onClick={onConfirm}>Submit damage report</Button></div>
      </div>
    </ModalShell>
  );
}
