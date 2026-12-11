import type { AuthTokens } from "../types/auth";

let accessToken: string | null = null;
let refreshToken: string | null = null;

export const tokenStore = {
  getAccessToken(): string | null {
    return accessToken;
  },

  getRefreshToken(): string | null {
    return refreshToken;
  },

  setTokens(tokens: AuthTokens): void {
    accessToken = tokens.access;
    refreshToken = tokens.refresh;
  },

  clear(): void {
    accessToken = null;
    refreshToken = null;
  },
};