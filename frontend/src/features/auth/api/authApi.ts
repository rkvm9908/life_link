
import { apiClient } from "../../../api/client";
import { tokenStore } from "../utils/tokenStore";

import type {
  AuthTokens,
  AuthUser,
  LoginCredentials,
  RegisterPayload,
  RegisteredUser,
} from "../types/auth";

interface PasswordResetResponse {
  detail: string;
}

interface PasswordResetConfirmPayload {
  uid: string;
  token: string;
  new_password: string;
}

export const authApi = {
  async login(credentials: LoginCredentials): Promise<AuthTokens> {
    const response = await apiClient.post<AuthTokens>(
      "/auth/login/",
      credentials,
    );

    tokenStore.setTokens(response.data);
    return response.data;
  },

  async register(payload: RegisterPayload): Promise<RegisteredUser> {
    const response = await apiClient.post<RegisteredUser>(
      "/auth/register/",
      payload,
    );

    return response.data;
  },

  async getCurrentUser(): Promise<AuthUser> {
    const response = await apiClient.get<AuthUser>("/auth/me/");
    return response.data;
  },

  async requestPasswordReset(email: string): Promise<PasswordResetResponse> {
    const response = await apiClient.post<PasswordResetResponse>(
      "/auth/password-reset/",
      { email },
    );

    return response.data;
  },

  async confirmPasswordReset(
    payload: PasswordResetConfirmPayload,
  ): Promise<PasswordResetResponse> {
    const response = await apiClient.post<PasswordResetResponse>(
      "/auth/password-reset/confirm/",
      payload,
    );

    return response.data;
  },

  logout(): void {
    tokenStore.clear();
  },
};
