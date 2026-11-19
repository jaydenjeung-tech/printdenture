import type { Metadata } from "next";
import ImpressionTrainingContent from "@/components/impression-training-content";
import { GuideBreadcrumb } from "@/components/marketing/guide-ui";
import { MarketingShell } from "@/components/marketing/marketing-shell";

export const metadata: Metadata = {
  title: "JB Tray Impression 101 | PrintDenture",
  description:
    "Follow-along impression lesson for the dentist or the staff. Do each JB Tray step, stop when it says you are done, then scan the records.",
};

export default function ImpressionTrainingPage() {
  return (
    <MarketingShell>
      <GuideBreadcrumb deviceName="JB Tray" systemHref="/the-system#jb-tray" current="Impression 101" />
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12 lg:py-16">
        <ImpressionTrainingContent />
      </div>
    </MarketingShell>
  );
}
