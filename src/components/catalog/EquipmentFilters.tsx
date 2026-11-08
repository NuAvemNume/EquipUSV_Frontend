import { Icon } from "../ui";

export const equipmentCategories = ["All equipment", "Cameras", "Audio", "Video", "Computing", "Presentation"];
export const equipmentAvailability = ["All statuses", "Available", "Unavailable", "Maintenance"];

interface EquipmentFiltersProps {
  category: string;
  availability: string;
  query: string;
  onCategoryChange: (value: string) => void;
  onAvailabilityChange: (value: string) => void;
  onQueryChange: (value: string) => void;
  onReset: () => void;
}

function FilterGroup({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return (
    <fieldset className="mt-6">
      <legend className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">{label}</legend>
      <div className="space-y-1">
        {options.map((option) => (
          <label key={option} className={`flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm ${value === option ? "bg-teal-50 font-semibold text-teal-800" : "text-slate-600 hover:bg-slate-50"}`}>
            <input type="radio" checked={value === option} onChange={() => onChange(option)} className="accent-teal-700" />{option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function EquipmentFilters({ category, availability, query, onCategoryChange, onAvailabilityChange, onQueryChange, onReset }: EquipmentFiltersProps) {
  return (
    <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <p className="font-bold text-slate-900">Filters</p>
        <button onClick={onReset} className="text-xs font-bold text-teal-700">Reset</button>
      </div>
      <label className="relative block">
        <Icon name="search" className="absolute left-3 top-3 size-4 text-slate-400" />
        <input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Search equipment…" className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-600" />
      </label>
      <FilterGroup label="Category" value={category} onChange={onCategoryChange} options={equipmentCategories} />
      <FilterGroup label="Availability" value={availability} onChange={onAvailabilityChange} options={equipmentAvailability} />
      <div className="mt-6 border-t border-slate-100 pt-5">
        <div className="flex justify-between text-sm font-semibold"><span>Booking duration</span><span className="text-teal-700">1–14 days</span></div>
        <input aria-label="Maximum booking duration" type="range" min="1" max="14" defaultValue="14" className="mt-4 w-full accent-teal-700" />
        <p className="mt-2 text-xs leading-5 text-slate-500">Limits adjust automatically by equipment category.</p>
      </div>
    </aside>
  );
}
