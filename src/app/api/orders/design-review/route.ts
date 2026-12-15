import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { DESIGN_REVIEW_PREFIX } from "@/lib/design-review";
import { caseLabel, emailLab, loadDesignReview, recordAutoApproval, signedDesignPreviews } from "@/lib/design-review-server";
import { escapeInquiryHtml } from "@/lib/provider-inquiry";

const MAX_COMMENT = 2000;

async function practiceContext(orderId: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anonKey || !serviceKey) return { error: "Not configured", status: 500 } as const;

  const cookieStore = await cookies();
  const authClient = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
    },
  });
  const {
    data: { user },
  } = await authClient.auth.getUser();
  if (!user) return { error: "Unauthorized", status: 401 } as const;

  const service = createClient(url, serviceKey);
  const { data: order } = await service
    .from("orders")
    .select("id, user_id, case_number, product_name, patient_name, order_type, design_deliverables")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!order || order.order_type === "equipment") return { error: "Case not found", status: 404 } as const;
  return { user, service, order } as const;
}

export async function GET(req: NextRequest) {
  const orderId = req.nextUrl.searchParams.get("orderId");
  if (!orderId) return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  const ctx = await practiceContext(orderId);
  if ("error" in ctx) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const state = await loadDesignReview(ctx.service, orderId);
  if (state.status === "none") return NextResponse.json({ state, files: [] });
  const files = await signedDesignPreviews(ctx.service, ctx.order.design_deliverables);
  return NextResponse.json({ state, files });
}

export async function POST(req: NextRequest) {
  let body: { orderId?: unknown; decision?: unknown; comment?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const orderId = typeof body.orderId === "string" ? body.orderId : "";
  const decision = body.decision === "approved" || body.decision === "changes" ? body.decision : null;
  const comment = typeof body.comment === "string" ? body.comment.trim().slice(0, MAX_COMMENT) : "";
  if (!orderId || !decision) return NextResponse.json({ error: "Missing decision" }, { status: 400 });
  if (decision === "changes" && !comment) {
    return NextResponse.json({ error: "Tell the lab what to change" }, { status: 400 });
  }

  const ctx = await practiceContext(orderId);
  if ("error" in ctx) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const state = await loadDesignReview(ctx.service, orderId);
  if (state.status === "auto_approved") {
    await recordAutoApproval(ctx.service, ctx.order, state);
    return NextResponse.json(
      { error: "The 24-hour review window has passed and the design was approved for print. Message the lab right away if something must change.", state },
      { status: 409 }
    );
  }
  if (state.status !== "pending") {
    return NextResponse.json({ error: "No design review is waiting on this case", state }, { status: 409 });
  }

  const message =
    decision === "approved"
      ? `${DESIGN_REVIEW_PREFIX.approved}. Cleared for print.`
      : `${DESIGN_REVIEW_PREFIX.changes}: ${comment}`;
  const { error } = await ctx.service.from("order_messages").insert({
    order_id: orderId,
    sender_id: ctx.user.id,
    sender_role: "user",
    message,
    is_internal: false,
  });
  if (error) return NextResponse.json({ error: "Could not save that. Try again." }, { status: 500 });

  const id = caseLabel(ctx.order);
  await emailLab(
    decision === "approved" ? `Design approved: case ${id}, print now` : `Design changes requested: case ${id}`,
    decision === "approved"
      ? `<p style="font-size:14px;color:#4B4B4B;">The practice approved the design for case ${escapeInquiryHtml(id)}. It is cleared for print.</p>`
      : `<p style="font-size:14px;color:#4B4B4B;">The practice asked for changes before printing case ${escapeInquiryHtml(id)} (included, no charge):</p>
         <p style="font-size:14px;color:#1A1A1A;white-space:pre-wrap;border-left:3px solid #C2410C;padding-left:12px;">${escapeInquiryHtml(comment)}</p>
         <p style="font-size:13px;color:#6B6B6B;">Revise the design, then send it for review again from the admin case page.</p>`
  );

  return NextResponse.json({ state: await loadDesignReview(ctx.service, orderId) });
}
