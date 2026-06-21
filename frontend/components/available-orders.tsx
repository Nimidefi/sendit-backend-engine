"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import type { Order } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { formatNaira } from "@/lib/format";
import { MapPin, Package, ArrowRight, Truck } from "lucide-react";
import { cn } from "@/lib/utils";

export function AvailableOrders() {
  const qc = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["orders", "available"],
    queryFn: async () => {
      const res = await api.get<Order[]>("/orders/available");
      return res.data;
    },
  });

  const claim = useMutation({
    mutationFn: async (orderId: number) => {
      const res = await api.post<Order>(`/orders/${orderId}/claim`);
      return res.data;
    },
    onSuccess: (order) => {
      toast.success(`Claimed order ${order.tracking_number.slice(0, 8)}…`);
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  if (isLoading) return <div className="text-muted-foreground">Loading…</div>;
  if (error) return <div className="text-destructive">Failed to load: {errorMessage(error)}</div>;
  if (!data || data.length === 0) {
    return (
      <Card className="border-dashed">
        <div className="flex flex-col items-center gap-3 p-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <Truck className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="font-display text-lg font-semibold">No orders available</h3>
          <p className="max-w-sm text-sm text-muted-foreground">
            When senders create new orders they will appear here. New to the platform?
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {data.map((order) => (
        <AvailableOrderCard
          key={order.id}
          order={order}
          onClaim={() => claim.mutate(order.id)}
          claiming={claim.isPending}
        />
      ))}
    </div>
  );
}

function AvailableOrderCard({
  order, onClaim, claiming,
}: {
  order: Order;
  onClaim: () => void;
  claiming: boolean;
}) {
  return (
    <Card className="flex flex-col gap-5 p-5 transition-shadow hover:shadow-md">
      {/* Header: order id + price */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Order</p>
          <p className="font-mono text-sm font-semibold">#{order.tracking_number.slice(0, 8).toUpperCase()}</p>
        </div>
        <div className="rounded-full bg-primary/10 px-3 py-1 font-display text-sm font-bold text-primary">
          {formatNaira(order.price)}
        </div>
      </div>

      {/* Vertical timeline: pickup → dropoff */}
      <ol className="relative space-y-4 pl-7">
        <span className="absolute left-[11px] top-3 bottom-3 w-0.5 bg-border" />
        <TimelineStep
          icon={<div className="h-2 w-2 rounded-full bg-muted-foreground" />}
          label="Pickup"
          body={order.pickup_address}
          tone="muted"
        />
        <TimelineStep
          icon={<MapPin className="h-3 w-3" />}
          label="Dropoff"
          body={order.dropoff_address}
          tone="primary"
        />
      </ol>

      {/* Package details */}
      <div className="rounded-lg border bg-muted/40 p-3">
        <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <Package className="h-3.5 w-3.5" />
          Package details
        </div>
        <p className="text-sm">
          {order.item_description} · {order.weight_kg} kg
        </p>
      </div>

      <Button
        className="mt-auto w-full"
        onClick={onClaim}
        disabled={claiming}
      >
        {claiming && <Spinner size="sm" className="text-primary-foreground" />}
        Claim order
        {!claiming && <ArrowRight className="h-4 w-4" />}
      </Button>
    </Card>
  );
}

function TimelineStep({
  icon, label, body, tone,
}: {
  icon: React.ReactNode;
  label: string;
  body: string;
  tone: "primary" | "muted";
}) {
  return (
    <li className="relative">
      <span
        className={cn(
          "absolute -left-7 flex h-6 w-6 items-center justify-center rounded-full border-2 bg-card",
          tone === "primary" ? "border-primary text-primary" : "border-border text-muted-foreground",
        )}
      >
        {icon}
      </span>
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-medium">{body}</p>
    </li>
  );
}
