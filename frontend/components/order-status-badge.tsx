import { Badge } from "@/components/ui/badge";
import { statusLabel } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";
import { badgeVariants } from "@/components/ui/badge";

const VARIANT: Record<OrderStatus, React.ComponentProps<typeof Badge>["variant"]> = {
  pending: "secondary",
  accepted: "info",
  picked_up: "info",
  in_transit: "warning",
  delivered: "success",
  cancelled: "destructive",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge className={badgeVariants({ variant: VARIANT[status] })}>{statusLabel(status)}</Badge>;
}
