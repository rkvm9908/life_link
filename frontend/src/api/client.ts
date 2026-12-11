import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";

import { tokenStore } from "../features/auth/utils/tokenStore";
import type { RefreshResponse } from "../features/auth/types/auth";

declare module "axios" {
  interface InternalAxiosRequestConfig {
    _retry?: boolean;
  }
}

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ??
  "http://127.0.0.1:8000/api/v1"
).replace(/\/+$/, "");

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  const currentRefreshToken = tokenStore.getRefreshToken();

  if (!currentRefreshToken) {
    throw new Error("No refresh token available.");
  }

  // Use the plain Axios instance so refresh failures cannot
  // recursively trigger the response interceptor.
  const response = await axios.post<RefreshResponse>(
    `${API_BASE_URL}/auth/refresh/`,
    {
      refresh: currentRefreshToken,
    },
    {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: 15000,
    },
  );

  const { access, refresh } = response.data;

  tokenStore.setTokens({
    access,
    refresh: refresh ?? currentRefreshToken,
  });

  return access;
}

apiClient.interceptors.request.use((config) => {
  const accessToken = tokenStore.getAccessToken();

  if (accessToken) {
    config.headers.set("Authorization", `Bearer ${accessToken}`);
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | InternalAxiosRequestConfig
      | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes("/auth/login/") ||
      originalRequest.url?.includes("/auth/register/") ||
      originalRequest.url?.includes("/auth/refresh/")
    ) {
      return Promise.reject(error);
    }

    if (!tokenStore.getRefreshToken()) {
      tokenStore.clear();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // Concurrent 401 responses share one refresh request.
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }

      const newAccessToken = await refreshPromise;

      originalRequest.headers.set(
        "Authorization",
        `Bearer ${newAccessToken}`,
      );

      return apiClient(originalRequest);
    } catch (refreshError) {
      tokenStore.clear();
      return Promise.reject(refreshError);
    }
  },
);