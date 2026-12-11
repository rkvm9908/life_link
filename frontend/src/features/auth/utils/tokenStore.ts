import type { AuthTokens } from "../types/auth";

const REFRESH_KEY = "lifelink-refresh";

function readRefreshToken(): string | null {
  try {
    return localStorage.getItem(REFRESH_KEY);
  } catch {
    return null;
  }
}

function writeRefreshToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(REFRESH_KEY, token);
    } else {
      localStorage.removeItem(REFRESH_KEY);
    }
  } catch {
    // Storage unavailable (private mode etc.): session just won't survive reload.
  }
}

// Access token lives in memory only. The refresh token is persisted so a page
// reload can silently restore the session.
let accessToken: string | null = null;
let refreshToken: string | null = readRefreshToken();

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
    writeRefreshToken(tokens.refresh);
  },

  clear(): void {
    accessToken = null;
    refreshToken = null;
    writeRefreshToken(null);
  },
};