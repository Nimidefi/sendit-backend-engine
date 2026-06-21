"use client";

import { useQuery } from "@tanstack/react-query";
import { api, errorMessage } from "@/lib/api";
import type { Order } from "@/lib/types";
import { formatDate, formatNaira } from "@/lib/format";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";

export function OrdersList() {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");

  const { data, isLoading, error } = useQuery({
    queryKey: ["orders", statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      const res = await api.get<Order[]>(`/orders/${params.toString() ? `?${params}` : ""}`);
      return res.data;
    },
  });

  if (isLoading) {
    return <div className="text-muted-foreground">Loading orders…</div>;
  }
  if (error) {
    return <div className="text-destructive">Failed to load orders: {errorMessage(error)}</div>;
  }
  if (!data || data.length === 0) {
    return (
      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="font-display">No orders yet</CardTitle>
          <CardDescription>Create your first order to get started.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/orders/new">New order</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Filter:</span>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as OrderStatus | "all")}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {ORDER_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-display">Tracking #</TableHead>
              <TableHead className="font-display">Status</TableHead>
              <TableHead className="font-display">Item</TableHead>
              <TableHead className="font-display text-right">Price</TableHead>
              <TableHead className="font-display">Created</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-mono text-xs">{order.tracking_number.slice(0, 8)}…</TableCell>
                <TableCell>
                  <OrderStatusBadge status={order.status} />
                </TableCell>
                <TableCell className="max-w-[200px] truncate">{order.item_description}</TableCell>
                <TableCell className="text-right font-display font-semibold">{formatNaira(order.price)}</TableCell>
                <TableCell className="text-muted-foreground">{formatDate(order.created_at)}</TableCell>
                <TableCell className="text-right">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/orders/${order.tracking_number}`}>Open</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
