/**
 * PrintDenture lab services shown on /order, /pricing and charged by /api/checkout.
 *
 * The admin Products page (the `products` table) is the source of truth for names,
 * descriptions and prices. Older catalogs used different names and prices, so until
 * `alignStorefrontCatalog` has run once, the storefront keeps showing the values below.
 * The legacy full denture name in the catalog is the marker for that state.
 */

import {
  FLIPPER_EXTRA_TOOTH_PRICE,
  FLIPPER_MAX_TEETH,
  FLIPPER_PRICE,
  FULL_DENTURE_PRICE_PER_ARCH,
  NIGHT_GUARD_PRICE_PER_ARCH,
  PARTIAL_PRICE_PER_ARCH,
} from "@/lib/products/arch-pricing";
import { DENTURE_DESIGN_NAME, DENTURE_DESIGN_PRICE_PER_ARCH, DENTURE_DESIGN_SUMMARY } from "@/lib/products/denture-design";

/** Name the full denture had before the admin catalog became the source of truth. */
export const LEGACY_FULL_DENTURE_NAME = "Complete Denture — JB Tray";
export const FULL_DENTURE_NAME = "Printed Full Denture";

/** Categories a dentist can order as a lab case on PrintDenture. */
export const STOREFRONT_LAB_CATEGORIES: readonly string[] = ["jb_tray", "partial", "nightguard", "design"];

export type PrintableLabEntry = {
  names: readonly string[];
  label: string;
  description: string;
  category: string;
  price: number;
  fields: readonly string[];
};

/** Storefront values before alignment. Also what alignment writes to the catalog once. */
export const PRINTABLE_LAB_CATALOG: readonly PrintableLabEntry[] = [
  {
    names: [LEGACY_FULL_DENTURE_NAME, FULL_DENTURE_NAME],
    label: FULL_DENTURE_NAME,
    description:
      "Printed full denture from a JB Tray final impression and jaw relation. Choose upper, lower, or both in case details.",
    category: "jb_tray",
    price: FULL_DENTURE_PRICE_PER_ARCH,
    fields: ["shade", "arch"],
  },
  {
    names: ["Flexible Partial Denture"],
    label: "Flexible Partial Denture",
    description: "Printed flexible partial. Choose the arch and the teeth to replace. Price follows the arch.",
    category: "partial",
    price: PARTIAL_PRICE_PER_ARCH,
    fields: ["shade", "arch", "toothNumber"],
  },
  {
    names: ["Temporary Flipper"],
    label: "Temporary Flipper",
    description: `Printed temporary flipper for interim esthetics. $${FLIPPER_PRICE} for up to ${FLIPPER_MAX_TEETH} teeth, $${FLIPPER_EXTRA_TOOTH_PRICE} for each extra tooth.`,
    category: "partial",
    price: FLIPPER_PRICE,
    fields: ["shade", "toothNumber"],
  },
  {
    names: [DENTURE_DESIGN_NAME],
    label: DENTURE_DESIGN_NAME,
    description: DENTURE_DESIGN_SUMMARY,
    category: "design",
    price: DENTURE_DESIGN_PRICE_PER_ARCH,
    fields: ["arch"],
  },
  {
    names: ["Night Guard", "Printed Night Guard"],
    label: "Printed Night Guard",
    description: "Printed night guard for bruxism. Choose soft, hard, or Thermo-flex.",
    category: "nightguard",
    price: NIGHT_GUARD_PRICE_PER_ARCH,
    fields: ["guardType", "arch"],
  },
];

const PRINTABLE_LAB_BY_NAME = new Map(
  PRINTABLE_LAB_CATALOG.flatMap((entry) => entry.names.map((name) => [name, entry] as const))
);

const PRINTED_NIGHT_GUARD_NAMES = ["Night Guard", "Printed Night Guard"] as const;

function isPrintedNightGuard(product: { name?: string | null; category?: string | null }): boolean {
  if (product.category === "sportsguard") return false;
  return (PRINTED_NIGHT_GUARD_NAMES as readonly string[]).includes(product.name ?? "");
}

function isTraditionalNightGuard(product: { name?: string | null; category?: string | null }): boolean {
  if (isPrintedNightGuard(product) || product.category === "sportsguard") return false;
  if (product.category === "nightguard") return true;
  return /\bnight\s*guards?\b/i.test(product.name ?? "");
}

/** Catalog entry for a row in the old fixed storefront list, if any. */
export function printableLabEntryFor(product: {
  name?: string | null;
  category?: string | null;
}): PrintableLabEntry | null {
  if (isPrintedNightGuard(product)) return PRINTABLE_LAB_BY_NAME.get("Printed Night Guard") ?? null;
  return PRINTABLE_LAB_BY_NAME.get(product.name ?? "") ?? null;
}

/** True while the catalog still has rows from before the admin catalog drove the storefront. */
export function catalogNeedsStorefrontAlignment(rows: readonly { name?: string | null }[]): boolean {
  return rows.some((row) => row.name === LEGACY_FULL_DENTURE_NAME);
}

function isLegacyPrintableLabProduct(product: { name?: string | null; category?: string | null }): boolean {
  if (isPrintedNightGuard(product)) return true;
  if (isTraditionalNightGuard(product)) return false;
  return PRINTABLE_LAB_BY_NAME.has(product.name ?? "");
}

/**
 * Lab products the storefront offers. Once the catalog is aligned this follows the
 * admin catalog: every active row for this site in a lab category.
 */
export function isPrintableLabProduct(
  product: { name?: string | null; category?: string | null },
  legacyCatalog = false
): boolean {
  if (legacyCatalog) return isLegacyPrintableLabProduct(product);
  const category = isPrintedNightGuard(product) ? "nightguard" : product.category ?? "";
  return STOREFRONT_LAB_CATEGORIES.includes(category);
}

/** Storefront view of a catalog row. Before alignment the old fixed values win. */
export function presentPrintableLabProduct<
  T extends { name: string; description: string; category?: string; price?: number; fields?: string[] },
>(product: T, legacyCatalog = false): T {
  const nightGuard = isPrintedNightGuard(product);
  if (!legacyCatalog) {
    return nightGuard ? { ...product, category: "nightguard" } : product;
  }
  const entry = printableLabEntryFor(product);
  if (!entry) return product;
  return {
    ...product,
    name: entry.label,
    description: entry.description,
    category: entry.category,
    fields: [...entry.fields],
    price: entry.price,
  };
}
