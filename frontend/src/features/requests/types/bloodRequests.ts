import type { BloodGroup } from "../../inventory/types/inventory";
import type { BloodComponent } from "../../inventory/types/bloodInventory";

export type RequestUrgency = "routine" | "urgent" | "emergency";

export type RequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "partially_fulfilled"
  | "fulfilled"
  | "cancelled";

export interface BloodRequest {
  id: number;
  requested_by: number;
  requested_by_name: string;
  hospital: number;
  hospital_name: string;
  blood_group: BloodGroup;
  component: BloodComponent;
  requested_volume_ml: number;
  fulfilled_volume_ml: number;
  urgency: RequestUrgency;
  required_by: string;
  status: RequestStatus;
  reason: string;
  rejection_reason: string;
  reviewed_by: number | null;
  reviewed_at: string | null;
  fulfilled_at: string | null;
  allocations: BloodRequestAllocation[];
  events: BloodRequestEvent[];
  created_at: string;
  updated_at: string;
}

export interface BloodRequestAllocation {
  id: number;
  blood_unit: number;
  blood_group: string;
  component: string;
  allocated_volume_ml: number;
  expires_on: string;
  created_at: string;
}

export interface BloodRequestEvent {
  id: number;
  actor: number | null;
  actor_name: string | null;
  action: string;
  note: string;
  created_at: string;
}

export interface HospitalOption {
  id: number;
  name: string;
  city: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface RequestFilters {
  page: number;
  status: string;
  blood_group: string;
  urgency: string;
}

export interface CreateRequestPayload {
  hospital: number;
  blood_group: BloodGroup;
  component: BloodComponent;
  requested_volume_ml: number;
  urgency: RequestUrgency;
  required_by: string;
  reason: string;
}