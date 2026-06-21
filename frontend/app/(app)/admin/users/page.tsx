import { RoleGuard } from "@/components/role-guard";
import { UsersTable } from "@/components/users-table";

export default function AdminUsersPage() {
  return (
    <RoleGuard allow={["Admin"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Users</h1>
          <p className="mt-1 text-muted-foreground">Every account registered on the platform.</p>
        </div>
        <UsersTable />
      </div>
    </RoleGuard>
  );
}
