import { useNavigate } from "react-router-dom";
import { Button, DashboardShell, Icon } from "../components/ui";

export default function Reservations() {
  const navigate = useNavigate();

  return (
    <DashboardShell>
      <div className="mb-8">
        <p className="text-sm font-semibold text-teal-700">Reservations</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Reservation records</h1>
      </div>
      <section className="grid min-h-80 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <div className="max-w-md">
          <Icon name="calendar" className="mx-auto size-10 text-slate-300" />
          <h2 className="mt-4 font-bold text-slate-900">Reservation data is not connected</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">The current backend provides equipment inventory management. It does not yet provide reservation records or booking actions.</p>
          <Button className="mt-5" onClick={() => navigate("/catalog")}>Browse equipment</Button>
        </div>
      </section>
    </DashboardShell>
  );
}
