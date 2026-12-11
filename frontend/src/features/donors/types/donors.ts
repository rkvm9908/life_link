import type { BloodGroup } from "../../inventory/types/inventory";

export interface DonorProfile {
  id: number;
  user: {
    id: number;
    full_name: string;
    email: string;
    phone: string;
  };
  blood_group: BloodGroup;
  date_of_birth: string;
  age: number;
  total_donations: number;
  total_donated_ml: number;
  weight_kg: string;
  city: string;
  pincode: string;
  last_donation_date: string | null;
  is_available: boolean;
  next_eligible_date: string | null;
  is_eligible: boolean;
  ineligible_reasons: string[];
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface DonorFilters {
  page: number;
  blood_group: string;
  city: string;
  is_available: string;
  eligible: string;
}

export interface DonorProfilePayload {
  blood_group: BloodGroup;
  date_of_birth: string;
  weight_kg: string;
  city: string;
  pincode: string;
  is_available: boolean;
}