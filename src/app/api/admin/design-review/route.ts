import { NextRequest, NextResponse } from "next/server";
import { requireAdminServiceClient } from "@/lib/admin-api-auth";
import { skipsDesignReview } from "@/lib/design-review";
import {
  loadDesignReview,
  recordAutoApproval,
  requestDesignReview,
  signedDesignPreviews,
} from "@/lib/design-review-server";

export async function GET(req: NextRequest) {
  const auth = await requireAdminServiceClient();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const orderId = req.nextUrl.searchParams.get("orderId");
  if (!orderId) return NextResponse.json({ error: "Missing orderId" }, { status: 400 });

  const { data: order } = await auth.service
    .from("orders")
    .select("id, user_id, notes, design_deliverables")
    .eq("id", orderId)
    .maybeSingle();
  if (!order) return NextResponse.json({ error: "Case not found" }, { status: 404 });

  const state = await loadDesignReview(auth.service, orderId);
  if (await recordAutoApproval(auth.service, order, state)) state.autoApprovalUnrecorded = false;
  const files = await signedDesignPreviews(auth.service, order.design_deliverables);
  return NextResponse.json({ state, files, skip: skipsDesignReview(order.notes) });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminServiceClient();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
  let orderId = "";
  try {
    const body = await req.json();
    orderId = typeof body?.orderId === "string" ? body.orderId.trim() : "";
  } catch {
    // handled below
  }
  if (!orderId) return NextResponse.json({ error: "Missing orderId" }, { status: 400 });

  const result = await requestDesignReview(auth.service, orderId, { id: auth.userId, role: "admin" });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result);
}
