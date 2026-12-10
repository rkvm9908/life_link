import { apiClient } from "../api/client";
import { tokenStore } from "./tokenStore";

import type {
  AuthTokens,
  AuthUser,
  LoginCredentials,
  RegisterPayload,
  RegisteredUser,
} from "../types/auth";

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

  logout(): void {
    tokenStore.clear();
  },
};