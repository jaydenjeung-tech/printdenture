import { formatSiteCaseLabel } from "@/lib/stripe-checkout";

/** Cases still waiting on records from the practice (not shipped back yet). */
const OPEN_STATUSES = new Set(["pending_payment", "received", "printing", "qc"]);

export type InboundLabelOrder = {
  id: string;
  case_number: number | null;
  product_name: string | null;
  status: string | null;
  order_type: string | null;
};

/** Lab cases a practice can pick on the label page. Equipment orders never ship to the lab. */
export function isInboundLabelCase(order: InboundLabelOrder): boolean {
  return order.order_type !== "equipment" && OPEN_STATUSES.has(order.status ?? "");
}

/** Printed on the label so the lab can match the box. Never the patient name. */
export function inboundCaseLabel(order: Pick<InboundLabelOrder, "case_number" | "id">): string {
  return formatSiteCaseLabel(order.case_number) ?? `PD-${order.id.slice(0, 6).toUpperCase()}`;
}
