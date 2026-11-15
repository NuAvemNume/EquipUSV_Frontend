import { useNavigate } from "react-router-dom";
import { Brand, Button, Icon } from "../components/ui";

export default function Auth() {
  const navigate = useNavigate();

  return (
    <main className="grid min-h-screen bg-stone-50 lg:grid-cols-[1.05fr_.95fr]">
      <section className="flex flex-col justify-between bg-linear-to-br from-slate-950 via-slate-900 to-teal-950 p-8 text-white sm:p-12">
        <Brand light />
        <div className="my-16 max-w-2xl">
          <p className="mb-5 text-sm font-bold uppercase tracking-[.22em] text-teal-300">University equipment inventory</p>
          <h1 className="text-5xl font-semibold leading-[1.08] tracking-tight">Equipment records, connected to your database.</h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">Browse equipment stored in the inventory and manage equipment records through the backend.</p>
        </div>
        <p className="text-xs text-slate-400">Account sign-in and shared reservation storage are not connected yet. Local borrowing records stay in this browser.</p>
      </section>
      <section className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden"><Brand /></div>
          <p className="text-sm font-semibold text-teal-700">EquipUSV</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Open the equipment workspace</h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">Choose an inventory view. The catalog and management page load their records from the backend API.</p>
          <div className="mt-8 grid gap-3">
            <Button onClick={() => navigate("/catalog")}>Browse equipment <Icon name="arrow" /></Button>
            <Button variant="secondary" onClick={() => navigate("/administration")}>Manage equipment <Icon name="admin" /></Button>
          </div>
        </div>
      </section>
    </main>
  );
}
