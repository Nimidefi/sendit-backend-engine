"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MapPin, Flag, Package, Scale, ArrowRight, Info } from "lucide-react";
import { orderCreateSchema, type OrderCreateInput } from "@/lib/schemas";
import { api, errorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";

export function OrderForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<OrderCreateInput>({
    resolver: zodResolver(orderCreateSchema),
    defaultValues: {
      pickup_address: "",
      dropoff_address: "",
      item_description: "",
      weight_kg: 1,
    },
  });

  async function onSubmit(values: OrderCreateInput) {
    setSubmitting(true);
    try {
      const res = await api.post("/orders/", values);
      const order = res.data;
      toast.success(`Order created — total ₦${order.price.toLocaleString()}`);
      router.push(`/orders/${order.tracking_number}`);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="rounded-xl border bg-card p-6 md:p-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Pickup */}
          <div className="space-y-2">
            <Label htmlFor="pickup_address">Pickup address</Label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="pickup_address"
                placeholder="12 Oba Adesida Road, Akure"
                className="pl-10"
                {...form.register("pickup_address")}
              />
            </div>
            {form.formState.errors.pickup_address && (
              <p className="text-xs text-destructive">{form.formState.errors.pickup_address.message}</p>
            )}
          </div>

          {/* Dropoff */}
          <div className="space-y-2">
            <Label htmlFor="dropoff_address">Dropoff address</Label>
            <div className="relative">
              <Flag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="dropoff_address"
                placeholder="Federal University, Oye-Ekiti"
                className="pl-10"
                {...form.register("dropoff_address")}
              />
            </div>
            {form.formState.errors.dropoff_address && (
              <p className="text-xs text-destructive">{form.formState.errors.dropoff_address.message}</p>
            )}
          </div>
        </div>

        {/* Item description — full width textarea */}
        <div className="mt-6 space-y-2">
          <Label htmlFor="item_description">Item description</Label>
          <div className="relative">
            <Package className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <textarea
              id="item_description"
              rows={3}
              placeholder="Sealed carton, fragile"
              className="flex w-full rounded-md border border-input bg-card pl-10 pr-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              {...form.register("item_description")}
            />
          </div>
          {form.formState.errors.item_description && (
            <p className="text-xs text-destructive">{form.formState.errors.item_description.message}</p>
          )}
        </div>

        {/* Weight */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="weight_kg">Weight (kg)</Label>
            <div className="relative">
              <Scale className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="weight_kg"
                type="number"
                step="0.1"
                min="0.1"
                className="pl-10"
                {...form.register("weight_kg")}
              />
            </div>
            {form.formState.errors.weight_kg && (
              <p className="text-xs text-destructive">{form.formState.errors.weight_kg.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Pricing info — Stitch's "info" alert */}
      <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div>
          <h4 className="font-semibold">Pricing information</h4>
          <p className="text-sm text-muted-foreground">
            Price is calculated automatically based on weight, distance, and time of day.
          </p>
        </div>
      </div>

      <div className="flex justify-end border-t pt-4">
        <Button type="submit" size="lg" disabled={submitting}>
          {submitting && <Spinner size="sm" className="text-primary-foreground" />}
          {submitting ? "Creating…" : (
            <>
              Create order
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
