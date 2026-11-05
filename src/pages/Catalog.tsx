import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, DashboardShell, Icon, ModalShell, Status } from "../components/ui";
import { useToast } from "../components/ToastContext";
import { equipment, type Equipment } from "../data/equipment";

const categories = ["All equipment", "Cameras", "Audio", "Video", "Computing", "Presentation"];
const availabilityOptions = ["All statuses", "Available", "Unavailable", "Maintenance"];

export default function Catalog() {
  const [category, setCategory] = useState("All equipment");
  const [availability, setAvailability] = useState("All statuses");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Equipment | null>(null);
  const notify = useToast();
  const navigate = useNavigate();
  const filtered = useMemo(
    () =>
      equipment.filter(
        (item) =>
          (category === "All equipment" || item.category === category) &&
          (availability === "All statuses" || item.status === availability) &&
          `${item.name} ${item.assetId}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [availability, category, query],
  );

  function resetFilters() {
    setCategory("All equipment");
    setAvailability("All statuses");
    setQuery("");
  }

  return (
    <DashboardShell>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-sm font-semibold text-teal-700">Equipment catalog</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Find what you need</h1>
          <p className="mt-2 text-sm text-slate-500">
            Browse verified university equipment and reserve it in minutes.
          </p>
        </div>
        <Button variant="secondary" onClick={() => navigate("/reservations")}>
          <Icon name="calendar" /> View my bookings
        </Button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[260px_1fr]">
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <p className="font-bold text-slate-900">Filters</p>
            <button onClick={resetFilters} className="text-xs font-bold text-teal-700">
              Reset
            </button>
          </div>
          <label className="relative block">
            <Icon name="search" className="absolute left-3 top-3 size-4 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search equipment…"
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <FilterGroup label="Category" value={category} onChange={setCategory} options={categories} />
          <FilterGroup
            label="Availability"
            value={availability}
            onChange={setAvailability}
            options={availabilityOptions}
          />
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="flex justify-between text-sm font-semibold">
              <span>Booking duration</span>
              <span className="text-teal-700">1–14 days</span>
            </div>
            <input
              aria-label="Maximum booking duration"
              type="range"
              min="1"
              max="14"
              defaultValue="14"
              className="mt-4 w-full accent-teal-700"
            />
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Limits adjust automatically by equipment category.
            </p>
          </div>
        </aside>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-600">
              <b className="text-slate-950">{filtered.length}</b> items available to browse
            </p>
            <select
              aria-label="Sort equipment"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600"
            >
              <option>Recommended</option>
              <option>Availability</option>
              <option>Duration: longest</option>
            </select>
          </div>
          {filtered.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => (
                <article
                  key={item.assetId}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <button
                    className="relative block aspect-16/10 w-full overflow-hidden bg-slate-100 text-left"
                    onClick={() => setSelected(item)}
                    aria-label={`View ${item.name}`}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3">
                      <Status value={item.status} />
                    </span>
                    <span className="absolute bottom-3 right-3 rounded-lg bg-slate-950/75 px-2 py-1 text-[10px] font-bold text-white backdrop-blur">
                      {item.assetId}
                    </span>
                  </button>
                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                      {item.category}
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-slate-950">{item.name}</h2>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                      <div>
                        <p className="text-[11px] text-slate-400">Max. duration</p>
                        <p className="text-sm font-bold text-slate-700">
                          Up to {item.maxBookingDays} days
                        </p>
                      </div>
                      <Button disabled={item.status !== "Available"} onClick={() => setSelected(item)}>
                        Reserve
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid min-h-96 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white text-center">
              <div>
                <Icon name="search" className="mx-auto size-9 text-slate-300" />
                <h2 className="mt-4 font-bold text-slate-900">No equipment found</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Try clearing a filter or using a broader search.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>

      {selected && (
        <BookingModal
          item={selected}
          onClose={() => setSelected(null)}
          onConfirm={() => {
            setSelected(null);
            notify("Reservation confirmed. A confirmation email was sent.");
          }}
        />
      )}
    </DashboardShell>
  );
}

interface FilterGroupProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}

function FilterGroup({ label, value, onChange, options }: FilterGroupProps) {
  return (
    <fieldset className="mt-6">
      <legend className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
        {label}
      </legend>
      <div className="space-y-1">
        {options.map((option) => (
          <label
            key={option}
            className={`flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm ${value === option ? "bg-teal-50 font-semibold text-teal-800" : "text-slate-600 hover:bg-slate-50"}`}
          >
            <input
              type="radio"
              checked={value === option}
              onChange={() => onChange(option)}
              className="accent-teal-700"
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface BookingModalProps {
  item: Equipment;
  onClose: () => void;
  onConfirm: () => void;
}

function BookingModal({ item, onClose, onConfirm }: BookingModalProps) {
  const [step, setStep] = useState<"booking" | "agreement">("booking");
  const [day, setDay] = useState(18);
  const [unit, setUnit] = useState<"hours" | "days">("hours");
  const [duration, setDuration] = useState(2);
  const [startTime, setStartTime] = useState("09:00");
  const [accepted, setAccepted] = useState(false);
  const [signature, setSignature] = useState("");
  const maxHours = Math.max(1, Math.min(8, 18 - Number(startTime.slice(0, 2))));
  const endHour = String(Number(startTime.slice(0, 2)) + duration).padStart(2, "0");
  const selectedPeriod =
    unit === "hours"
      ? `Nov ${day}, ${startTime}–${endHour}:00`
      : `Nov ${day}–${day + duration - 1}, 2026`;

  function changeUnit(value: "hours" | "days") {
    setUnit(value);
    setDuration(value === "hours" ? 2 : 1);
  }

  return (
    <ModalShell
      title={step === "booking" ? item.name : "Liability & consent"}
      eyebrow={step === "booking" ? `${item.category} · ${item.assetId}` : "Step 2 of 2"}
      onClose={onClose}
      wide={step === "booking"}
    >
      {step === "booking" ? (
        <div className="grid md:grid-cols-[.9fr_1.1fr]">
          <div className="p-6">
            <img src={item.image} alt={item.name} className="aspect-4/3 w-full rounded-2xl object-cover" />
            <div className="mt-5 flex items-center justify-between">
              <Status value={item.status} />
              <p className="text-sm font-bold text-slate-700">Maximum {item.maxBookingDays} days</p>
            </div>
            <p className="mt-5 text-sm leading-6 text-slate-500">
              Professional university equipment supplied with case, charger, and verified
              accessories. Pickup requires your university ID.
            </p>
          </div>
          <div className="border-l border-slate-100 p-6">
            <h3 className="font-bold text-slate-950">Choose a start date</h3>
            <p className="mt-1 text-xs text-slate-500">November 2026 · Live availability</p>
            <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs">
              {["M", "T", "W", "T", "F", "S", "S"].map((weekday, index) => (
                <span key={`${weekday}-${index}`} className="py-2 font-bold text-slate-400">
                  {weekday}
                </span>
              ))}
              {Array.from({ length: 35 }, (_, index) => {
                const value = index - 5;
                const unavailable = [12, 13, 19].includes(value);
                const outsideMonth = value < 1 || value > 30;
                return (
                  <button
                    key={index}
                    disabled={outsideMonth || unavailable}
                    onClick={() => setDay(value)}
                    className={`aspect-square rounded-lg ${outsideMonth ? "invisible" : unavailable ? "bg-slate-50 text-slate-300 line-through" : day === value ? "bg-teal-700 font-bold text-white" : "text-slate-700 hover:bg-teal-50"}`}
                  >
                    {outsideMonth ? "" : value}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 border-t border-slate-100 pt-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                Booking length
              </p>
              <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
                {(["hours", "days"] as const).map((value) => (
                  <button
                    key={value}
                    onClick={() => changeUnit(value)}
                    className={`rounded-lg py-2 text-sm font-semibold ${unit === value ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"}`}
                  >
                    {value === "hours" ? "A few hours" : "Full days"}
                  </button>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {unit === "hours" && (
                  <label className="text-xs font-semibold text-slate-600">
                    Pickup time
                    <select
                      value={startTime}
                      onChange={(event) => setStartTime(event.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-normal"
                    >
                      <option>09:00</option>
                      <option>10:00</option>
                      <option>12:00</option>
                      <option>14:00</option>
                    </select>
                  </label>
                )}
                <label className={`text-xs font-semibold text-slate-600 ${unit === "days" ? "col-span-2" : ""}`}>
                  Duration
                  <select
                    value={duration}
                    onChange={(event) => setDuration(Number(event.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-normal"
                  >
                    {Array.from({ length: unit === "hours" ? maxHours : item.maxBookingDays }, (_, index) => (
                      <option key={index + 1} value={index + 1}>
                        {index + 1} {unit === "hours" ? (index ? "hours" : "hour") : index ? "days" : "day"}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-teal-50 p-4">
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-slate-600">Selected period</span>
                <b>{selectedPeriod}</b>
              </div>
              <p className="mt-1 text-xs text-teal-800">
                You can book less than the {item.maxBookingDays}-day maximum.
              </p>
            </div>
            <Button className="mt-5 w-full" onClick={() => setStep("agreement")}>
              Continue to agreement <Icon name="arrow" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="p-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
            <p className="font-bold text-slate-900">GDPR & Equipment Liability Agreement</p>
            <p className="mt-2">
              Your booking data is processed solely to administer university equipment loans. You
              agree to use equipment responsibly, report defects immediately, and pay assessed
              damage fees in person upon return when damage results from misuse.
            </p>
          </div>
          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(event) => setAccepted(event.target.checked)}
              className="mt-1 accent-teal-700"
            />
            <span className="text-sm leading-6 text-slate-600">
              I have read and accept the GDPR notice and equipment liability terms, including the
              in-person damage fee process.
            </span>
          </label>
          <div className="mt-5">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Digital signature (full legal name)
              </span>
              <input
                value={signature}
                onChange={(event) => setSignature(event.target.value)}
                placeholder="Type your full name"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              />
            </label>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setStep("booking")}>
              Back
            </Button>
            <Button disabled={!accepted || signature.trim().length < 3} onClick={onConfirm}>
              Confirm reservation
            </Button>
          </div>
        </div>
      )}
    </ModalShell>
  );
}
