import { RoleGuard } from "@/components/role-guard";
import { AdminOrdersTable } from "@/components/admin-orders-table";

export default function AdminOrdersPage() {
  return (
    <RoleGuard allow={["Admin"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Order oversight</h1>
          <p className="mt-1 text-muted-foreground">Every order, with status filter.</p>
        </div>
        <AdminOrdersTable />
      </div>
    </RoleGuard>
  );
}
