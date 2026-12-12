
import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useMutation } from "@tanstack/react-query";

import { authApi } from "../api/authApi";
import { AuthContext } from "./authContext";
import { tokenStore } from "../utils/tokenStore";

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
  const [isInitializing, setIsInitializing] = useState(true);

  // Restore the login session after a browser refresh.
  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      const refreshToken = tokenStore.getRefreshToken();

      if (!refreshToken) {
        if (isMounted) {
          setUser(null);
          setIsInitializing(false);
        }
        return;
      }

      try {
        // If the access token is missing, the Axios interceptor
        // automatically uses the saved refresh token.
        const currentUser = await authApi.getCurrentUser();

        if (isMounted) {
          setUser(currentUser);
        }
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsInitializing(false);
        }
      }
    }

    void restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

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
      isInitializing,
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
      isInitializing,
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
