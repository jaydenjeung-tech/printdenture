import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shop JB Tray and POP Bow — PrintDenture",
  description:
    "Order JB Tray boxes and POP Bows for single-sitting denture records: final impression and jaw relation in one tray, no wax rim.",
  alternates: { canonical: "/shop" },
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
