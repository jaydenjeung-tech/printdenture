import { Suspense } from "react";
import type { Metadata } from "next";
import ImpressionTrainingContent from "@/components/impression-training-content";
import { GuideBreadcrumb } from "@/components/marketing/guide-ui";
import { MarketingShell } from "@/components/marketing/marketing-shell";

export const metadata: Metadata = {
  title: "JB Tray Impression 101 | PrintDenture",
  description:
    "Choose a JB Tray video, then follow each lesson: watch the clip, answer one question, and take the final check.",
  alternates: { canonical: "/guides/jb-tray/training" },
};

export default function ImpressionTrainingPage() {
  return (
    <MarketingShell>
      <GuideBreadcrumb deviceName="JB Tray" systemHref="/the-system#jb-tray" current="Impression 101" />
      <div className="mx-auto max-w-7xl px-6 pb-12 pt-6 lg:px-10 lg:pb-16 lg:pt-8">
        <Suspense>
          <ImpressionTrainingContent />
        </Suspense>
      </div>
    </MarketingShell>
  );
}
