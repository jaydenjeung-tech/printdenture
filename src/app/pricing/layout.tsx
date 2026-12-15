import { pageMetadata } from "@/lib/seo/site";
import { FLIPPER_PRICE, FULL_DENTURE_PRICE_PER_ARCH, NIGHT_GUARD_PRICE_PER_ARCH, PARTIAL_PRICE_PER_ARCH } from "@/lib/products/arch-pricing";
import type { Metadata } from "next";

export const metadata: Metadata = pageMetadata({
  title: `Denture Lab Pricing for Dentists: Printed Full Dentures $${FULL_DENTURE_PRICE_PER_ARCH}/Arch — PrintDenture`,
  description:
    `Printed full dentures $${FULL_DENTURE_PRICE_PER_ARCH}/arch with the try-in included, flexible partials $${PARTIAL_PRICE_PER_ARCH}/arch, flippers $${FLIPPER_PRICE}, night guards $${NIGHT_GUARD_PRICE_PER_ARCH}/arch. Design, QC, and finishing included. First case 50% off.`,
  path: "/pricing",
});

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
