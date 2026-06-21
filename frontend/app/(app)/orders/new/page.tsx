import { RoleGuard } from "@/components/role-guard";
import { OrderForm } from "@/components/order-form";

export default function NewOrderPage() {
  return (
    <RoleGuard allow={["Sender", "Admin"]}>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">New order</h1>
          <p className="mt-1 text-muted-foreground">Fill in the pickup and dropoff details.</p>
        </div>
        <OrderForm />
      </div>
    </RoleGuard>
  );
}
