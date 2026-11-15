import { equipmentCategories, type EquipmentCategory } from "./equipment";

const storageKey = "equipusv.borrowings.v1";
export const borrowingAgreementVersion = "1.3";

export interface BorrowingRecord {
  id: string;
  equipmentId: string;
  equipmentName: string;
  equipmentCategory: EquipmentCategory;
  borrowerName?: string;
  borrowedAt: string;
  dueAt: string;
  acknowledgedAt: string;
  agreementVersion: string;
  returnedAt: string | null;
}

function isBorrowingRecord(value: unknown): value is BorrowingRecord {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return typeof record.id === "string" &&
    typeof record.equipmentId === "string" &&
    typeof record.equipmentName === "string" &&
    typeof record.equipmentCategory === "string" &&
    equipmentCategories.includes(record.equipmentCategory as EquipmentCategory) &&
    (record.borrowerName === undefined || typeof record.borrowerName === "string") &&
    typeof record.borrowedAt === "string" &&
    typeof record.dueAt === "string" &&
    typeof record.acknowledgedAt === "string" &&
    typeof record.agreementVersion === "string" &&
    (record.returnedAt === null || typeof record.returnedAt === "string");
}

export function readBorrowings(): BorrowingRecord[] {
  try {
    const storedValue: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(storedValue) ? storedValue.filter(isBorrowingRecord) : [];
  } catch {
    return [];
  }
}

export function saveBorrowing(record: BorrowingRecord): BorrowingRecord[] {
  const updatedRecords = [...readBorrowings(), record];
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(updatedRecords));
  } catch {
    throw new Error("Could not save this reservation in this browser. Check browser storage settings and try again.");
  }
  return updatedRecords;
}

export function returnBorrowing(recordId: string): BorrowingRecord[] {
  const returnedAt = new Date().toISOString();
  const updatedRecords = readBorrowings().map((record) => record.id === recordId ? { ...record, returnedAt } : record);
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(updatedRecords));
  } catch {
    throw new Error("Could not update this reservation in this browser. Check browser storage settings and try again.");
  }
  return updatedRecords;
}
