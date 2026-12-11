import type { BloodGroup } from "./inventory";

export type BloodComponent =
  | "whole_blood"
  | "rbc"
  | "plasma"
  | "platelets";

export type BloodUnitStatus =
  | "available"
  | "reserved"
  | "used"
  | "expired"
  | "discarded";

export interface BloodUnit {
  id: number;
  blood_group: BloodGroup;
  component: BloodComponent;
  volume_ml: number;
  collected_on: string;
  expires_on: string;
  status: BloodUnitStatus;
  donor: number | null;
  donor_name: string | null;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface InventoryStockItem {
  units: number;
  volume_ml: number;
}

export type InventoryStock = Record<BloodGroup, InventoryStockItem>;

export interface InventoryPageResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface InventoryFilters {
  page: number;
  blood_group: string;
  component: string;
  status: string;
  expires_before: string;
  expires_after: string;
}

export interface CreateBloodUnitPayload {
  blood_group: BloodGroup;
  component: BloodComponent;
  volume_ml: number;
  collected_on: string;
  expires_on?: string;
}