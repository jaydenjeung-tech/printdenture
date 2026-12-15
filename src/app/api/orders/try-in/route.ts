import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const DECISIONS = {
  accepted: "Try-in accepted. No further design change. Finish this case.",
  change:
    "Try-in needs a design change. The lab will redesign and reprint for $25 plus $12 one-way shipping, and that delivery becomes a third visit.",
} as const;

type Decision = keyof typeof DECISIONS;

function isDecision(value: unknown): value is Decision {
  return value === "accepted" || value === "change";
}

function missingColumn(error: { message?: string; code?: string } | null) {
  if (!error) return false;
  const message = (error.message ?? "").toLowerCase();
  return error.code === "42703" || error.code === "PGRST204" || message.includes("try_in_decision");
}

export async function POST(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anonKey || !serviceKey) {
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }

  let orderId: unknown;
  let decision: unknown;
  try {
    const body = await req.json();
    orderId = body?.orderId;
    decision = body?.decision;
  } catch {
    return NextResponse.json({ error: "Missing decision" }, { status: 400 });
  }
  if (typeof orderId !== "string" || !isDecision(decision)) {
    return NextResponse.json({ error: "Missing decision" }, { status: 400 });
  }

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
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const service = createClient(url, serviceKey);
  const { data: order } = await service
    .from("orders")
    .select("id, user_id, order_type, is_remake")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .single();
  if (!order || order.order_type === "equipment" || order.is_remake) {
    return NextResponse.json({ error: "Case not found" }, { status: 404 });
  }

  const decidedAt = new Date().toISOString();
  const updated = await service
    .from("orders")
    .update({ try_in_decision: decision, try_in_decided_at: decidedAt })
    .eq("id", orderId)
    .eq("user_id", user.id);
  if (updated.error && !missingColumn(updated.error)) {
    return NextResponse.json({ error: "Could not save the try-in decision" }, { status: 500 });
  }

  const { error: messageError } = await service.from("order_messages").insert({
    order_id: orderId,
    sender_id: user.id,
    sender_role: "user",
    message: DECISIONS[decision],
    is_internal: false,
  });
  if (messageError) {
    return NextResponse.json({ error: "Could not tell the lab" }, { status: 500 });
  }

  return NextResponse.json({ decision });
}
