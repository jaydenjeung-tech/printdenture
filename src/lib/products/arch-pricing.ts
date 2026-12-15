/** Arch-based line pricing — product SKU is prosthesis type; arch is chosen in case details. */

export type ArchSelection = "upper" | "lower" | "both";

export type ArchPricingTier = {
  upper: number;
  lower: number;
  both: number;
};

/** Printed full denture. Charged per arch; both arches are two arches. */
export const FULL_DENTURE_PRICE_PER_ARCH = 260;

/** Printed flexible partial. Charged per arch; both arches are two arches. */
export const PARTIAL_PRICE_PER_ARCH = 240;

/** Per category or product-name tier (single-arch price + full-set bundle). */
export const ARCH_PRICING_BY_CATEGORY: Record<string, ArchPricingTier> = {
  complete: { upper: FULL_DENTURE_PRICE_PER_ARCH, lower: FULL_DENTURE_PRICE_PER_ARCH, both: FULL_DENTURE_PRICE_PER_ARCH * 2 },
  jb_tray: { upper: FULL_DENTURE_PRICE_PER_ARCH, lower: FULL_DENTURE_PRICE_PER_ARCH, both: FULL_DENTURE_PRICE_PER_ARCH * 2 },
  partial: { upper: PARTIAL_PRICE_PER_ARCH, lower: PARTIAL_PRICE_PER_ARCH, both: PARTIAL_PRICE_PER_ARCH * 2 },
  immediate: { upper: 479, lower: 479, both: 899 },
  overdenture: { upper: 699, lower: 699, both: 1299 },
  design: { upper: 45, lower: 45, both: 90 },
};

/** Partial & other prosthesis types priced per product name. */
export const ARCH_PRICING_BY_PRODUCT_NAME: Record<string, ArchPricingTier> = {
  "Flexible Partial Denture": {
    upper: PARTIAL_PRICE_PER_ARCH,
    lower: PARTIAL_PRICE_PER_ARCH,
    both: PARTIAL_PRICE_PER_ARCH * 2,
  },
  "Cast Metal Partial Denture": { upper: 549, lower: 549, both: 999 },
  "Removable Partial Denture": { upper: 349, lower: 349, both: 649 },
  "Locator Overdenture": { upper: 699, lower: 699, both: 1299 },
  "Bar Overdenture": { upper: 999, lower: 999, both: 1899 },
  "All-on-X Fixed Prosthesis": { upper: 1499, lower: 1499, both: 2799 },
};

/** Categories where arch affects price. Reline/repair use flat product.price. */
export const ARCH_PRICED_CATEGORIES = new Set([
  "complete",
  "jb_tray",
  "immediate",
  "partial",
  "overdenture",
  "design",
]);

export const ARCH_OPTIONS: { value: ArchSelection; label: string }[] = [
  { value: "upper", label: "Upper" },
  { value: "lower", label: "Lower" },
  { value: "both", label: "Both arches" },
];

export function productNeedsArchSelection(fields: string[]): boolean {
  return fields.includes("arch");
}

export function productUsesArchPricing(category: string, _name?: string): boolean {
  return ARCH_PRICED_CATEGORIES.has(category);
}

/** Default arch tiers from code — used only to scale bundle price when admin changes per-arch price. */
function getSeedArchPricingTier(product: {
  category: string;
  name: string;
}): ArchPricingTier | null {
  if (!productUsesArchPricing(product.category, product.name)) return null;
  return (
    ARCH_PRICING_BY_PRODUCT_NAME[product.name] ??
    ARCH_PRICING_BY_CATEGORY[product.category] ??
    null
  );
}

/** Live arch tiers — per-arch price from DB; bundle scales with the seed upper/both ratio. */
export function getArchPricingTier(product: {
  category: string;
  name: string;
  price: number;
}): ArchPricingTier | null {
  const seed = getSeedArchPricingTier(product);
  if (!seed || seed.upper <= 0) return seed;
  const ratio = product.price / seed.upper;
  return {
    upper: product.price,
    lower: product.price,
    both: Math.round(seed.both * ratio),
  };
}

/** Printed night guard — one rate for every material, charged per arch. */
export const NIGHT_GUARD_PRICE_PER_ARCH = 89;

/** One temporary flipper includes this many teeth at the product price. */
export const FLIPPER_PRICE = 119;
export const FLIPPER_MAX_TEETH = 3;
/** Each tooth past FLIPPER_MAX_TEETH adds this much to a flipper. */
export const FLIPPER_EXTRA_TOOTH_PRICE = 10;

/** Flipper price for a tooth count: the base covers up to 3 teeth, then $10 per extra tooth. */
export function flipperPrice(basePrice: number, toothCount: number): number {
  const extraTeeth = Math.max(0, Math.floor(toothCount) - FLIPPER_MAX_TEETH);
  return basePrice + extraTeeth * FLIPPER_EXTRA_TOOTH_PRICE;
}

/** Short price rule shown next to the flipper base price. */
export const FLIPPER_PRICE_RULE = `up to ${FLIPPER_MAX_TEETH} teeth, +$${FLIPPER_EXTRA_TOOTH_PRICE} per extra tooth`;

export function isTemporaryFlipper(product: { name?: string | null }): boolean {
  return /\bflippers?\b/i.test(product.name ?? "");
}

/** One prosthesis per order. Crowns still bill one unit per selected tooth. */
export function isSingleCaseProduct(product: { name?: string | null; fields?: readonly string[] | null }): boolean {
  if (isTemporaryFlipper(product)) return true;
  const fields = product.fields ?? [];
  return fields.includes("arch") || fields.includes("guardType");
}

