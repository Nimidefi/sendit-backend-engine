import { RoleGuard } from "@/components/role-guard";
import { OrderDetail } from "@/components/order-detail";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ trackingNumber: string }>;
}) {
  const { trackingNumber } = await params;
  return (
    <RoleGuard allow={["Sender", "Driver", "Admin"]}>
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Order detail</h1>
          <p className="font-mono text-sm text-muted-foreground">{trackingNumber}</p>
        </div>
        <OrderDetail trackingNumber={trackingNumber} />
      </div>
    </RoleGuard>
  );
}
