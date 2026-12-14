import type { SupabaseClient } from "@supabase/supabase-js";
import {
  collectOrderCaseFiles,
  defaultDesignPartnerEmail,
  resolveOrderProductCategory,
} from "@/lib/design-outsource";
import { orderAssignsDesignInPrintDenture } from "@/lib/products/denture-design";
import { findDesignPartnerIdByEmail } from "@/lib/partner-api-auth";

/** Paid full denture or design-only case → PrintDenture partner portal. Does not create an Ultran case. */
export async function assignPaidDesignCase(supabase: SupabaseClient, orderId: string) {
  const { data: order, error } = await supabase
    .from("orders")
    .select("id, product_name, product_id, case_files, stl_file_path, design_outsource_status")
    .eq("id", orderId)
    .maybeSingle();
  if (error || !order) return;
  if (order.design_outsource_status === "sent" || order.design_outsource_status === "completed") return;

  let category: string | null = null;
  if (order.product_id) {
    const { data: product } = await supabase
      .from("products")
      .select("category")
      .eq("id", order.product_id)
      .maybeSingle();
    category = product?.category ?? null;
  }
  category = resolveOrderProductCategory(category, order.product_name);
  if (!orderAssignsDesignInPrintDenture({ name: order.product_name, category })) return;

  const email = defaultDesignPartnerEmail();
  if (!email) return;
  if (collectOrderCaseFiles(order).length === 0) return;

  const partnerUserId = await findDesignPartnerIdByEmail(supabase, email);
  const sentAt = new Date().toISOString();
  await supabase
    .from("orders")
    .update({
      design_outsource_status: "sent",
      design_outsource_sent_at: sentAt,
      design_outsource_email: email,
      design_outsource_partner_id: partnerUserId,
      design_outsource_sent_by: null,
      updated_at: sentAt,
    })
    .eq("id", orderId);
}
