"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/auth-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Truck, LogOut, Package, MapPin, Users, LineChart, Bell, Settings } from "lucide-react";
import type { Role } from "@/lib/types";

const NAV_BY_ROLE: Record<Role, { href: string; label: string; icon: React.ReactNode }[]> = {
  Sender: [
    { href: "/dashboard", label: "Dashboard", icon: <Truck className="h-4 w-4" /> },
    { href: "/orders", label: "My Orders", icon: <Package className="h-4 w-4" /> },
    { href: "/orders/new", label: "New Order", icon: <MapPin className="h-4 w-4" /> },
  ],
  Driver: [
    { href: "/dashboard", label: "Dashboard", icon: <Truck className="h-4 w-4" /> },
    { href: "/driver/available", label: "Available", icon: <Package className="h-4 w-4" /> },
    { href: "/driver/active", label: "Active", icon: <MapPin className="h-4 w-4" /> },
  ],
  Admin: [
    { href: "/dashboard", label: "Dashboard", icon: <Truck className="h-4 w-4" /> },
    { href: "/admin/users", label: "Users", icon: <Users className="h-4 w-4" /> },
    { href: "/admin/orders", label: "Orders", icon: <Package className="h-4 w-4" /> },
    { href: "/admin/pricing", label: "Pricing", icon: <LineChart className="h-4 w-4" /> },
  ],
};

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const role = useAuthStore((s) => s.role);
  const clear = useAuthStore((s) => s.clear);

  if (!role) return null;
  const items = NAV_BY_ROLE[role];

  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 md:px-8">
        {/* Brand — single-tone blue, Lexend for tracking-tight feel */}
        <Link href="/dashboard" className="text-xl font-bold tracking-tight text-primary">
          SendIT
        </Link>

        {/* Role-aware nav items */}
        <nav className="hidden flex-1 items-center gap-1 sm:flex">
          {items.map((it) => {
            const active = pathname === it.href || pathname.startsWith(it.href + "/");
            return (
              <Link
                key={it.href}
                href={it.href}
                className={cn(
                  "inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-primary/5 hover:text-foreground",
                )}
              >
                {it.icon}
                {it.label}
              </Link>
            );
          })}
        </nav>

        {/* Right-side actions */}
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Notifications">
            <Bell className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Settings" className="hidden sm:inline-flex">
            <Settings className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              clear();
              router.push("/");
            }}
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </div>
      </div>
    </header>
  );
}
