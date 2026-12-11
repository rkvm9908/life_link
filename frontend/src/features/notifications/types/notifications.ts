import type { BloodGroup } from "../../inventory/types/inventory";

export type AlertBloodComponent =
  | "whole_blood"
  | "rbc"
  | "plasma"
  | "platelets";

export interface LowStockAlert {
  blood_group: BloodGroup;
  available_units: number;
  threshold: number;
}

export interface ExpiringUnitAlert {
  id: number;
  blood_group: BloodGroup;
  component: AlertBloodComponent;
  volume_ml: number;
  expires_on: string;
  days_until_expiry: number;
}

export interface InventoryAlertsResponse {
  generated_at: string;
  low_stock_threshold: number;
  summary: {
    low_stock_groups: number;
    expiring_units: number;
  };
  low_stock: LowStockAlert[];
  expiring_units: ExpiringUnitAlert[];
}