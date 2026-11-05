import { useNavigate } from "react-router-dom";
import { Brand, Button, Icon } from "../components/ui";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-stone-50 px-6 py-12">
      <div className="absolute -right-32 -top-36 size-112 rounded-full bg-teal-100/50 blur-3xl" />
      <div className="absolute -bottom-40 -left-32 size-112 rounded-full bg-slate-200/70 blur-3xl" />

      <section className="relative w-full max-w-xl text-center">
        <div className="mb-16 flex justify-center">
          <Brand />
        </div>
        <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-white text-teal-700 shadow-sm ring-1 ring-slate-200">
          <Icon name="search" className="size-7" />
        </div>
        <p className="mt-8 text-sm font-bold uppercase tracking-[.2em] text-teal-700">Error 404</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
          Page not found
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-7 text-slate-500">
          This page may have moved, or the address may be incorrect. Head back to the equipment
          catalog to continue.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button onClick={() => navigate("/catalog")}>
            Browse equipment <Icon name="arrow" />
          </Button>
          <Button variant="secondary" onClick={() => navigate("/")}>
            Return to sign in
          </Button>
        </div>
        <p className="mt-10 text-xs text-slate-400">EquipUSV · Campus inventory</p>
      </section>
    </main>
  );
}
