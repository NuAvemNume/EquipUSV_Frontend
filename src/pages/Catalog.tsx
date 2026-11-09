import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, DashboardShell, Icon } from "../components/ui";
import EquipmentCatalog from "../components/catalog/EquipmentCatalog";
import EquipmentDetailModal from "../components/catalog/EquipmentDetailModal";
import EquipmentFilters, { allCategories, allStatuses } from "../components/catalog/EquipmentFilters";
import { fetchEquipment } from "../data/equipmentApi";
import { groupEquipment, type EquipmentGroup, type Equipment } from "../data/equipment";

export default function Catalog() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [category, setCategory] = useState(allCategories);
  const [status, setStatus] = useState(allStatuses);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<EquipmentGroup | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const loadEquipment = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setItems(await fetchEquipment());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load equipment.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEquipment();
  }, [loadEquipment]);

  const groups = useMemo(() => groupEquipment(items), [items]);
  const filtered = useMemo(
    () => groups.filter((item) =>
      (category === allCategories || item.category === category) &&
      (status === allStatuses || item.statuses.includes(status as Equipment["status"])) &&
      `${item.name} ${item.description ?? ""} ${item.category}`.toLowerCase().includes(query.toLowerCase()),
    ),
    [category, groups, query, status],
  );

  function resetFilters() {
    setCategory(allCategories);
    setStatus(allStatuses);
    setQuery("");
  }

  return (
    <DashboardShell>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-sm font-semibold text-teal-700">Equipment catalog</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">University inventory</h1>
          <p className="mt-2 text-sm text-slate-500">Browse equipment models and see how many individual units are available.</p>
        </div>
        <Button variant="secondary" onClick={() => navigate("/reservations")}><Icon name="calendar" /> Reservations</Button>
      </div>

      {loading ? (
        <div className="grid min-h-64 place-items-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500">Loading equipment…</div>
      ) : error ? (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-800" role="alert"><span>{error}</span><Button variant="secondary" onClick={() => void loadEquipment()}>Retry</Button></div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[260px_1fr]">
          <EquipmentFilters category={category} status={status} query={query} onCategoryChange={setCategory} onStatusChange={setStatus} onQueryChange={setQuery} onReset={resetFilters} />
          <EquipmentCatalog items={filtered} totalCount={groups.length} onSelect={setSelected} />
        </div>
      )}

      {selected && <EquipmentDetailModal item={selected} onClose={() => setSelected(null)} />}
    </DashboardShell>
  );
}
