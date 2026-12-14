import type Stripe from "stripe";
import { CHECKOUT_SITE } from "@/lib/stripe-checkout";

/**
 * Lab cases are ordered by a licensed dentist.
 * https://docs.stripe.com/tax/tax-codes
 */
export const DENTAL_PROSTHETIC_TAX_CODE = "txcd_32090015";
/** Chairside equipment such as a JB Tray. */
export const TANGIBLE_GOODS_TAX_CODE = "txcd_99999999";
/** Separately stated delivery of the goods. */
export const SHIPPING_TAX_CODE = "txcd_92010001";

export type ShipToAddress = {
  name?: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
};

export function isCompleteShipTo(address: Partial<ShipToAddress> | null | undefined): address is ShipToAddress {
  return Boolean(
    address?.line1?.trim() &&
      address.city?.trim() &&
      address.state?.trim() &&
      address.postalCode?.trim()
  );
}

export function shipToFromUnknown(value: unknown): ShipToAddress | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const address = {
    name: typeof row.name === "string" ? row.name : undefined,
    line1: typeof row.line1 === "string" ? row.line1 : "",
    city: typeof row.city === "string" ? row.city : "",
    state: typeof row.state === "string" ? row.state : "",
    postalCode: typeof row.postalCode === "string" ? row.postalCode : "",
  };
  return isCompleteShipTo(address) ? address : null;
}

function toStripeAddress(address: ShipToAddress): Stripe.AddressParam {
  return {
    line1: address.line1.trim(),
    city: address.city.trim(),
    state: address.state.trim(),
    postal_code: address.postalCode.trim(),
    country: "US",
  };
}

let taxReadyUntil = 0;
let taxReady = false;

/** Stripe Tax only calculates after a head office address is saved. */
export async function stripeTaxReady(stripe: Stripe): Promise<boolean> {
  const now = Date.now();
  if (now < taxReadyUntil) return taxReady;
  try {
    const settings = await stripe.tax.settings.retrieve();
    taxReady = settings.status === "active";
  } catch {
    taxReady = false;
  }
  taxReadyUntil = now + 60_000;
  return taxReady;
}

export async function ensureTaxCustomer(
  stripe: Stripe,
  input: {
    userId: string;
    email: string;
    name?: string;
    shipTo?: ShipToAddress | null;
  }
): Promise<string> {
  const listed = await stripe.customers.list({ email: input.email, limit: 10 });
  const existing = listed.data.find(
    (row) => row.metadata?.site === CHECKOUT_SITE && row.metadata?.userId === input.userId
  );
  const address = input.shipTo ? toStripeAddress(input.shipTo) : undefined;
  const shipping = address
    ? { name: input.shipTo?.name?.trim() || input.name || "Practice", address }
    : undefined;

  if (!existing) {
    const created = await stripe.customers.create({
      email: input.email,
      name: input.name,
      address,
      shipping,
      metadata: { site: CHECKOUT_SITE, userId: input.userId },
    });
    return created.id;
  }

  if (address) {
    await stripe.customers.update(existing.id, {
      name: input.name || existing.name || undefined,
      address,
      shipping,
    });
  }
  return existing.id;
}

export function taxedPriceData(input: {
  name: string;
  unitAmount: number;
  taxCode: string;
  description?: string;
}): Stripe.Checkout.SessionCreateParams.LineItem.PriceData {
  return {
    currency: "usd",
    unit_amount: input.unitAmount,
    tax_behavior: "exclusive",
    product_data: {
      name: input.name,
      description: input.description,
      tax_code: input.taxCode,
    },
  };
}

export function checkoutTaxParams(customerId: string): Pick<
  Stripe.Checkout.SessionCreateParams,
  "customer" | "customer_update" | "automatic_tax" | "shipping_address_collection"
> {
  return {
    customer: customerId,
    customer_update: { shipping: "auto" },
    automatic_tax: { enabled: true },
    shipping_address_collection: { allowed_countries: ["US"] },
  };
}
