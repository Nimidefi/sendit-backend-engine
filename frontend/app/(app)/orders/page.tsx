import { RoleGuard } from "@/components/role-guard";
import { OrdersList } from "@/components/orders-list";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export default function OrdersPage() {
  return (
    <RoleGuard allow={["Sender", "Driver", "Admin"]}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight">Orders</h1>
            <p className="mt-1 text-muted-foreground">All orders relevant to your account.</p>
          </div>
          <Button asChild>
            <Link href="/orders/new">
              <Plus className="h-4 w-4" />
              New order
            </Link>
          </Button>
        </div>
        <OrdersList />
      </div>
    </RoleGuard>
  );
}
