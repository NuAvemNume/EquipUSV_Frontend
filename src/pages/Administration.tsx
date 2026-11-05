import { useMemo, useState, type FormEvent } from "react";
import { Button, DashboardShell, Field, Icon, ModalShell, Status } from "../components/ui";
import { useToast } from "../components/ToastContext";
import { equipment as initialEquipment, type Equipment, type EquipmentStatus } from "../data/equipment";

type AdminTab = "inventory" | "rentals" | "reports";
type AdminDialog = "equipment" | "return" | "damage" | null;

export default function Administration() {
  const [tab, setTab] = useState<AdminTab>("inventory");
  const [dialog, setDialog] = useState<AdminDialog>(null);
  const [items, setItems] = useState(initialEquipment);
  const notify = useToast();

  function addEquipment(item: Equipment) {
    setItems((current) => [item, ...current]);
    setDialog(null);
    notify("Equipment record saved successfully.");
  }

  function markForMaintenance(assetId: string) {
    setItems((current) =>
      current.map((item) =>
        item.assetId === assetId ? { ...item, status: "Maintenance" } : item,
      ),
    );
    const item = items.find((equipmentItem) => equipmentItem.assetId === assetId);
    notify(`${item?.name ?? "Equipment"} marked for maintenance.`);
  }

  return (
    <DashboardShell admin>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="rounded-md bg-teal-100 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-teal-800">
              Admin workspace
            </span>
            <span className="text-xs text-slate-500">Inventory control</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Operations overview</h1>
        </div>
        <Button onClick={() => setDialog("equipment")}>
          <Icon name="plus" /> Add equipment
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Total stock" value={`${248 + items.length - initialEquipment.length}`} note="+12 this month" tone="teal" />
        <Metric label="Items in use" value="64" note="26% utilization" tone="blue" />
        <Metric label="In maintenance" value="9" note="3 due today" tone="amber" />
        <Metric label="Broken / damaged" value="4" note="Requires action" tone="rose" />
      </div>

      <div className="mt-8 flex gap-6 overflow-x-auto border-b border-slate-300">
        {([
          ["inventory", "Equipment"],
          ["rentals", "Active rentals"],
          ["reports", "Reports & delays"],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`shrink-0 border-b-2 px-1 pb-3 text-sm font-bold ${tab === key ? "border-teal-700 text-slate-950" : "border-transparent text-slate-500"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "inventory" && (
        <InventoryTable
          items={items}
          onEdit={() => setDialog("equipment")}
          onMaintenance={markForMaintenance}
        />
      )}
      {tab === "rentals" && <RentalsTable onCheckIn={() => setDialog("return")} />}
      {tab === "reports" && <Reports onContact={(name) => notify(`Reminder sent to ${name}.`)} />}

      {dialog === "equipment" && (
        <EquipmentModal onClose={() => setDialog(null)} onSave={addEquipment} />
      )}
      {dialog === "return" && (
        <ReturnModal
          onClose={() => setDialog(null)}
          onConfirm={() => {
            setDialog(null);
            notify("Check-in complete. Item is now available.");
          }}
          onDamage={() => setDialog("damage")}
        />
      )}
      {dialog === "damage" && (
        <DamageModal
          onClose={() => setDialog(null)}
          onConfirm={() => {
            setDialog(null);
            notify("Damage report created and fee workflow started.");
          }}
        />
      )}
    </DashboardShell>
  );
}

interface MetricProps {
  label: string;
  value: string;
  note: string;
  tone: "teal" | "blue" | "amber" | "rose";
}

function Metric({ label, value, note, tone }: MetricProps) {
  const iconTone = {
    teal: "bg-teal-50 text-teal-700",
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    rose: "bg-rose-50 text-rose-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{value}</p>
        </div>
        <span className={`rounded-xl p-2.5 ${iconTone[tone]}`}>
          <Icon name="box" />
        </span>
      </div>
      <p className={`mt-4 text-xs font-semibold ${tone === "rose" ? "text-rose-600" : "text-slate-400"}`}>
        {note}
      </p>
    </div>
  );
}

interface InventoryTableProps {
  items: Equipment[];
  onEdit: () => void;
  onMaintenance: (assetId: string) => void;
}

function InventoryTable({ items, onEdit, onMaintenance }: InventoryTableProps) {
  const [query, setQuery] = useState("");
  const filteredItems = useMemo(
    () =>
      items.filter((item) =>
        `${item.name} ${item.assetId} ${item.category}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [items, query],
  );

  function exportCsv() {
    const rows = [
      ["Asset", "Asset ID", "Category", "Status", "Max booking days"],
      ...filteredItems.map((item) => [
        item.name,
        item.assetId,
        item.category,
        item.status,
        String(item.maxBookingDays),
      ]),
    ];
    const csv = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "equipusv-inventory.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
        <label className="relative">
          <Icon name="search" className="absolute left-3 top-2.5 size-4 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search asset or ID…"
            className="w-64 rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-teal-600"
          />
        </label>
        <Button variant="secondary" onClick={exportCsv}>
          Export CSV
        </Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-200 text-left text-sm">
          <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="p-4">Asset</th>
              <th className="p-4">Category</th>
              <th className="p-4">Status</th>
              <th className="p-4">Bookings</th>
              <th className="p-4">Last serviced</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredItems.map((item) => (
              <tr key={item.assetId} className="hover:bg-slate-50/80">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <img src={item.image} className="size-10 rounded-lg object-cover" alt="" />
                    <div>
                      <p className="font-bold text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-400">{item.assetId}</p>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-slate-500">{item.category}</td>
                <td className="p-4">
                  <Status value={item.status} />
                </td>
                <td className="p-4 text-slate-600">{Math.floor(item.maxBookingDays * 4.7)}</td>
                <td className="p-4 text-slate-500">Oct 18, 2026</td>
                <td className="p-4 text-right">
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={onEdit}
                      className="rounded-lg px-3 py-2 text-xs font-bold text-teal-700 hover:bg-teal-50"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onMaintenance(item.assetId)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
                      aria-label={`Mark ${item.name} for maintenance`}
                    >
                      <Icon name="more" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface RentalsTableProps {
  onCheckIn: () => void;
}

function RentalsTable({ onCheckIn }: RentalsTableProps) {
  const rows = [
    ["Alex Morgan", "Sony Alpha A7 IV", "Today, 17:00", "On time"],
    ["Jamie Lee", "RØDE Podcast Studio", "Today, 14:00", "Overdue"],
    ["Taylor Kim", "MacBook Pro 14″", "Nov 27, 12:00", "On time"],
  ];

  return (
    <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-190 text-left text-sm">
        <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
          <tr>
            <th className="p-4">Borrower</th>
            <th className="p-4">Equipment</th>
            <th className="p-4">Due</th>
            <th className="p-4">Health</th>
            <th className="p-4 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map(([borrower, item, due, status]) => (
            <tr key={borrower}>
              <td className="p-4">
                <p className="font-bold text-slate-900">{borrower}</p>
                <p className="text-xs text-slate-400">student@usv.ro</p>
              </td>
              <td className="p-4 font-medium">{item}</td>
              <td className="p-4 text-slate-500">{due}</td>
              <td className="p-4">
                <Status value={status} />
              </td>
              <td className="p-4 text-right">
                <Button variant="secondary" onClick={onCheckIn}>
                  Verify / check in
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface ReportsProps {
  onContact: (name: string) => void;
}

function Reports({ onContact }: ReportsProps) {
  const utilization = [
    ["Cameras", "82%"],
    ["Audio", "67%"],
    ["Computing", "74%"],
    ["Presentation", "41%"],
  ];
  const overdueUsers = ["Jamie Lee · 3h overdue", "Chris Doe · 1 day overdue", "Sam Patel · 2 days overdue"];

  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-900">Equipment utilization</p>
            <p className="mt-1 text-xs text-slate-500">Last 30 days by category</p>
          </div>
          <Icon name="chart" className="text-teal-700" />
        </div>
        <div className="mt-8 space-y-5">
          {utilization.map(([label, value]) => (
            <div key={label}>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-semibold">{label}</span>
                <span>{value}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100">
                <div className="h-2 rounded-full bg-teal-600" style={{ width: value }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-rose-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-950">Overdue users</h2>
          <span className="rounded-full bg-rose-100 px-2 py-1 text-xs font-bold text-rose-700">
            3 delays
          </span>
        </div>
        <div className="mt-5 divide-y divide-slate-100">
          {overdueUsers.map((user, index) => {
            const [name] = user.split(" · ");
            return (
              <div className="flex items-center justify-between gap-3 py-4" key={user}>
                <div>
                  <p className="text-sm font-semibold">{user}</p>
                  <p className="text-xs text-slate-400">Reminder {index ? "sent" : "pending"}</p>
                </div>
                <Button variant="ghost" onClick={() => onContact(name)}>
                  Contact
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface EquipmentModalProps {
  onClose: () => void;
  onSave: (item: Equipment) => void;
}

function EquipmentModal({ onClose, onSave }: EquipmentModalProps) {
  const [status, setStatus] = useState<EquipmentStatus>("Available");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const category = String(formData.get("category") ?? "Cameras");
    onSave({
      name: String(formData.get("name") ?? "New equipment"),
      category,
      status,
      assetId: String(formData.get("assetId") ?? "NEW-000").toUpperCase(),
      maxBookingDays: Number(formData.get("maxBookingDays") ?? 7),
      image:
        "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
    });
  }

  return (
    <ModalShell title="Equipment record" eyebrow="Inventory management" onClose={onClose}>
      <form onSubmit={handleSubmit} className="grid gap-4 p-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Equipment name" name="name" placeholder="e.g. Sony Alpha A7 IV" required />
        </div>
        <label className="text-sm font-semibold text-slate-700">
          Category
          <select
            name="category"
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 font-normal"
          >
            <option>Cameras</option>
            <option>Audio</option>
            <option>Video</option>
            <option>Computing</option>
            <option>Presentation</option>
          </select>
        </label>
        <Field label="Asset ID" name="assetId" placeholder="CAM-000" required />
        <Field label="Stock quantity" name="quantity" type="number" defaultValue="1" min="1" />
        <Field
          label="Maximum booking (days)"
          name="maxBookingDays"
          type="number"
          defaultValue="7"
          min="1"
          required
        />
        <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
          <p className="text-sm font-bold">Initial state</p>
          <label className="mt-3 flex items-center gap-2 text-sm text-slate-600">
            <input
              type="radio"
              checked={status === "Available"}
              onChange={() => setStatus("Available")}
              className="accent-teal-700"
            />
            Available for reservations
          </label>
          <label className="mt-2 flex items-center gap-2 text-sm text-slate-600">
            <input
              type="radio"
              checked={status === "Maintenance"}
              onChange={() => setStatus("Maintenance")}
              className="accent-teal-700"
            />
            Maintenance / unavailable
          </label>
        </div>
        <div className="flex justify-end gap-3 sm:col-span-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save equipment</Button>
        </div>
      </form>
    </ModalShell>
  );
}

interface ReturnModalProps {
  onClose: () => void;
  onConfirm: () => void;
  onDamage: () => void;
}

function ReturnModal({ onClose, onConfirm, onDamage }: ReturnModalProps) {
  const [condition, setCondition] = useState<"ok" | "damage">("ok");

  return (
    <ModalShell title="Return & inspection" eyebrow="Check-in · CAM-042" onClose={onClose}>
      <div className="p-6">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
          <img src={initialEquipment[0].image} className="size-14 rounded-lg object-cover" alt="" />
          <div>
            <p className="font-bold text-slate-950">Sony Alpha A7 IV</p>
            <p className="text-xs text-slate-500">Rented by Alex Morgan · Due today</p>
          </div>
        </div>
        <p className="mt-6 text-sm font-bold text-slate-900">Inspection outcome</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <button
            onClick={() => setCondition("ok")}
            className={`rounded-xl border p-4 text-left ${condition === "ok" ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/10" : "border-slate-200"}`}
          >
            <span className="flex items-center gap-2 font-bold text-emerald-700">
              <Icon name="check" /> No defects
            </span>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Confirm return, mark available, and email user.
            </p>
          </button>
          <button
            onClick={() => setCondition("damage")}
            className={`rounded-xl border p-4 text-left ${condition === "damage" ? "border-rose-500 bg-rose-50 ring-2 ring-rose-500/10" : "border-slate-200"}`}
          >
            <span className="flex items-center gap-2 font-bold text-rose-700">
              <Icon name="alert" /> Defective / damaged
            </span>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Document damage and start fee workflow.
            </p>
          </button>
        </div>
        <label className="mt-5 block text-sm font-semibold text-slate-700">
          Inspection notes
          <textarea
            rows={3}
            className="mt-2 w-full resize-none rounded-xl border border-slate-200 p-3 font-normal outline-none focus:border-teal-600"
            placeholder="Accessories checked, condition notes…"
          />
        </label>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant={condition === "damage" ? "danger" : "primary"} onClick={condition === "damage" ? onDamage : onConfirm}>
            {condition === "damage" ? "Open damage report" : "Confirm return"}
          </Button>
        </div>
      </div>
    </ModalShell>
  );
}

interface DamageModalProps {
  onClose: () => void;
  onConfirm: () => void;
}

function DamageModal({ onClose, onConfirm }: DamageModalProps) {
  return (
    <ModalShell title="Damage report" eyebrow="Secondary inspection" onClose={onClose}>
      <div className="p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">
            Equipment status
            <select className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 font-normal">
              <option>Broken / unavailable</option>
              <option>Maintenance required</option>
            </select>
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Severity
            <select className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 font-normal">
              <option>Moderate</option>
              <option>Minor</option>
              <option>Severe</option>
            </select>
          </label>
        </div>
        <label className="mt-4 block text-sm font-semibold text-slate-700">
          Damage description
          <textarea
            rows={4}
            className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal"
            placeholder="Describe visible and functional defects…"
          />
        </label>
        <label className="mt-4 flex items-start gap-3 rounded-xl bg-rose-50 p-4 text-sm text-rose-900">
          <input type="checkbox" defaultChecked className="mt-1 accent-rose-700" />
          <span>
            <b>Start in-person fee collection workflow</b>
            <br />
            The borrower will receive instructions to visit the Equipment Office. No online payment
            will be requested.
          </span>
        </label>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            Submit damage report
          </Button>
        </div>
      </div>
    </ModalShell>
  );
}
