export const equipmentCategories = [
  "COMPUTERS",
  "ELECTRONICS",
  "MEASUREMENT_TOOLS",
  "NETWORKING",
  "PERIPHERALS",
  "LAB_KITS",
  "OTHER",
] as const;

export const equipmentStatuses = ["AVAILABLE", "BORROWED", "BROKEN", "OUT_OF_STOCK"] as const;

export type EquipmentCategory = (typeof equipmentCategories)[number];
export type EquipmentStatus = (typeof equipmentStatuses)[number];

export interface Equipment {
  id: string;
  name: string;
  description: string | null;
  category: EquipmentCategory;
  status: EquipmentStatus;
  maxBorrowDays: number;
  imageData: string | null;
}

export type EquipmentInput = Omit<Equipment, "id">;

export interface EquipmentBatchInput extends EquipmentInput {
  quantity: number;
}

export interface EquipmentGroup {
  key: string;
  name: string;
  description: string | null;
  category: EquipmentCategory;
  maxBorrowDays: number;
  imageData: string | null;
  availableCount: number;
  totalCount: number;
  statuses: EquipmentStatus[];
  statusCounts: Partial<Record<EquipmentStatus, number>>;
  isOutOfStock: boolean;
}

export function groupEquipment(items: Equipment[], availableEquipmentIds?: ReadonlySet<string>): EquipmentGroup[] {
  const grouped = new Map<string, Equipment[]>();

  for (const item of items) {
    const isOutOfStock = item.status === "OUT_OF_STOCK";
    const key = JSON.stringify([
      item.category,
      item.name.trim().toLocaleLowerCase(),
      item.maxBorrowDays,
      isOutOfStock,
    ]);
    const group = grouped.get(key) ?? [];
    group.push(item);
    grouped.set(key, group);
  }

  return Array.from(grouped, ([key, units]) => {
    const first = units[0];
    const statusCounts: Partial<Record<EquipmentStatus, number>> = {};
    for (const unit of units) statusCounts[unit.status] = (statusCounts[unit.status] ?? 0) + 1;
    return {
      key,
      name: first.name,
      description: units.find((unit) => unit.description)?.description ?? null,
      category: first.category,
      maxBorrowDays: first.maxBorrowDays,
      imageData: units.find((unit) => unit.imageData)?.imageData ?? null,
      availableCount: units.filter((unit) =>
        availableEquipmentIds ? availableEquipmentIds.has(unit.id) : unit.status === "AVAILABLE",
      ).length,
      totalCount: units.length,
      statuses: Array.from(new Set(units.map((unit) => unit.status))),
      statusCounts,
      isOutOfStock: units.every((unit) => unit.status === "OUT_OF_STOCK"),
    };
  }).sort((first, second) => Number(first.isOutOfStock) - Number(second.isOutOfStock)
    || first.name.localeCompare(second.name));
}

export function formatEquipmentValue(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
