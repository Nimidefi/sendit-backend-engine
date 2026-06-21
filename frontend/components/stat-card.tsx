import type { ReactNode } from "react";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  trend?: { value: string; direction: "up" | "flat" | "down" };
  iconTone?: "primary" | "accent" | "muted";
}

/**
 * Bento-style stat card used by the dashboard and admin overview.
 * Mirrors Stitch's stat-card pattern: icon in a colored circle, large number,
 * optional trend pill.
 */
export function StatCard({ label, value, icon, trend, iconTone = "primary" }: StatCardProps) {
  const toneClasses = {
    primary: "bg-primary/10 text-primary",
    accent: "bg-accent/10 text-accent",
    muted: "bg-muted text-muted-foreground",
  }[iconTone];

  return (
    <div className="rounded-xl border bg-card p-6 transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between">
        <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl", toneClasses)}>
          {icon}
        </div>
        {trend && <TrendPill {...trend} />}
      </div>
      <div className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="mt-1 font-display text-3xl font-bold tracking-tight">{value}</p>
      </div>
    </div>
  );
}

function TrendPill({ value, direction }: { value: string; direction: "up" | "flat" | "down" }) {
  const colorClass =
    direction === "up"
      ? "bg-emerald-50 text-emerald-700"
      : direction === "down"
      ? "bg-red-50 text-red-700"
      : "bg-muted text-muted-foreground";
  const Icon = direction === "flat" ? ArrowRight : ArrowUpRight;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold", colorClass)}>
      <Icon className="h-3 w-3" />
      {value}
    </span>
  );
}
