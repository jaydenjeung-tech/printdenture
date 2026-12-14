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
  `One design revision is included through the printed try-in. If it still needs a change, the case ships back to the lab and out again. The practice pays $${DESIGN_REVISION_PRICE} for the revision and $${SHIPPING_FLAT_RATE} one-way shipping.`;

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
