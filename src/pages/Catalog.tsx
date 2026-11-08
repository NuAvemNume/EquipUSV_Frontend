import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, DashboardShell, Icon } from "../components/ui";
import { useToast } from "../components/ToastContext";
import EquipmentCatalog from "../components/catalog/EquipmentCatalog";
import EquipmentDetailModal from "../components/catalog/EquipmentDetailModal";
import EquipmentFilters, { equipmentAvailability, equipmentCategories } from "../components/catalog/EquipmentFilters";
import ReservationModal from "../components/reservations/ReservationModal";
import { equipment, type Equipment } from "../data/equipment";

export default function Catalog() {
  const [category, setCategory] = useState(equipmentCategories[0]);
  const [availability, setAvailability] = useState(equipmentAvailability[0]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Equipment | null>(null);
  const [reservation, setReservation] = useState<Equipment | null>(null);
  const notify = useToast();
  const navigate = useNavigate();
  const filtered = useMemo(
    () => equipment.filter((item) =>
      (category === equipmentCategories[0] || item.category === category) &&
      (availability === equipmentAvailability[0] || item.status === availability) &&
      `${item.name} ${item.assetId}`.toLowerCase().includes(query.toLowerCase()),
    ),
    [availability, category, query],
  );

  function resetFilters() {
    setCategory(equipmentCategories[0]);
    setAvailability(equipmentAvailability[0]);
    setQuery("");
  }

  function beginReservation(item: Equipment) {
    setSelected(null);
    setReservation(item);
  }

  return (
    <DashboardShell>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-sm font-semibold text-teal-700">Equipment catalog</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Find what you need</h1>
          <p className="mt-2 text-sm text-slate-500">Browse verified university equipment and reserve it in minutes.</p>
        </div>
        <Button variant="secondary" onClick={() => navigate("/reservations")}><Icon name="calendar" /> View my bookings</Button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[260px_1fr]">
        <EquipmentFilters category={category} availability={availability} query={query} onCategoryChange={setCategory} onAvailabilityChange={setAvailability} onQueryChange={setQuery} onReset={resetFilters} />
        <EquipmentCatalog items={filtered} onSelect={setSelected} onReserve={beginReservation} />
      </div>

      {selected && <EquipmentDetailModal item={selected} onClose={() => setSelected(null)} onReserve={beginReservation} />}
      {reservation && (
        <ReservationModal
          item={reservation}
          onClose={() => setReservation(null)}
          onConfirm={() => {
            setReservation(null);
            notify("Reservation confirmed. A confirmation email was sent.");
          }}
        />
      )}
    </DashboardShell>
  );
}
