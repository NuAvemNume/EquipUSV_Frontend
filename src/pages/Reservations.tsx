import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, DashboardShell, Icon, ModalShell, Status } from "../components/ui";
import { useToast } from "../components/ToastContext";
import { equipment, type Equipment } from "../data/equipment";

interface BookingRowProps {
  item: Equipment;
  status: string;
  meta: string;
  alert?: boolean;
  action: string;
  onAction: () => void;
}

function BookingRow({ item, status, meta, alert = false, action, onAction }: BookingRowProps) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
      <img src={item.image} alt="" className="h-24 w-full rounded-xl object-cover sm:w-32" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Status value={status} />
          {alert && <span className="text-xs font-semibold text-rose-600">Due in 4h</span>}
        </div>
        <h3 className="mt-2 font-bold text-slate-950">{item.name}</h3>
        <p className="mt-1 text-sm text-slate-500">{meta}</p>
        <p className="mt-1 text-xs text-slate-400">Pickup: Media Lab A · {item.assetId}</p>
      </div>
      <Button variant="secondary" onClick={onAction}>
        {action}
      </Button>
    </article>
  );
}

export default function Reservations() {
  const [tab, setTab] = useState<"current" | "history">("current");
  const [showCancel, setShowCancel] = useState(false);
  const notify = useToast();
  const navigate = useNavigate();

  return (
    <DashboardShell>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-teal-700">Management center</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">My reservations</h1>
          <p className="mt-2 text-sm text-slate-500">
            Track pickups, returns, and booking history.
          </p>
        </div>
        <Button onClick={() => navigate("/catalog")}>
          <Icon name="plus" /> New reservation
        </Button>
      </div>

      <div className="mb-6 flex w-fit gap-1 rounded-xl bg-slate-200/70 p-1">
        {([
          ["current", "Active & upcoming"],
          ["history", "Rental history"],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === key ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "current" ? (
        <div className="grid gap-6 xl:grid-cols-[1.3fr_.7fr]">
          <div className="space-y-5">
            <SectionTitle title="Active rentals" count="1" />
            <BookingRow
              item={equipment[0]}
              status="Active"
              meta="Due today · 17:00"
              alert
              action="Return details"
              onAction={() => notify("Return it to Media Lab A before 17:00. Bring your university ID.")}
            />
            <SectionTitle title="Upcoming bookings" count="2" />
            <BookingRow
              item={equipment[4]}
              status="Upcoming"
              meta="Nov 11, 09:00 → Nov 15, 17:00"
              action="Manage"
              onAction={() => setShowCancel(true)}
            />
            <BookingRow
              item={equipment[2]}
              status="Upcoming"
              meta="Nov 20, 10:00 → Nov 22, 16:00"
              action="Manage"
              onAction={() => setShowCancel(true)}
            />
          </div>
          <aside className="h-fit rounded-2xl bg-slate-950 p-6 text-white">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-300">Next action</p>
            <h2 className="mt-3 text-xl font-bold">Sony Alpha A7 IV is due today</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Return it to Media Lab A before 17:00. Bring your university ID.
            </p>
            <div className="mt-6 rounded-xl bg-white/10 p-4">
              <p className="text-xs text-slate-400">Return location</p>
              <p className="mt-1 text-sm font-semibold">Building C · Room 204</p>
              <p className="mt-1 text-xs text-slate-400">Open until 18:00</p>
            </div>
          </aside>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-162.5 text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="p-4">Equipment</th>
                  <th className="p-4">Rental period</th>
                  <th className="p-4">Returned</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <HistoryRow name="Zoom H6 Recorder" dates="Oct 12–14, 2026" />
                <HistoryRow name="Nikon Z6 II" dates="Sep 02–08, 2026" />
                <HistoryRow name="Dell Precision 5680" dates="Aug 14–21, 2026" />
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showCancel && (
        <CancelModal
          onClose={() => setShowCancel(false)}
          onConfirm={() => {
            setShowCancel(false);
            notify("Reservation canceled. Confirmation email sent.");
          }}
        />
      )}
    </DashboardShell>
  );
}

interface SectionTitleProps {
  title: string;
  count: string;
}

function SectionTitle({ title, count }: SectionTitleProps) {
  return (
    <div className="flex items-center gap-3">
      <h2 className="text-lg font-bold text-slate-950">{title}</h2>
      <span className="grid size-6 place-items-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">
        {count}
      </span>
    </div>
  );
}

interface HistoryRowProps {
  name: string;
  dates: string;
}

function HistoryRow({ name, dates }: HistoryRowProps) {
  return (
    <tr>
      <td className="p-4 font-semibold text-slate-900">{name}</td>
      <td className="p-4 text-slate-500">{dates}</td>
      <td className="p-4 text-slate-500">On time</td>
      <td className="p-4">
        <Status value="Available" />
      </td>
    </tr>
  );
}

interface CancelModalProps {
  onClose: () => void;
  onConfirm: () => void;
}

function CancelModal({ onClose, onConfirm }: CancelModalProps) {
  return (
    <ModalShell title="Cancel reservation?" eyebrow="Booking policy" onClose={onClose}>
      <div className="p-6">
        <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          <Icon name="alert" className="size-5 shrink-0" />
          <p className="min-w-0 leading-6">
            <b>This reservation is eligible for cancellation.</b>
            <br />
            <span className="text-amber-800">
              Bookings may be canceled up to 12 hours before the scheduled start.
            </span>
          </p>
        </div>
        <label className="mt-5 block text-sm font-semibold text-slate-700">
          Reason (optional)
          <select className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 font-normal">
            <option>Plans changed</option>
            <option>No longer need equipment</option>
            <option>Booked by mistake</option>
          </select>
        </label>
        <div className="mt-6 flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Button variant="secondary" onClick={onClose}>
            Keep booking
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            Cancel reservation
          </Button>
        </div>
      </div>
    </ModalShell>
  );
}
