
export interface Hospital {
  id: number;
  name: string;
  address: string;
  city: string;
  pincode: string;
  contact_person: string;
  phone: string;
  email: string;
  is_active: boolean;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export type HospitalPayload = Omit<
  Hospital,
  "id" | "created_by" | "created_at" | "updated_at"
>;

export interface HospitalListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Hospital[];
}
