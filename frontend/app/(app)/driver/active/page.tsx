import { RoleGuard } from "@/components/role-guard";
import { ActiveDeliveries } from "@/components/active-deliveries";

export default function ActivePage() {
  return (
    <RoleGuard allow={["Driver", "Admin"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Active deliveries</h1>
          <p className="mt-1 text-muted-foreground">Update status and share your live location.</p>
        </div>
        <ActiveDeliveries />
      </div>
    </RoleGuard>
  );
}
