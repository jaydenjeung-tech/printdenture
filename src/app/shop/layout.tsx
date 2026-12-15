import { pageMetadata } from "@/lib/seo/site";
import type { Metadata } from "next";

export const metadata: Metadata = pageMetadata({
  title: "Buy JB Tray and POP Bow Denture Impression Trays — PrintDenture",
  description:
    "Order JB Tray boxes and POP Bows for single-sitting denture records: final impression and jaw relation in one tray, no wax rim.",
  path: "/shop",
});

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
