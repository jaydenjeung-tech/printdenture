import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { SHIPPING_FLAT_RATE, SHIPPING_LABEL } from "@/lib/shipping";
import { siteCheckoutFields } from "@/lib/stripe-checkout";
import {
  DENTAL_PROSTHETIC_TAX_CODE,
  SHIPPING_TAX_CODE,
  isCompleteShipTo,
  shipToFromUnknown,
  taxedPriceData,
} from "@/lib/stripe-tax";
import { salesTaxForAddress } from "@/lib/ca-sales-tax";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    return NextResponse.json({ error: "Stripe is not configured" }, { status: 500 });
  }
  const stripe = new Stripe(stripeKey);

  try {
    const body = await req.json();
    const orderId = body?.orderId;
    const requestedShipTo = shipToFromUnknown(body?.shipping);

    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
        },
      }
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: order } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .eq("user_id", user.id)
      .single();

    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    if (order.paid_at) {
      return NextResponse.json({ error: "Order is already paid" }, { status: 400 });
    }

    if (order.status !== "pending_payment" && order.status !== "received") {
      // Allow legacy unpaid "received" rows to still check out once.
      return NextResponse.json({ error: "Order is not awaiting payment" }, { status: 400 });
    }

    // Normalize legacy unpaid rows into pending_payment before Checkout
    if (order.status !== "pending_payment") {
      await supabase.from("orders").update({ status: "pending_payment" }).eq("id", order.id);
    }

    const description = [
      order.shade ? `Teeth: ${order.shade}` : null,
      order.base_shade ? `Base: ${order.base_shade}` : null,
      order.tooth_number ? `Tooth: #${order.tooth_number}` : null,
    ].filter(Boolean).join(" · ") || undefined;

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [
      {
        price_data: taxedPriceData({
          name: order.product_name,
          description,
          unitAmount: Math.round(order.unit_price * 100),
          taxCode: DENTAL_PROSTHETIC_TAX_CODE,
        }),
        quantity: order.quantity,
      },
    ];

    const productSubtotal = order.unit_price * order.quantity;
    const shipping = SHIPPING_FLAT_RATE;
    const designFee = Math.max(0, order.total_price - productSubtotal - shipping);
    if (designFee > 0) {
      lineItems.push({
        price_data: taxedPriceData({
          name: "CAD design fee",
          unitAmount: Math.round(designFee * 100),
          taxCode: DENTAL_PROSTHETIC_TAX_CODE,
        }),
        quantity: 1,
      });
    }

    lineItems.push({
      price_data: taxedPriceData({
        name: `Shipping (${SHIPPING_LABEL})`,
        unitAmount: Math.round(shipping * 100),
        taxCode: SHIPPING_TAX_CODE,
      }),
      quantity: 1,
    });

    const { data: profile } = await supabase
      .from("profiles")
      .select("practice_name, first_name, last_name, address, city, state, zip")
      .eq("id", user.id)
      .maybeSingle();
    const profileShipTo = {
      name: profile?.practice_name || [profile?.first_name, profile?.last_name].filter(Boolean).join(" "),
      line1: profile?.address ?? "",
      city: profile?.city ?? "",
      state: profile?.state ?? "",
      postalCode: profile?.zip ?? "",
    };
    const shipTo = requestedShipTo ?? (isCompleteShipTo(profileShipTo) ? profileShipTo : null);
    const tax = salesTaxForAddress(productSubtotal + designFee, shipTo ?? {});
    if (tax.cents > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          unit_amount: tax.cents,
          product_data: { name: tax.label },
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        line_items: lineItems,
        ...siteCheckoutFields([{ id: order.id, case_number: order.case_number }], {
          userId: user.id,
          orderType: "lab_case",
        }),
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?ordered=true`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/order`,
      },
      { idempotencyKey: `printdenture-lab-checkout-tax-${order.id}` }
    );

    await supabase
      .from("orders")
      .update({ stripe_session_id: session.id })
      .eq("id", order.id);

    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}