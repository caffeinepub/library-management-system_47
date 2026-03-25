import type { Identity } from "@icp-sdk/core/agent";
import type React from "react";
import { createContext, useContext } from "react";
import {
  InternetIdentityProvider,
  useInternetIdentity,
} from "../hooks/useInternetIdentity";

interface AuthContextType {
  login: () => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  identity: Identity | undefined;
}

const AuthContext = createContext<AuthContextType | null>(null);

function AuthContextProvider({ children }: { children: React.ReactNode }) {
  const { login, clear, loginStatus, identity, isInitializing } =
    useInternetIdentity();

  const isAuthenticated = loginStatus === "success" && !!identity;
  const isLoading = isInitializing || loginStatus === "logging-in";

  return (
    <AuthContext.Provider
      value={{
        login,
        logout: clear,
        isAuthenticated,
        isLoading,
        identity,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <InternetIdentityProvider>
      <AuthContextProvider>{children}</AuthContextProvider>
    </InternetIdentityProvider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
