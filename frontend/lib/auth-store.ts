"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AuthSession, Role } from "./types";

interface AuthState {
  token: string | null;
  role: Role | null;
  /** user id decoded from the JWT `sub` claim. */
  userId: number | null;
  setSession: (session: AuthSession) => void;
  clear: () => void;
}

function decodeJwt(token: string): { sub?: string; role?: Role } {
  try {
    const part = token.split(".")[1];
    if (!part) return {};
    const padded = part.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(padded));
  } catch {
    return {};
  }
}

function writeRoleCookie(role: Role | null) {
  if (typeof document === "undefined") return;
  if (role) {
    document.cookie = `sendit-role=${role}; path=/; max-age=86400; samesite=lax`;
  } else {
    document.cookie = `sendit-role=; path=/; max-age=0; samesite=lax`;
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      role: null,
      userId: null,
      setSession: (session) => {
        const { sub, role: roleFromJwt } = decodeJwt(session.access_token);
        const role = session.role ?? roleFromJwt ?? null;
        set({ token: session.access_token, role, userId: sub ? Number(sub) : null });
        writeRoleCookie(role);
      },
      clear: () => {
        set({ token: null, role: null, userId: null });
        writeRoleCookie(null);
      },
    }),
    {
      name: "sendit-auth",
      storage: createJSONStorage(() => localStorage),
      // Re-mirror cookie on rehydrate so middleware sees the role after refresh.
      onRehydrateStorage: () => (state) => {
        writeRoleCookie(state?.role ?? null);
      },
    },
  ),
);
