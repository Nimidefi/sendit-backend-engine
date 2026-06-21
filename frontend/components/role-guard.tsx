"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthStore } from "@/lib/auth-store";
import type { Role } from "@/lib/types";

interface Props {
  allow: Role[];
  children: React.ReactNode;
}

/**
 * Client-side guard. For role-specific routes (e.g. /admin/*, /driver/*).
 * If the current user's role isn't in `allow`, redirect to /dashboard.
 */
export function RoleGuard({ allow, children }: Props) {
  const role = useAuthStore((s) => s.role);
  const router = useRouter();

  useEffect(() => {
    if (role && !allow.includes(role)) {
      router.replace("/dashboard");
    }
  }, [role, allow, router]);

  if (!role || !allow.includes(role)) {
    return (
      <div className="flex h-[50vh] items-center justify-center text-muted-foreground">
        Redirecting…
      </div>
    );
  }
  return <>{children}</>;
}
