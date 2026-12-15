import { pageMetadata } from "@/lib/seo/site";
import type { Metadata } from "next";
import { MarketingShell } from "@/components/marketing/marketing-shell";
import { GuideBreadcrumb } from "@/components/marketing/guide-ui";
import JbTrayGuideContent from "@/components/jb-tray-guide-content";

export const metadata: Metadata = pageMetadata({
  title: "JB Tray Clinical Guide: Denture Impression and Bite in One Tray — PrintDenture",
  description:
    "JB Tray (Just Border) chairside reference: features, tray structure, and maxillary and mandibular steps for one-visit complete denture records.",
  path: "/guides/jb-tray",
});

export default function JbTrayGuidePage() {
  return (
    <MarketingShell>
      <GuideBreadcrumb deviceName="JB Tray" systemHref="/the-system#jb-tray" />
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12 lg:py-16">
        <JbTrayGuideContent />
      </div>
    </MarketingShell>
  );
}
