import { pageMetadata } from "@/lib/seo/site";
import { MarketingShell, PageHero } from "@/components/marketing/marketing-shell";
import { DeviceDetailSections, ProtocolChooserNote } from "@/components/marketing/device-sections";
import { GuideImageFrame } from "@/components/marketing/guide-image";
import { CtaLink, SectionEyebrow } from "@/components/marketing/primitives";
import { HUH_JUNGBO_PROFILE } from "@/lib/marketing/copy";

export const metadata = pageMetadata({
  title: "JB Tray & POP Bow: One-Visit Denture Impression and Bite Records — PrintDenture",
  description:
    "JB Tray records the final denture impression and jaw relation in one sitting, no wax rim; POP Bow records the occlusal plane. Developed by Prof. Huh Jung-bo, Pusan National University.",
  path: "/the-system",
});

export default function TheSystemPage() {
  return (
    <MarketingShell>
      <PageHero
        eyebrow="Capture devices"
        title="A clinically-developed capture system — not a gadget."
        lead="Purpose-built recording devices developed by university prosthodontics faculty — designed for predictable, single-appointment capture."
      />

      <DeviceDetailSections />
      <ProtocolChooserNote />

      <section id="inventor" className="scroll-mt-28 py-20 px-6">
        <div className="max-w-7xl mx-auto grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <GuideImageFrame
            src={HUH_JUNGBO_PROFILE.src}
            alt={HUH_JUNGBO_PROFILE.alt}
            variant="banner"
            className="mx-auto w-full max-w-lg lg:mx-0"
          />
          <div>
            <SectionEyebrow>The inventor</SectionEyebrow>
            <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-0.03em] text-[var(--pd-navy)] mb-2">
              Huh Jung-bo, DDS, PhD
            </h2>
            <p className="text-[15px] font-medium text-[var(--pd-teal-dark)] mb-6">
              Professor of Prosthodontics, Pusan National University
            </p>
            <p className="text-[16px] leading-relaxed text-[var(--pd-slate)] mb-6">
              Inventor of eight or more clinical prosthetic devices used in denture and removable
              prosthodontics workflows. The JB capture system reflects decades of faculty-led
              development focused on reducing chair time while keeping the records rigorous.
            </p>
            <ul className="space-y-3 mb-8">
              {[
                "Inventor of 8+ clinical prosthetic devices",
                "Faculty-led device development",
                "Exclusive U.S. distribution through PrintDenture",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-[14px] text-[var(--pd-slate)]">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--pd-teal)]" />
                  {item}
                </li>
              ))}
            </ul>
            <CtaLink href="/providers#apply">Become a provider</CtaLink>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