export function isNightGuardProduct(product: { category: string; name: string }): boolean {
  return product.category === "nightguard" || /\bnight\s*guards?\b/i.test(product.name);
}

export function resolveLineItemPrice(
  product: { category: string; name: string; price: number },
  arch: string,
  toothCount = 0
): number {
  if (isNightGuardProduct(product)) {
    return arch === "both" ? product.price * 2 : product.price;
  }
  if (isTemporaryFlipper(product)) return flipperPrice(product.price, toothCount);
  const tier = getArchPricingTier(product);
  if (!tier || !arch) return product.price;
  if (arch === "upper") return tier.upper;
  if (arch === "lower") return tier.lower;
  if (arch === "both") return tier.both;
  return product.price;
}

export function formatArchLabel(arch: string): string {
  if (arch === "both") return "Both arches";
  if (arch === "upper") return "Upper";
  if (arch === "lower") return "Lower";
  return arch;
}

export function formatOrderProductName(productName: string, arch: string): string {
  if (!arch) return productName;
  return `${productName} — ${formatArchLabel(arch)}`;
}

export function formatProductPriceHint(product: {
  category: string;
  name: string;
  price: number;
}): string {
  if (isNightGuardProduct(product)) return `$${product.price} per arch`;
  if (isTemporaryFlipper(product)) return `$${product.price} for ${FLIPPER_PRICE_RULE}`;
  const tier = getArchPricingTier(product);
  if (!tier) return `$${product.price}`;
  if (tier.upper === tier.lower) {
    return `$${tier.upper} per arch`;
  }
  return `From $${Math.min(tier.upper, tier.lower)}`;
}

export type PricingCardDisplay = {
  primary: string;
  secondary?: string;
  archTiers?: { label: string; price: number }[];
  flat: boolean;
};

export function formatPricingCardPrice(product: {
  category: string;
  name: string;
  price: number;
}): PricingCardDisplay {
  if (isNightGuardProduct(product)) {
    return {
      primary: `$${product.price}`,
      secondary: "per arch",
      flat: true,
    };
  }
  if (isTemporaryFlipper(product)) {
    return {
      primary: `$${product.price}`,
      secondary: FLIPPER_PRICE_RULE,
      flat: true,
    };
  }
  const tier = getArchPricingTier(product);
  if (!tier) {
    return {
      primary: `$${product.price}`,
      secondary: "per case",
      flat: true,
    };
  }
  if (tier.upper === tier.lower) {
    return {
      primary: `$${tier.upper}`,
      secondary: "per arch",
      flat: true,
    };
  }
  return {
    primary: `$${tier.upper}`,
    secondary: "per arch",
    flat: false,
    archTiers: [
      { label: "Upper", price: tier.upper },
      { label: "Lower", price: tier.lower },
    ],
  };
}

/** Map retired arch-specific SKUs to simplified product + arch for drafts and deep links. */
export const LEGACY_PRODUCT_ARCH_MAP: Record<
  string,
  { seedName: string; arch: ArchSelection }
> = {
  "Complete Denture — JB Fork Radi+": {
    seedName: "Printed Full Denture",
    arch: "upper",
  },
  "Complete Denture — Upper (JB Fork)": {
    seedName: "Printed Full Denture",
    arch: "upper",
  },
  "Complete Denture — Lower (JB Fork)": {
    seedName: "Printed Full Denture",
    arch: "lower",
  },
  "Complete Denture — Full Set (JB Fork)": {
    seedName: "Printed Full Denture",
    arch: "both",
  },
  "Complete Denture — Upper": {
    seedName: "Printed Full Denture",
    arch: "upper",
  },
  "Complete Denture — Lower": {
    seedName: "Printed Full Denture",
    arch: "lower",
  },
  "Complete Denture — Full Set": {
    seedName: "Printed Full Denture",
    arch: "both",
  },
  "Complete Denture — Upper (JB Tray)": {
    seedName: "Printed Full Denture",
    arch: "upper",
  },
  "Complete Denture — Lower (JB Tray)": {
    seedName: "Printed Full Denture",
    arch: "lower",
  },
  "Complete Denture — Full Set (JB Tray)": {
    seedName: "Printed Full Denture",
    arch: "both",
  },
  "JB Tray Case — Upper": { seedName: "Printed Full Denture", arch: "upper" },
  "JB Tray Case — Lower": { seedName: "Printed Full Denture", arch: "lower" },
  "JB Tray Case — Full Set": { seedName: "Printed Full Denture", arch: "both" },
  "Immediate Denture — Single Arch": { seedName: "Immediate Denture", arch: "upper" },
  "Immediate Denture — Full Set": { seedName: "Immediate Denture", arch: "both" },
  "Removable Partial — Upper": { seedName: "Removable Partial Denture", arch: "upper" },
  "Removable Partial — Lower": { seedName: "Removable Partial Denture", arch: "lower" },
};

export function resolveLegacyProductSelection<T extends { id: string; name: string; active?: boolean }>(
  product: T,
  catalog: T[]
): { product: T; arch: ArchSelection } | null {
  const mapping = LEGACY_PRODUCT_ARCH_MAP[product.name];
  if (!mapping) return null;
  const replacement = catalog.find((p) => p.name === mapping.seedName && p.active !== false);
  if (!replacement) return null;
  return { product: replacement, arch: mapping.arch };
}
