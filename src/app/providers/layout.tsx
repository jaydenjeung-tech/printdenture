import { pageMetadata } from "@/lib/seo/site";
import type { Metadata } from "next";

export const metadata: Metadata = pageMetadata({
  title: "Become a 2-Visit Denture Provider: Training and Demo — PrintDenture",
  description:
    "Faculty-led JB Tray training for dentists who treat denture patients. Request a guided demo case and start delivering printed dentures in two visits.",
  path: "/providers",
});

export default function ProvidersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
