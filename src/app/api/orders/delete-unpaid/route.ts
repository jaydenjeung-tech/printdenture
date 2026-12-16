import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { parseStoredCaseFiles } from "@/lib/products/case-files";

/**
 * Lets a practice remove a lab case it never paid for.
 * Only the owner can delete, only while the case is pending_payment with no paid_at,
 * and never once its Stripe Checkout Session has completed.
 */
export async function POST(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anonKey || !serviceKey) {
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }

  let orderId: unknown;
  try {
    orderId = (await req.json())?.orderId;
  } catch {
    return NextResponse.json({ error: "Missing case" }, { status: 400 });
  }
  if (typeof orderId !== "string" || !orderId) {
    return NextResponse.json({ error: "Missing case" }, { status: 400 });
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
    .select("*")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!order || order.order_type === "equipment" || order.is_remake) {
    return NextResponse.json({ error: "Case not found" }, { status: 404 });
  }
  if (order.status !== "pending_payment" || order.paid_at) {
    return NextResponse.json(
      { error: "Only unpaid cases can be deleted. Message the lab to change a paid case." },
      { status: 400 }
    );
  }

  // Close any open Checkout page so the case cannot be paid after it is gone.
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (order.stripe_session_id && stripeKey) {
    const stripe = new Stripe(stripeKey);
    try {
      const session = await stripe.checkout.sessions.retrieve(order.stripe_session_id);
      if (session.status === "complete") {
        return NextResponse.json(
          { error: "Payment for this case already went through. Refresh the page in a minute to see it." },
          { status: 400 }
        );
      }
      if (session.status === "open") {
        await stripe.checkout.sessions.expire(session.id);
      }
    } catch (err) {
      console.error("delete-unpaid: could not check Checkout Session", order.stripe_session_id, err);
      return NextResponse.json({ error: "Could not delete the case right now. Try again." }, { status: 502 });
    }
  }

  const paths = new Set<string>();
  for (const file of parseStoredCaseFiles(order.case_files)) {
    if (file.path) paths.add(file.path);
  }
  if (typeof order.stl_file_path === "string" && order.stl_file_path) paths.add(order.stl_file_path);

  await service.from("order_messages").delete().eq("order_id", order.id);
  await service.from("rx").delete().eq("order_id", order.id);
  const { error: deleteError } = await service
    .from("orders")
    .delete()
    .eq("id", order.id)
    .eq("user_id", user.id)
    .eq("status", "pending_payment");
  if (deleteError) {
    console.error("delete-unpaid: order delete failed", order.id, deleteError);
    return NextResponse.json({ error: "Could not delete the case. Try again." }, { status: 500 });
  }

  if (paths.size > 0) {
    const { error: storageError } = await service.storage.from("stl-files").remove([...paths]);
    if (storageError) console.error("delete-unpaid: file cleanup failed", order.id, storageError);
  }

  return NextResponse.json({ deleted: order.id });
}
