import { DESIGN_REVISION_PRICE } from "@/lib/products/denture-design";
import { SHIPPING_FLAT_RATE } from "@/lib/shipping";

/** Printed full dentures are captured with the JB Tray. */

export const COMPLETE_DENTURE_INTRO = {
  title: "Printed full denture",
  description:
    "Printed full denture. Record the final impression and jaw relation with the JB Tray, then we print the try-in and the finished denture.",
};

/** Shown wherever a dentist is told how a second physical try-in is billed. */
export const TRY_IN_REVISION_NOTE =
  `You approve the design before it prints, and design changes before printing are included. If the try-in needs a change, we redesign and reprint for $${DESIGN_REVISION_PRICE} plus $${SHIPPING_FLAT_RATE} one-way shipping, and that delivery becomes a third visit.`;

export const RECORD_PROTOCOL_LABELS: Record<
  "complete" | "jb_tray",
  { sectionLabel: string; equipmentNote: string }
> = {
  complete: {
    sectionLabel: "Records: JB Tray",
    equipmentNote: "One-visit tray impression, vertical dimension, and centric relation.",
  },
  jb_tray: {
    sectionLabel: "Records: JB Tray",
    equipmentNote: "One-visit tray impression, vertical dimension, and centric relation.",
  },
};

export const COMPLETE_DENTURE_CATEGORIES = ["complete", "jb_tray"] as const;

export function isCompleteDentureCategory(category: string | null | undefined): boolean {
  return category === "complete" || category === "jb_tray";
}
