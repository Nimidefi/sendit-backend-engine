import type { OrderStatus, Role } from "./types";

export function formatNaira(value: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  picked_up: "Picked Up",
  in_transit: "In Transit",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function statusLabel(s: OrderStatus): string {
  return STATUS_LABELS[s] ?? s;
}

const ROLE_LABELS: Record<Role, string> = {
  Sender: "Sender",
  Driver: "Driver",
  Admin: "Admin",
};

export function roleLabel(r: Role): string {
  return ROLE_LABELS[r] ?? r;
}
