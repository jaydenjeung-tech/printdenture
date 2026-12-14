/** Design work order the lab fills before a case goes to the design partner. */

export const DESIGN_SERVICE_TYPES = [
  "Complete Denture",
  "Full denture design",
  "Partial",
  "All-on-X monolithic",
  "All-on-X complex",
] as const;

export const DESIGN_YES_NO = ["Yes", "No"] as const;
export const DESIGN_JAWS = ["Upper", "Lower", "Both jaws"] as const;
export const DESIGN_SHADE_LETTERS = ["A", "B", "C", "D", "Bleach"] as const;
export const DESIGN_SHADE_NUMBERS = ["1", "2", "3", "3.5", "4"] as const;
export const DESIGN_OCCLUSIONS = [
  "Balanced Occlusion",
  "Lingualized Occlusion",
  "Monoplane Occlusion",
] as const;

export type DesignOrder = {
  serviceType: (typeof DESIGN_SERVICE_TYPES)[number];
  printMilling: (typeof DESIGN_YES_NO)[number];
  express: (typeof DESIGN_YES_NO)[number];
  jaw: (typeof DESIGN_JAWS)[number];
  shadeLetter: (typeof DESIGN_SHADE_LETTERS)[number];
  shadeNumber: (typeof DESIGN_SHADE_NUMBERS)[number];
  occlusion: (typeof DESIGN_OCCLUSIONS)[number];
  directions: string;
};

function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T | null {
  const raw = String(value ?? "").trim();
  return (allowed as readonly string[]).includes(raw) ? (raw as T) : null;
}

export function parseDesignOrder(value: unknown): DesignOrder | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const serviceType = oneOf(row.serviceType, DESIGN_SERVICE_TYPES);
  const printMilling = oneOf(row.printMilling, DESIGN_YES_NO);
  const express = oneOf(row.express, DESIGN_YES_NO);
  const jaw = oneOf(row.jaw, DESIGN_JAWS);
  const shadeLetter = oneOf(row.shadeLetter, DESIGN_SHADE_LETTERS);
  const shadeNumber = oneOf(row.shadeNumber, DESIGN_SHADE_NUMBERS);
  const occlusion = oneOf(row.occlusion, DESIGN_OCCLUSIONS);
  if (!serviceType || !printMilling || !express || !jaw || !shadeLetter || !shadeNumber || !occlusion) {
    return null;
  }
  return {
    serviceType,
    printMilling,
    express,
    jaw,
    shadeLetter,
    shadeNumber,
    occlusion,
    directions: String(row.directions ?? "").trim().slice(0, 4000),
  };
}

export function designOrderLines(order: DesignOrder): [string, string][] {
  return [
    ["Service type", order.serviceType],
    ["Print & milling", order.printMilling],
    ["24-hour express", order.express],
    ["Jaw", order.jaw],
    ["Teeth shade", order.shadeLetter === "Bleach" ? `Bleach ${order.shadeNumber}` : `${order.shadeLetter}${order.shadeNumber}`],
    ["Occlusion", order.occlusion],
    ...(order.directions.trim() ? [["Additional directions", order.directions.trim()] as [string, string]] : []),
  ];
}

export function prefillDesignOrder(input: {
  productName?: string | null;
  shade?: string | null;
  arch?: string | null;
  occlusion?: string | null;
}): DesignOrder {
  const name = (input.productName ?? "").toLowerCase();
  const serviceType = name.includes("all-on") && name.includes("complex")
    ? "All-on-X complex"
    : name.includes("all-on")
      ? "All-on-X monolithic"
      : name.includes("design")
        ? "Full denture design"
        : name.includes("partial") || name.includes("flipper")
          ? "Partial"
          : "Complete Denture";
  const shade = (input.shade ?? "").trim();
  const shadeLetter = shade.startsWith("Bleach")
    ? "Bleach"
    : DESIGN_SHADE_LETTERS.find((letter) => letter !== "Bleach" && shade.startsWith(letter)) ?? "A";
  const shadeRest = shadeLetter === "Bleach" ? shade.slice("Bleach".length).trim() : shade.slice(shadeLetter.length);
  const shadeNumber = DESIGN_SHADE_NUMBERS.find((number) => number === shadeRest) ?? "2";
  const jaw = input.arch === "lower" ? "Lower" : input.arch === "both" ? "Both jaws" : "Upper";
  const occlusion = oneOf(input.occlusion, DESIGN_OCCLUSIONS) ?? "Lingualized Occlusion";
  return {
    serviceType,
    printMilling: "No",
    express: "No",
    jaw,
    shadeLetter,
    shadeNumber,
    occlusion,
    directions: "",
  };
}
