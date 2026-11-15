import { apiRequest } from "./api";
import type { Equipment, EquipmentBatchInput, EquipmentInput } from "./equipment";

export function fetchEquipment() { return apiRequest<Equipment[]>("/equipment"); }
export function createEquipmentBatch(equipment: EquipmentBatchInput) {
  return apiRequest<Equipment[]>("/equipment/batch", { method: "POST", body: JSON.stringify(equipment) });
}
export function updateEquipment(id: string, equipment: EquipmentInput) {
  return apiRequest<Equipment>("/equipment/" + encodeURIComponent(id), { method: "PUT", body: JSON.stringify(equipment) });
}
export function deleteEquipment(id: string) {
  return apiRequest<void>("/equipment/" + encodeURIComponent(id), { method: "DELETE" });
}
