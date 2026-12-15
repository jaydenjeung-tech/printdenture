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
import { prepareCatalogProducts } from "@/lib/products/guard-catalog";
import {
  LEGACY_FULL_DENTURE_NAME,
  catalogNeedsStorefrontAlignment,
  presentPrintableLabProduct,
} from "@/lib/products/printable-lab";
import { isSingleCaseProduct, resolveLineItemPrice } from "@/lib/products/arch-pricing";
import {
  FIRST_CASE_DISCOUNT_LABEL,
  FIRST_CASE_NOTE_PREFIX,
  firstCaseDiscountAmount,
  hasPaidLabCase,
  isFirstCaseOfferCategory,
} from "@/lib/first-case-offer";

/** Crown CAD design fee. The order page notes the request in the order notes. */
const CAD_DESIGN_FEE = 5;

function archFromOrder(rxArch: string | null | undefined, productName: string | null | undefined): string {
  if (rxArch) return rxArch;
  const name = productName ?? "";
  if (/— Both arches$/.test(name)) return "both";
  if (/— Upper$/.test(name)) return "upper";
  if (/— Lower$/.test(name)) return "lower";
  return "";
}

type ProductRow = {
  id: string;
  category: string;
  name: string;
  price: number;
  description: string;
  fields: string[];
  sites?: string[] | null;
  active?: boolean;
};

function presentProduct(row: ProductRow, legacyCatalog: boolean): ProductRow {
  const prepared = prepareCatalogProducts([row])[0] ?? row;
  return presentPrintableLabProduct(prepared, legacyCatalog);
}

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

    // Price the case on the server from the catalog. Never trust prices written by the browser.
    const { data: productRow } = await supabase
      .from("products")
      .select("*")
      .eq("id", order.product_id)
      .maybeSingle();
    if (!productRow) {
      return NextResponse.json(
        { error: "This product is no longer available. Contact info@printdenture.com." },
        { status: 400 }
      );
    }
    // Same storefront view the order page showed: old fixed values until the catalog is aligned.
    const { data: legacyRows } = await supabase
      .from("products")
      .select("name")
      .eq("name", LEGACY_FULL_DENTURE_NAME)
      .eq("active", true)
      .limit(1);
    const product = presentProduct(productRow as ProductRow, catalogNeedsStorefrontAlignment(legacyRows ?? []));
    const { data: rx } = await supabase
      .from("rx")
      .select("arch")
      .eq("order_id", order.id)
      .maybeSingle();
    const arch = archFromOrder(rx?.arch, order.product_name);
    const toothCount = Array.isArray(order.tooth_numbers) ? order.tooth_numbers.length : 0;
    const listUnitPrice = resolveLineItemPrice(product, arch, toothCount);
    const quantity = isSingleCaseProduct(product) ? 1 : Math.max(1, Number(order.quantity) || 1);
    const listSubtotal = listUnitPrice * quantity;

    const firstCase =
      isFirstCaseOfferCategory(product.category) && !(await hasPaidLabCase(supabase, user.id, order.id));
    const discount = firstCase ? firstCaseDiscountAmount(listSubtotal) : 0;
    const productSubtotal = Math.round((listSubtotal - discount) * 100) / 100;
    const unitPrice = Math.round((productSubtotal / quantity) * 100) / 100;

    const shipping = SHIPPING_FLAT_RATE;
    const designFee = typeof order.notes === "string" && order.notes.includes("CAD design requested")
      ? CAD_DESIGN_FEE
      : 0;

    const description = [
      order.shade ? `Teeth: ${order.shade}` : null,
      order.base_shade ? `Base: ${order.base_shade}` : null,
      order.tooth_number ? `Tooth: #${order.tooth_number}` : null,
      firstCase ? `${FIRST_CASE_DISCOUNT_LABEL} (list $${listSubtotal})` : null,
    ].filter(Boolean).join(" · ") || undefined;

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [
      {
        price_data: taxedPriceData({
          name: firstCase ? `${order.product_name} — first case 50% off` : order.product_name,
          description,
          unitAmount: Math.round(unitPrice * 100),
          taxCode: DENTAL_PROSTHETIC_TAX_CODE,
        }),
        quantity,
      },
    ];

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

    const notePrefix = `${FIRST_CASE_NOTE_PREFIX}: 50% off $${listSubtotal}`;
    const existingNotes: string = typeof order.notes === "string" ? order.notes : "";
    const withoutOfferNote = existingNotes
      .split("\n")
      .filter((line) => !line.startsWith(FIRST_CASE_NOTE_PREFIX))
      .join("\n")
      .trim();
    const notes = firstCase ? [notePrefix, withoutOfferNote].filter(Boolean).join("\n") : withoutOfferNote;
    await supabase
      .from("orders")
      .update({
        unit_price: unitPrice,
        quantity,
        total_price: Math.round((productSubtotal + designFee + shipping) * 100) / 100,
        notes: notes || null,
      })
      .eq("id", order.id);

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

    // Reuse an open Checkout Session for this order (e.g. "Complete payment" from the dashboard).
    if (order.stripe_session_id) {
      try {
        const existing = await stripe.checkout.sessions.retrieve(order.stripe_session_id);
        if (existing.status === "open" && existing.url && existing.amount_subtotal === lineItems.reduce(
          (sum, item) => sum + (item.price_data?.unit_amount ?? 0) * (item.quantity ?? 1),
          0
        )) {
          return NextResponse.json({ url: existing.url });
        }
        if (existing.status === "complete") {
          return NextResponse.json(
            { error: "Payment for this case already went through. Refresh the page in a minute to see it." },
            { status: 400 }
          );
        }
        if (existing.status === "open") {
          await stripe.checkout.sessions.expire(existing.id);
        }
      } catch (err) {
        console.error("Could not reuse Checkout Session", order.stripe_session_id, err);
      }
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
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=cancelled`,
      },
      { idempotencyKey: `printdenture-lab-checkout-v2-${order.id}-${Math.floor(Date.now() / 60000)}` }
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