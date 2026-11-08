import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, DashboardShell, Icon } from "../components/ui";
import { useToast } from "../components/ToastContext";
import CancelReservationModal from "../components/reservations/CancelReservationModal";
import UserHistoryView from "../components/reservations/UserHistoryView";
import UserReservationList from "../components/reservations/UserReservationList";

export default function Reservations() {
  const [tab, setTab] = useState<"current" | "history">("current");
  const [showCancel, setShowCancel] = useState(false);
  const notify = useToast();
  const navigate = useNavigate();

  return (
    <DashboardShell>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-semibold text-teal-700">Management center</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">My reservations</h1><p className="mt-2 text-sm text-slate-500">Track pickups, returns, and booking history.</p></div>
        <Button onClick={() => navigate("/catalog")}><Icon name="plus" /> New reservation</Button>
      </div>

      <div className="mb-6 flex w-fit gap-1 rounded-xl bg-slate-200/70 p-1">
        {([["current", "Active & upcoming"], ["history", "Rental history"]] as const).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === key ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"}`}>{label}</button>
        ))}
      </div>

      {tab === "current" ? (
        <UserReservationList onManage={() => setShowCancel(true)} onReturnDetails={() => notify("Return it to Media Lab A before 17:00. Bring your university ID.")} />
      ) : <UserHistoryView />}

      {showCancel && <CancelReservationModal onClose={() => setShowCancel(false)} onConfirm={() => { setShowCancel(false); notify("Reservation canceled. Confirmation email sent."); }} />}
    </DashboardShell>
  );
}
