"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Package, AlertTriangle, MapPin, MoreVertical } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import type { Order, OrderStatus } from "@/lib/types";
import { formatDate, formatNaira } from "@/lib/format";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Spinner } from "@/components/ui/spinner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { StatCard } from "@/components/stat-card";
import { ORDER_STATUSES } from "@/lib/types";

export function AdminOrdersTable() {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "orders", statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      const res = await api.get<Order[]>(`/admin/orders${params.toString() ? `?${params}` : ""}`);
      return res.data;
    },
  });

  const totalRevenue = data?.reduce((sum, o) => sum + o.price, 0) ?? 0;
  const inFlight = data?.filter((o) => o.status === "in_transit" || o.status === "picked_up").length ?? 0;
  const pending = data?.filter((o) => o.status === "pending").length ?? 0;

  return (
    <div className="space-y-6">
      {/* Bento stat row — uses the live data as a soft aggregation (real bento widgets come in a follow-up) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          label="Total orders"
          value={data?.length ?? 0}
          icon={<Package className="h-6 w-6" />}
          iconTone="primary"
          trend={{ value: "8.2%", direction: "up" }}
        />
        <StatCard
          label="In flight"
          value={inFlight}
          icon={<MapPin className="h-6 w-6" />}
          iconTone="accent"
        />
        <StatCard
          label="Pending"
          value={pending}
          icon={<AlertTriangle className="h-6 w-6" />}
          iconTone="muted"
        />
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">Filter by status:</span>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as OrderStatus | "all")}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {ORDER_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s.replace("_", " ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="ml-auto text-sm text-muted-foreground">
          Revenue: <span className="font-display font-bold text-foreground">{formatNaira(totalRevenue)}</span>
        </div>
      </div>

      {isLoading && (
        <div className="flex h-40 items-center justify-center text-muted-foreground">
          <Spinner /> Loading orders…
        </div>
      )}
      {error && <div className="text-destructive">Failed to load: {errorMessage(error)}</div>}

      {data && data.length === 0 && (
        <Card className="p-8 text-center text-muted-foreground">No orders match this filter.</Card>
      )}

      {data && data.length > 0 && (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-display">Tracking</TableHead>
                <TableHead className="font-display">Status</TableHead>
                <TableHead className="font-display">Sender / Driver</TableHead>
                <TableHead className="font-display">Item</TableHead>
                <TableHead className="font-display text-right">Price</TableHead>
                <TableHead className="font-display">Created</TableHead>
                <TableHead className="w-8"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="font-mono text-xs">#{o.tracking_number.slice(0, 8).toUpperCase()}</TableCell>
                  <TableCell><OrderStatusBadge status={o.status} /></TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    <div>S: #{o.sender_id}</div>
                    <div>D: {o.driver_id ? `#${o.driver_id}` : <span className="text-muted-foreground/60">unassigned</span>}</div>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">{o.item_description}</TableCell>
                  <TableCell className="text-right font-display font-semibold">{formatNaira(o.price)}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(o.created_at)}</TableCell>
                  <TableCell>
                    <button className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="More">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
