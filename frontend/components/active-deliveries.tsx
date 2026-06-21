"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { MapPin, ArrowRight, Truck } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import type { Order, OrderStatus } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { formatNaira } from "@/lib/format";
import { GpsPublisher } from "@/components/gps-publisher";

const NEXT_STATUS: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
  accepted: { status: "picked_up", label: "Mark picked up" },
  picked_up: { status: "in_transit", label: "Start transit" },
  in_transit: { status: "delivered", label: "Mark delivered" },
  pending: { status: "cancelled", label: "Cancel" },
};

export function ActiveDeliveries() {
  const qc = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["orders", "driver-active"],
    queryFn: async () => {
      const res = await api.get<Order[]>("/orders/");
      return res.data.filter((o) => o.status !== "delivered" && o.status !== "cancelled");
    },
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
          <h3 className="font-display text-lg font-semibold">No active deliveries</h3>
          <p className="max-w-sm text-sm text-muted-foreground">
            Claim an order from the Available page to get started.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {data.map((order) => (
        <ActiveCard
          key={order.id}
          order={order}
          onMutated={() => qc.invalidateQueries({ queryKey: ["orders"] })}
        />
      ))}
    </div>
  );
}

function ActiveCard({ order, onMutated }: { order: Order; onMutated: () => void }) {
  const advance = useMutation({
    mutationFn: async (status: OrderStatus) => {
      const res = await api.patch<Order>(`/orders/${order.id}/status`, { status });
      return res.data;
    },
    onSuccess: (updated) => {
      toast.success(`Order updated to ${updated.status.replace("_", " ")}`);
      onMutated();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const next = NEXT_STATUS[order.status];

  return (
    <Card className="flex flex-col gap-5 p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Order</p>
          <p className="font-mono text-sm font-semibold">#{order.tracking_number.slice(0, 8).toUpperCase()}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="rounded-lg bg-muted/40 p-3">
        <p className="text-sm font-semibold">{formatNaira(order.price)}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {order.item_description} · {order.weight_kg} kg
        </p>
      </div>

      <ol className="relative space-y-3 pl-7 text-sm">
        <span className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-border" />
        <li className="relative">
          <span className="absolute -left-7 flex h-6 w-6 items-center justify-center rounded-full border-2 border-border bg-card text-muted-foreground">
            <div className="h-2 w-2 rounded-full bg-muted-foreground" />
          </span>
          <p className="text-xs text-muted-foreground">Pickup</p>
          <p className="font-medium">{order.pickup_address}</p>
        </li>
        <li className="relative">
          <span className="absolute -left-7 flex h-6 w-6 items-center justify-center rounded-full border-2 border-primary bg-card text-primary">
            <MapPin className="h-3 w-3" />
          </span>
          <p className="text-xs text-primary">Dropoff</p>
          <p className="font-medium">{order.dropoff_address}</p>
        </li>
      </ol>

      <GpsPublisher orderId={order.id} status={order.status} />

      {next ? (
        <Button
          className="mt-auto w-full"
          disabled={advance.isPending}
          onClick={() => advance.mutate(next.status)}
        >
          {advance.isPending && <Spinner size="sm" className="text-primary-foreground" />}
          {next.label}
          {!advance.isPending && <ArrowRight className="h-4 w-4" />}
        </Button>
      ) : (
        <p className="mt-auto rounded-md bg-muted/40 p-3 text-center text-sm text-muted-foreground">
          Awaiting customer confirmation
        </p>
      )}
    </Card>
  );
}
