export const equipmentCategories = [
  "COMPUTERS",
  "ELECTRONICS",
  "MEASUREMENT_TOOLS",
  "NETWORKING",
  "PERIPHERALS",
  "LAB_KITS",
  "OTHER",
] as const;

export const equipmentStatuses = ["AVAILABLE", "BORROWED", "BROKEN"] as const;

export type EquipmentCategory = (typeof equipmentCategories)[number];
export type EquipmentStatus = (typeof equipmentStatuses)[number];

export interface Equipment {
  id: string;
  name: string;
  description: string | null;
  category: EquipmentCategory;
  status: EquipmentStatus;
}

export type EquipmentInput = Omit<Equipment, "id">;

export function formatEquipmentValue(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
