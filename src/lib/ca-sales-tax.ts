import { CA_BASE_SALES_TAX_RATE, CA_CITY_SALES_TAX_RATES } from "@/lib/ca-sales-tax-rates";

export type SalesTaxQuote = {
  cents: number;
  rate: number;
  label: string;
};

export function isCaliforniaState(state: string | null | undefined): boolean {
  const value = state?.trim().toLowerCase() ?? "";
  return value === "ca" || value === "california";
}

/** Combined CDTFA rate for a California city. Unknown cities use the statewide 7.25% base. */
export function californiaCityRate(city: string | null | undefined): number {
  const key = city?.trim().toLowerCase().replace(/^city of\s+/, "") ?? "";
  return CA_CITY_SALES_TAX_RATES[key] ?? CA_BASE_SALES_TAX_RATE;
}

/** Sales tax on the merchandise. Shipping is a separate carrier charge and is not taxed. */
export function salesTaxForAddress(
  taxableDollars: number,
  address: { city?: string | null; state?: string | null }
): SalesTaxQuote {
  if (!isCaliforniaState(address.state) || taxableDollars <= 0) {
    return { cents: 0, rate: 0, label: "Sales tax" };
  }
  const rate = californiaCityRate(address.city);
  return {
    cents: Math.round(taxableDollars * rate * 100),
    rate,
    label: `Sales tax (${(rate * 100).toFixed(2)}%)`,
  };
}

export function formatMoney(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
