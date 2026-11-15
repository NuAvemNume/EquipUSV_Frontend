import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, DashboardShell, Icon, Status } from "../components/ui";
import { fetchEquipment } from "../data/equipmentApi";
import { formatEquipmentValue } from "../data/equipment";
import { readBorrowings, type BorrowingRecord } from "../data/borrowing";

type ReservationView = "active" | "history";

interface ReservationCardProps {
  record: BorrowingRecord;
  imageData: string | null;
}

interface ReservationListProps {
  records: BorrowingRecord[];
  images: Map<string, string | null>;
  emptyMessage: string;
}

function ReservationCard({ record, imageData }: ReservationCardProps) {
  const dueAt = new Date(record.dueAt);
  const active = record.returnedAt === null;
  const overdue = active && dueAt.getTime() < Date.now();
  const endDate = new Date(record.returnedAt ?? record.dueAt);
  const status = record.returnedAt ? "Returned" : overdue ? "Overdue" : "Active";

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:border-teal-200 hover:shadow-md">
      <div className="grid grid-cols-[88px_minmax(0,1fr)] sm:grid-cols-[112px_minmax(0,1fr)]">
        <div className="relative grid min-h-36 place-items-center overflow-hidden bg-linear-to-br from-slate-100 via-teal-50 to-cyan-100 text-slate-400">
          {imageData ? (
            <img src={imageData} alt="" className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105" />
          ) : (
            <Icon name="box" className="size-9 stroke-1" />
          )}
        </div>
        <div className="flex min-w-0 flex-col justify-between gap-3 p-3 sm:p-4">
          <div className="flex min-w-0 items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[10px] font-bold uppercase tracking-wider text-teal-700">{formatEquipmentValue(record.equipmentCategory)}</p>
              <h3 className="mt-1 line-clamp-2 break-words text-base font-bold leading-snug tracking-tight text-slate-950">{record.equipmentName}</h3>
            </div>
            <Status value={status} />
          </div>
          <dl className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-slate-50 px-2.5 py-2.5">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Start date</dt>
              <dd className="mt-1 text-xs font-bold text-slate-900">{new Date(record.borrowedAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</dd>
            </div>
            <div className={`rounded-xl px-2.5 py-2.5 ${overdue ? "bg-rose-50" : "bg-slate-50"}`}>
              <dt className={`text-[10px] font-bold uppercase tracking-wider ${overdue ? "text-rose-700" : "text-slate-500"}`}>End date</dt>
              <dd className="mt-1 text-xs font-bold text-slate-900">{endDate.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</dd>
            </div>
          </dl>
        </div>
      </div>
    </article>
  );
}

function ReservationList({ records, images, emptyMessage }: ReservationListProps) {
  return records.length ? (
    <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
      {records.map((record) => <ReservationCard key={record.id} record={record} imageData={images.get(record.equipmentId) ?? null} />)}
    </div>
  ) : (
    <div className="grid min-h-64 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <div className="max-w-md">
        <Icon name="calendar" className="mx-auto size-10 text-slate-300" />
        <p className="mt-4 text-sm text-slate-500">{emptyMessage}</p>
      </div>
    </div>
  );
}

export default function Reservations() {
  const navigate = useNavigate();
  const [records, setRecords] = useState<BorrowingRecord[]>(readBorrowings);
  const [images, setImages] = useState<Map<string, string | null>>(() => new Map());
  const [view, setView] = useState<ReservationView>("active");
  const activeRecords = records.filter((record) => record.returnedAt === null);
  const historyRecords = records.filter((record) => record.returnedAt !== null);
  const displayedRecords = view === "active" ? activeRecords : historyRecords;

  useEffect(() => {
    let cancelled = false;
    void fetchEquipment().then((equipment) => {
      if (!cancelled) setImages(new Map(equipment.map((item) => [item.id, item.imageData] as const)));
    }).catch(() => {
      // Reservation records remain usable if equipment images cannot be loaded.
    });
    return () => { cancelled = true; };
  }, []);

  const tabs: { id: ReservationView; label: string; count: number }[] = [
    { id: "active", label: "Active & upcoming", count: activeRecords.length },
    { id: "history", label: "History", count: historyRecords.length },
  ];

  return (
    <DashboardShell>
      <div className="mb-8">
        <p className="text-sm font-semibold text-teal-700">Reservations</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Reservation records</h1>
      </div>
      <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">Reservation records are currently saved in this browser. They will move to the backend when reservation services are available.</p>

      <div role="group" aria-label="Reservation categories" className="mb-6 inline-flex max-w-full rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        {tabs.map((tab) => (
          <button key={tab.id} type="button" aria-pressed={view === tab.id} onClick={() => setView(tab.id)} className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${view === tab.id ? "bg-teal-700 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"}`}>
            {tab.label}<span className={`rounded-full px-2 py-0.5 text-xs ${view === tab.id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}>{tab.count}</span>
          </button>
        ))}
      </div>

      <section aria-label={tabs.find((tab) => tab.id === view)?.label} aria-live="polite">
        <ReservationList records={displayedRecords} images={images} emptyMessage={view === "active" ? "No active or upcoming reservations." : "Returned reservations will appear here."} />
      </section>

      {!records.length && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-teal-50 p-5">
          <div className="flex items-center gap-3 text-teal-900">
            <Icon name="calendar" className="size-6 shrink-0" />
            <p className="text-sm">Browse the catalog to find available equipment to borrow.</p>
          </div>
          <Button onClick={() => navigate("/catalog")}>Browse equipment</Button>
        </div>
      )}
    </DashboardShell>
  );
}
