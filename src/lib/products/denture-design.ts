/** Full denture design only. Fabrication stays a separate case. Ultran assigns JBJD. */

export const DENTURE_DESIGN_NAME = "Full Denture Design";
export const DENTURE_DESIGN_PRICE_PER_ARCH = 45;
/** Redesign after the printed try-in (changes before printing are free). Charged to the practice. */
export const DESIGN_REVISION_PRICE = 25;
/** Dentist-facing scope of a design-only order. */
export const DENTURE_DESIGN_SUMMARY =
  `Design changes before printing are included. $${DENTURE_DESIGN_PRICE_PER_ARCH} per arch. A redesign after the try-in is $${DESIGN_REVISION_PRICE}.`;

export const DESIGN_SHADE_LETTERS = ["A", "B", "C", "D", "Bleach"] as const;
export const DESIGN_SHADE_NUMBERS = ["1", "2", "3", "3.5", "4"] as const;

/**
 * Tooth colors the printed denture resin can reproduce.
 * Lucitone Digital Try-In bottles: A1, A2, A3, B1, B2, BL3.
 * The final IPN tooth resin includes these; the try-in the patient sees does not go beyond them.
 */
export const PRINT_RESIN_TOOTH_SHADES = [
  { label: "A1", letter: "A", number: "1" },
  { label: "A2", letter: "A", number: "2" },
  { label: "A3", letter: "A", number: "3" },
  { label: "B1", letter: "B", number: "1" },
  { label: "B2", letter: "B", number: "2" },
  { label: "BL3", letter: "Bleach", number: "3" },
] as const;

export function printResinShadeByLabel(label: string) {
  return PRINT_RESIN_TOOTH_SHADES.find((shade) => shade.label === label);
}

export function isPrintResinToothShade(letter: string, number: string): boolean {
  return PRINT_RESIN_TOOTH_SHADES.some((shade) => shade.letter === letter && shade.number === number);
}

export const DENTURE_BASE_SHADES = ["Original", "Light", "Dark"] as const;

export function isDentureBaseShade(value: string): boolean {
  return (DENTURE_BASE_SHADES as readonly string[]).includes(value);
}

/** Printed prostheses with a pink base. Design-only orders skip this — the base resin is chosen when the denture is printed. */
export function productNeedsDentureBase(product: {
  category?: string | null;
  name?: string | null;
} | null | undefined): boolean {
  if (!product) return false;
  if (product.category === "design" || /\bfull denture design\b/i.test(product.name ?? "")) return false;
  const category = product.category ?? "";
  if (category === "nightguard" || category === "sportsguard" || category === "equipment") return false;
  if (["jb_tray", "complete", "partial", "immediate"].includes(category)) return true;
  return /\b(denture|partial|flipper)\b/i.test(product.name ?? "");
}

export const DESIGN_OCCLUSIONS = [
  "Balanced Occlusion",
  "Lingualized Occlusion",
  "Monoplane Occlusion",
] as const;

export type DesignShadeLetter = (typeof DESIGN_SHADE_LETTERS)[number];
export type DesignShadeNumber = (typeof DESIGN_SHADE_NUMBERS)[number];
export type DesignOcclusion = (typeof DESIGN_OCCLUSIONS)[number];

export function isDentureDesignProduct(product: {
  name?: string | null;
  category?: string | null;
}): boolean {
  if (product.category === "design") return true;
  return /\bfull denture design\b/i.test(product.name ?? "");
}

/** Full denture and design-only cases. Design is assigned inside PrintDenture, not sent to Ultran. */
export function orderAssignsDesignInPrintDenture(product: {
  name?: string | null;
  category?: string | null;
}): boolean {
  if (isDentureDesignProduct(product)) return true;
  if (product.category === "complete" || product.category === "jb_tray") return true;
  return /\b(complete denture|full denture)\b/i.test(product.name ?? "");
}

export function dentureDesignShade(letter: string, number: string): string {
  if (!letter || !number) return "";
  if (letter === "Bleach") return `Bleach ${number}`;
  return `${letter}${number}`;
}

export function dentureDesignJaw(arch: string): "Upper" | "Lower" | "Both jaws" | null {
  if (arch === "upper") return "Upper";
  if (arch === "lower") return "Lower";
  if (arch === "both") return "Both jaws";
  return null;
}

/** Work order text Ultran's JBJD form can read back. */
export function formatDentureDesignWorkOrder(input: {
  arch: string;
  shadeLetter: string;
  shadeNumber: string;
  occlusion: string;
  base?: string;
  directions?: string;
}): string {
  const jaw = dentureDesignJaw(input.arch);
  const lines = [
    "Service type: Complete Denture",
    "Print & milling: No",
    "24-hour express: No",
    `Jaw: ${jaw ?? ""}`,
    `Teeth shade letter: ${input.shadeLetter}`,
    `Teeth shade number: ${input.shadeNumber}`,
    input.occlusion ? `Occlusion: ${input.occlusion}` : "",
    input.base ? `Denture base: ${input.base}` : "",
  ];
  const directions = input.directions?.trim();
  if (directions) lines.push(`Additional directions: ${directions}`);
  return lines.filter(Boolean).join("\n");
}
