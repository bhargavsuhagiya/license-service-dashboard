import { useContext } from "react";
import { AuthContext } from "@/auth/authContext";
import type { AuthContextValue } from "@/types/auth.types";

/**
 * Custom hook providing access to the Keycloak authentication session and actions.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
