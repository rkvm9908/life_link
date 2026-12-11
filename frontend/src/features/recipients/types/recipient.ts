export interface RecipientProfile {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  date_of_birth: string | null;
  address: string;
  city: string;
  pincode: string;
  created_at: string;
  updated_at: string;
}

export interface RecipientProfilePayload {
  date_of_birth: string;
  address: string;
  city: string;
  pincode: string;
}