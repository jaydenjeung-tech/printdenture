import type { SupabaseClient } from "@supabase/supabase-js";
import { isCompleteDentureCategory } from "@/lib/products/complete-denture-records";

/** New practices get this share off the product price of their first full denture case. */
export const FIRST_CASE_DISCOUNT_RATE = 0.5;
export const FIRST_CASE_DISCOUNT_LABEL = "First-case offer · 50% off";
export const FIRST_CASE_NOTE_PREFIX = "First-case offer applied";

/** The offer covers one complete denture case (JB Tray records). */
export function isFirstCaseOfferCategory(category: string | null | undefined): boolean {
  return isCompleteDentureCategory(category);
}

/** Dollars off the product subtotal, rounded to the cent. */
export function firstCaseDiscountAmount(productSubtotal: number): number {
  return Math.round(productSubtotal * FIRST_CASE_DISCOUNT_RATE * 100) / 100;
}

/**
 * A practice qualifies until it has paid for a lab case. Remakes and equipment orders do not count.
 * Pass excludeOrderId to ignore the order being checked out.
 */
export async function hasPaidLabCase(
  supabase: SupabaseClient,
  userId: string,
  excludeOrderId?: string
): Promise<boolean> {
  let query = supabase
    .from("orders")
    .select("id, order_type, is_remake")
    .eq("user_id", userId)
    .not("paid_at", "is", null);
  if (excludeOrderId) query = query.neq("id", excludeOrderId);
  const { data, error } = await query;
  if (error) {
    // Fail closed: without a reliable history, do not grant the discount.
    console.error("First-case lookup failed:", error.message);
    return true;
  }
  return (data ?? []).some((row) => row.order_type !== "equipment" && !row.is_remake);
}
