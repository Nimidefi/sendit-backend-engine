"use client";

import { useAuthStore } from "@/lib/auth-store";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/stat-card";
import { Package, MapPin, Users, Truck, Plus, Wallet, Clock, TrendingUp } from "lucide-react";

export default function DashboardPage() {
  const role = useAuthStore((s) => s.role);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">
          {role === "Sender" && "Sender dashboard"}
          {role === "Driver" && "Driver dashboard"}
          {role === "Admin" && "Admin dashboard"}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {role === "Sender" && "Create a new order or check the status of your deliveries."}
          {role === "Driver" && "Find a new order or update one you're working on."}
          {role === "Admin" && "Inspect users, orders, and the pricing model."}
        </p>
      </div>

      {role === "Sender" && <SenderDashboard />}
      {role === "Driver" && <DriverDashboard />}
      {role === "Admin" && <AdminDashboard />}
    </div>
  );
}

function SenderDashboard() {
  return (
    <>
      {/* TODO: wire to a real /dashboard/stats endpoint */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard label="Active orders" value={3} icon={<Package className="h-6 w-6" />} iconTone="primary" trend={{ value: "1 new", direction: "up" }} />
        <StatCard label="In transit" value={1} icon={<MapPin className="h-6 w-6" />} iconTone="accent" />
        <StatCard label="Delivered" value={12} icon={<Truck className="h-6 w-6" />} iconTone="muted" trend={{ value: "+4 this week", direction: "up" }} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ActionCard
          href="/orders/new"
          title="Create a new order"
          body="Send a parcel — enter pickup, dropoff, item, weight."
          cta="Create order"
          icon={<Plus className="h-5 w-5" />}
        />
        <ActionCard
          href="/orders"
          title="Track your orders"
          body="View all of your deliveries in one place."
          cta="View orders"
          icon={<Package className="h-5 w-5" />}
          variant="outline"
        />
      </div>
    </>
  );
}

function DriverDashboard() {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard label="Today's earnings" value="₦18,500" icon={<Wallet className="h-6 w-6" />} iconTone="primary" trend={{ value: "+24%", direction: "up" }} />
        <StatCard label="Active deliveries" value={2} icon={<Truck className="h-6 w-6" />} iconTone="accent" />
        <StatCard label="Hours online" value="6h 12m" icon={<Clock className="h-6 w-6" />} iconTone="muted" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ActionCard
          href="/driver/available"
          title="Browse available orders"
          body="See open deliveries in your area and claim one."
          cta="Browse"
          icon={<Package className="h-5 w-5" />}
        />
        <ActionCard
          href="/driver/active"
          title="Update active deliveries"
          body="Update status, share your live location with senders."
          cta="View active"
          icon={<Truck className="h-5 w-5" />}
          variant="outline"
        />
      </div>
    </>
  );
}

function AdminDashboard() {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard label="Total orders" value="4,289" icon={<Package className="h-6 w-6" />} iconTone="primary" trend={{ value: "+12.5%", direction: "up" }} />
        <StatCard label="Active drivers" value={842} icon={<Truck className="h-6 w-6" />} iconTone="accent" />
        <StatCard label="Revenue" value="₦8.4M" icon={<Wallet className="h-6 w-6" />} iconTone="muted" trend={{ value: "+8.2%", direction: "up" }} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <ActionCard href="/admin/users" title="Users" body="List all registered users." cta="Open" icon={<Users className="h-5 w-5" />} />
        <ActionCard href="/admin/orders" title="Orders" body="View every order in the system." cta="Open" icon={<MapPin className="h-5 w-5" />} />
        <ActionCard href="/admin/pricing" title="Pricing" body="ML model metadata." cta="Open" icon={<TrendingUp className="h-5 w-5" />} />
      </div>
    </>
  );
}

function ActionCard({
  href, title, body, cta, icon, variant = "default",
}: {
  href: string;
  title: string;
  body: string;
  cta: string;
  icon: React.ReactNode;
  variant?: "default" | "outline";
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-display">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            {icon}
          </span>
          {title}
        </CardTitle>
        <CardDescription>{body}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild variant={variant}>
          <Link href={href}>{cta}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
