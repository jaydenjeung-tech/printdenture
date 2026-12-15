import { pageMetadata } from "@/lib/seo/site";
import { DESIGN_REVISION_PRICE } from "@/lib/products/denture-design";
import { SHIPPING_FLAT_RATE } from "@/lib/shipping";
import { IMPRESSION_TRAINING_PATH } from "@/lib/guides/impression-training";
import { MarketingShell, PageHero } from "@/components/marketing/marketing-shell";
import { VisitProtocolsComparison } from "@/components/marketing/visit-protocols";
import { WORKFLOW_STEPS } from "@/lib/marketing/copy";
import { CtaLink } from "@/components/marketing/primitives";
import Image from "next/image";
import Link from "next/link";

export const metadata = pageMetadata({
  title: "How 2-Visit Printed Dentures Work: Records, Try-in, Delivery — PrintDenture",
  description:
    `Visit 1: final impression and bite in one JB Tray sitting. Visit 2: printed try-in, the last visit if nothing changes. Design changes before printing are included; a post-try-in redesign is $${DESIGN_REVISION_PRICE} plus $${SHIPPING_FLAT_RATE} shipping.`,
  path: "/how-it-works",
});

export default function HowItWorksPage() {
  return (
    <MarketingShell labName="Dental Lab">
      <PageHero
        eyebrow="Workflow"
        title="The try-in can be the last visit."
        lead={`Design changes before printing are included. If the try-in needs a change, we redesign and reprint for $${DESIGN_REVISION_PRICE} plus $${SHIPPING_FLAT_RATE} one-way shipping, and that delivery becomes a third visit.`}
        showLabPartner={false}
      />

      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <ol className="grid gap-px bg-[var(--pd-border)] border border-[var(--pd-border)] md:grid-cols-3">
            {WORKFLOW_STEPS.map((step) => (
              <li key={step.step} className="bg-white p-7 lg:p-8">
                <span className="text-[11px] font-semibold tracking-[0.12em] text-[var(--pd-teal)]">
                  STEP {step.step}
                </span>
                <h2 className="text-[20px] font-semibold text-[var(--pd-navy)] mt-3 mb-1 leading-snug">
                  {step.title}
                </h2>
                <p className="text-[13px] text-[var(--pd-muted)] mb-4">{step.subtitle}</p>
                <p className="text-[15px] leading-relaxed text-[var(--pd-slate)]">{step.description}</p>
                {step.step === "01" && (
                  <Link
                    href={IMPRESSION_TRAINING_PATH}
                    className="mt-5 flex items-center justify-between gap-3 border-2 border-[var(--pd-teal-dark)] bg-[var(--pd-teal)]/10 px-4 py-3 text-left transition-colors hover:bg-[var(--pd-teal)]/20"
                  >
                    <span>
                      <span className="block text-[14px] font-semibold text-[var(--pd-navy)]">
                        Watch the training
                      </span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-[var(--pd-slate)]">
                        Impression 101 and the clinical cases, one step at a time.
                      </span>
                    </span>
                    <span className="text-[18px] text-[var(--pd-teal-dark)]" aria-hidden>
                      →
                    </span>
                  </Link>
                )}
              </li>
            ))}
          </ol>

          <p className="mt-6 border border-[var(--pd-teal)]/30 bg-[var(--pd-teal)]/5 px-6 py-4 text-[14px] leading-relaxed text-[var(--pd-slate)]">
            <span className="font-semibold text-[var(--pd-navy)]">Clinical note. </span>
            A printed try-in is included before final delivery. Verify esthetics and occlusion chairside — we do not recommend skipping try-in verification.
          </p>

          <div className="relative mt-10 aspect-[1024/576] w-full overflow-hidden border border-[var(--pd-border)] bg-white">
            <Image
              src="/images/visit-protocols/denture-visit-comparison.jpg"
              alt="Traditional five-visit denture procedure compared with a shorter workflow: one-step final impression and jaw relation, try-in, then delivery"
              fill
              className="object-contain"
              sizes="(max-width: 1280px) 100vw, 1280px"
            />
          </div>
        </div>
      </section>

      <VisitProtocolsComparison />

      <section className="py-16 px-6 text-center">
        <CtaLink href="/providers#demo">Request a clinical demo</CtaLink>
      </section>
    </MarketingShell>
  );
}
