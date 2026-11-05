import { Brand } from "../components/ui";

export default function Loading() {
  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-6 text-center"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="mb-16">
        <Brand />
      </div>
      <div className="grid size-16 place-items-center rounded-2xl bg-teal-50">
        <span
          className="size-8 animate-spin rounded-full border-[3px] border-teal-700/15 border-t-teal-700"
          aria-hidden="true"
        />
      </div>
      <h1 className="mt-6 text-xl font-bold tracking-tight text-slate-950">Loading your workspace</h1>
      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
        Preparing your university equipment workspace.
      </p>
      <span className="sr-only">Loading</span>
    </main>
  );
}
