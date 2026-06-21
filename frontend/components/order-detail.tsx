"use client";

import { useQuery } from "@tanstack/react-query";
import { api, errorMessage } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { useTrackingSocket } from "@/lib/ws";
import { useEffect, useState } from "react";
import type { Order } from "@/lib/types";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { formatDate, formatNaira } from "@/lib/format";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import {
  MapPin, Flag, Phone, Clock, AlertTriangle, Package,
} from "lucide-react";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";

const TrackingMap = dynamic(() => import("@/components/tracking-map").then((m) => m.TrackingMap), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[420px] items-center justify-center bg-muted">
      <Spinner size="lg" />
    </div>
  ),
});

export function OrderDetail({ trackingNumber }: { trackingNumber: string }) {
  const token = useAuthStore((s) => s.token);
  const [orderId, setOrderId] = useState<number | null>(null);

  const { data: order, isLoading, error } = useQuery({
    queryKey: ["order", trackingNumber],
    queryFn: async () => {
      const res = await api.get<Order>(`/orders/${trackingNumber}`);
      return res.data;
    },
  });

  useEffect(() => {
    if (order && order.id !== orderId) setOrderId(order.id);
  }, [order, orderId]);

  const tracking = useTrackingSocket(orderId, token);

  if (isLoading) {
    return <div className="text-muted-foreground">Loading order…</div>;
  }
  if (error) {
    return <div className="text-destructive">Failed to load order: {errorMessage(error)}</div>;
  }
  if (!order) return null;

  const isLive = order.status === "in_transit" || order.status === "picked_up";

  return (
    // Split-view layout: 400px sidebar on desktop, stacks on mobile.
    <div className="grid min-h-[calc(100vh-8rem)] grid-cols-1 overflow-hidden rounded-xl border bg-card lg:grid-cols-[400px_1fr]">
      {/* ───── Left sidebar ───── */}
      <aside className="flex flex-col divide-y overflow-y-auto">
        {/* Header */}
        <div className="p-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight">
                Order #{order.tracking_number.slice(0, 8).toUpperCase()}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">{order.item_description}</p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>
        </div>

        {/* ETA card */}
        <div className="p-6">
          <div className="rounded-lg bg-primary/5 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-primary">
              <Clock className="h-4 w-4" /> Status
            </div>
            <p className="mt-2 font-display text-2xl font-bold">{order.status.replace("_", " ")}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Channel: {tracking.status}
              {tracking.lastMessage?.status ? ` · last: ${tracking.lastMessage.status}` : ""}
            </p>
          </div>
        </div>

        {/* Driver card */}
        {order.driver_id && (
          <div className="p-6">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Driver</h3>
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 font-display text-sm font-bold text-primary">
                  #{order.driver_id}
                </div>
                <div>
                  <p className="text-sm font-semibold">Driver assigned</p>
                  <p className="text-xs text-muted-foreground">Verified driver</p>
                </div>
              </div>
              <Button variant="outline" size="icon" aria-label="Call driver">
                <Phone className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Route timeline */}
        <div className="flex-1 p-6">
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Route details</h3>
          <RouteTimeline
            pickup={order.pickup_address}
            dropoff={order.dropoff_address}
            isLive={isLive}
          />
        </div>

        {/* Price + meta */}
        <div className="space-y-2 p-6 text-sm">
          <Row label="Price" value={formatNaira(order.price)} bold />
          <Row label="Weight" value={`${order.weight_kg} kg`} />
          <Row label="Created" value={formatDate(order.created_at)} />
        </div>

        <div className="p-6">
          <Button variant="outline" className="w-full">
            <AlertTriangle className="h-4 w-4" /> Report issue
          </Button>
        </div>
      </aside>

      {/* ───── Right pane: map ───── */}
      <div className="relative min-h-[420px] bg-muted">
        <TrackingMap position={tracking.position} />
      </div>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn(bold && "font-display font-bold")}>{value}</span>
    </div>
  );
}

function RouteTimeline({
  pickup, dropoff, isLive,
}: {
  pickup: string;
  dropoff: string;
  isLive: boolean;
}) {
  return (
    <ol className="relative space-y-6 pl-7">
      {/* Vertical line */}
      <span className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-border" />

      <Step icon={<MapPin className="h-3 w-3" />} label="Pickup" body={pickup} tone="muted" />
      <Step
        icon={<Package className="h-3 w-3" />}
        label={isLive ? "In transit" : "Current location"}
        body={isLive ? "Driver is on the way" : "Waiting for driver"}
        tone={isLive ? "primary" : "muted"}
        active={isLive}
      />
      <Step icon={<Flag className="h-3 w-3" />} label="Destination" body={dropoff} tone="muted" />
    </ol>
  );
}

function Step({
  icon, label, body, tone, active,
}: {
  icon: React.ReactNode;
  label: string;
  body: string;
  tone: "primary" | "muted";
  active?: boolean;
}) {
  return (
    <li className="relative">
      <span
        className={cn(
          "absolute -left-7 flex h-6 w-6 items-center justify-center rounded-full border-2 bg-card",
          tone === "primary" ? "border-primary text-primary" : "border-border text-muted-foreground",
          active && "ring-4 ring-primary/15",
        )}
      >
        {icon}
      </span>
      <p className={cn("text-sm font-semibold", tone === "primary" && "text-primary")}>{label}</p>
      <p className="mt-0.5 text-sm text-muted-foreground">{body}</p>
    </li>
  );
}
