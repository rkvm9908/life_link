import {
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useMutation } from "@tanstack/react-query";

import { authApi } from "../api/authApi";
import { AuthContext } from "./authContext";

import type {
  AuthUser,
  LoginCredentials,
  RegisterPayload,
} from "../types/auth";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);

  const {
    mutateAsync: loginAsync,
    isPending: isLoggingIn,
  } = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      await authApi.login(credentials);

      try {
        return await authApi.getCurrentUser();
      } catch (error) {
        authApi.logout();
        throw error;
      }
    },
    onSuccess: (authenticatedUser) => {
      setUser(authenticatedUser);
    },
  });

  const {
    mutateAsync: registerAsync,
    isPending: isRegistering,
  } = useMutation({
    mutationFn: (payload: RegisterPayload) => authApi.register(payload),
  });

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoggingIn,
      isRegistering,

      login: async (credentials: LoginCredentials) => {
        await loginAsync(credentials);
      },

      register: async (payload: RegisterPayload) => {
        return registerAsync(payload);
      },

      logout: () => {
        authApi.logout();
        setUser(null);
      },
    }),
    [
      user,
      isLoggingIn,
      isRegistering,
      loginAsync,
      registerAsync,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}