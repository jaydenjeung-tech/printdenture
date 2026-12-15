import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { DESIGN_REVIEW_PREFIX, DESIGN_REVIEW_WINDOW_HOURS, deriveDesignReview } from "@/lib/design-review";
import { caseLabel, emailLab, recordAutoApproval } from "@/lib/design-review-server";
import { escapeInquiryHtml } from "@/lib/provider-inquiry";

/**
 * Daily: records auto-approval for design reviews with no reply in 24 hours and
 * emails the lab the cases that are now cleared for print. The dashboard and
 * admin page already treat those reviews as approved as soon as 24 hours pass.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authorized = secret
    ? req.headers.get("authorization") === `Bearer ${secret}`
    : (req.headers.get("user-agent") ?? "").startsWith("vercel-cron");
  if (!authorized) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return NextResponse.json({ error: "Not configured" }, { status: 500 });
  const service = createClient(url, serviceKey);

  const now = Date.now();
  const dueBefore = new Date(now - DESIGN_REVIEW_WINDOW_HOURS * 3600000).toISOString();
  const lookback = new Date(now - 30 * 86400000).toISOString();
  const { data: requests, error } = await service
    .from("order_messages")
    .select("order_id")
    .like("message", `${DESIGN_REVIEW_PREFIX.requested}%`)
    .lte("created_at", dueBefore)
    .gte("created_at", lookback);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const orderIds = [...new Set((requests ?? []).map((row) => row.order_id as string))];
  const approved: string[] = [];
  for (const orderId of orderIds) {
    const [{ data: messages }, { data: order }] = await Promise.all([
      service
        .from("order_messages")
        .select("message, created_at, sender_role")
        .eq("order_id", orderId)
        .eq("is_internal", false),
      service.from("orders").select("id, user_id, case_number").eq("id", orderId).maybeSingle(),
    ]);
    if (!order) continue;
    const state = deriveDesignReview(messages ?? [], now);
    if (await recordAutoApproval(service, order, state)) approved.push(caseLabel(order));
  }

  if (approved.length > 0) {
    await emailLab(
      `Design auto-approved: ${approved.length} case${approved.length === 1 ? "" : "s"} cleared for print`,
      `<p style="font-size:14px;color:#4B4B4B;">No reply within ${DESIGN_REVIEW_WINDOW_HOURS} hours, so these designs were approved automatically and can go to print:</p>
       <ul style="font-size:14px;color:#1A1A1A;">${approved.map((id) => `<li>${escapeInquiryHtml(id)}</li>`).join("")}</ul>`
    );
  }
  return NextResponse.json({ checked: orderIds.length, autoApproved: approved });
}
