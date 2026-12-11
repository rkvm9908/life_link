export type UserRole = "admin" | "staff" | "donor" | "recipient";

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  full_name: string;
  phone: string;
  role: "donor" | "recipient";
  password: string;
}

export interface AuthUser {
  id: number;
  email: string;
  full_name: string;
  phone: string;
  role: UserRole;
  date_joined: string;
}

export type RegisteredUser = Omit<AuthUser, "date_joined">;

export interface RefreshResponse {
  access: string;
  refresh?: string;
}