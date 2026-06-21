import { RoleGuard } from "@/components/role-guard";
import { AvailableOrders } from "@/components/available-orders";

export default function AvailablePage() {
  return (
    <RoleGuard allow={["Driver", "Admin"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Available orders</h1>
          <p className="mt-1 text-muted-foreground">Pick up new deliveries waiting for a driver.</p>
        </div>
        <AvailableOrders />
      </div>
    </RoleGuard>
  );
}
