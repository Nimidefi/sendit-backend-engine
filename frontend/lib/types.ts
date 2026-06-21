export const ROLES = ["Sender", "Driver", "Admin"] as const;
export type Role = (typeof ROLES)[number];

export const ORDER_STATUSES = [
  "pending",
  "accepted",
  "picked_up",
  "in_transit",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: Role;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
}

export interface Order {
  id: number;
  tracking_number: string;
  sender_id: number;
  driver_id: number | null;
  pickup_address: string;
  dropoff_address: string;
  item_description: string;
  weight_kg: number;
  price: number;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
}

export interface AuthSession {
  access_token: string;
  token_type: "bearer";
  role: Role;
}

export interface TrackingMessage {
  type?: "hello" | "location";
  order_id: number;
  latitude?: number;
  longitude?: number;
  status?: string;
  role?: Role;
}
