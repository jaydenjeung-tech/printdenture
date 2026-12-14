import Link from "next/link";
import { HeroBackdrop } from "@/components/marketing/hero-backdrop";
import { HeroVideoPanel } from "@/components/marketing/hero-video-panel";
import { MarketingShell } from "@/components/marketing/marketing-shell";
import { CtaLink } from "@/components/marketing/primitives";
import { CHAIRSIDE_INSTRUCTIONS, LEARN_MORE_LINKS } from "@/lib/marketing/copy";
import type { Metadata } from "next";
import {
  DENTURE_DESIGN_PRICE_PER_ARCH,
  DESIGN_REVISION_PRICE,
} from "@/lib/products/denture-design";
import {
  FLIPPER_MAX_TEETH,
  FLIPPER_PRICE,
  FULL_DENTURE_PRICE_PER_ARCH,
  NIGHT_GUARD_PRICE_PER_ARCH,
  PARTIAL_PRICE_PER_ARCH,
} from "@/lib/products/arch-pricing";
import { SHIPPING_FLAT_RATE } from "@/lib/shipping";
import { jsonLdString, labProductsJsonLd } from "@/lib/seo/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const HERO_FACTS = [
  { value: `$${FULL_DENTURE_PRICE_PER_ARCH}`, label: "per arch" },
  { value: "Try-in", label: "printed, included" },
  { value: "2 visits", label: "if the try-in is accepted" },
  { value: "50% off", label: "your first case" },
] as const;

const OTHER_PRODUCTS = [
  {
    name: "Flexible partial",
    price: `$${PARTIAL_PRICE_PER_ARCH}`,
    unit: "per arch",
    detail: "Printed flexible partial with digital clasp design.",
    href: "/pricing#pricing-partial",
  },
  {
    name: "Temporary flipper",
    price: `$${FLIPPER_PRICE}`,
    unit: `up to ${FLIPPER_MAX_TEETH} teeth`,
    detail: "Printed flipper for a quick interim tooth replacement.",
    href: "/pricing#pricing-partial",
  },
  {
    name: "Night guard",
    price: `$${NIGHT_GUARD_PRICE_PER_ARCH}`,
    unit: "per arch",
    detail: "Printed in soft, hard, or Thermo-flex. One rate for every material.",
    href: "/pricing#pricing-removable",
  },
  {
    name: "Denture design only",
    price: `$${DENTURE_DESIGN_PRICE_PER_ARCH}`,
    unit: "per arch",
    detail: "You print in-house. First design and one revision included.",
    href: "/pricing#pricing-design",
  },
] as const;

const PILOT_STUDY = {
  href: "https://doi.org/10.3390/jcm14248804",
  citation: "Choi J-W, Yun M-J, Jang I-H, Kim D-H, Lee Y-J, Huh J-B. J. Clin. Med. 2025;14(24):8804.",
  title:
    "A comparative analysis of traditional self-curing resin custom tray and thermoplastic tray for final impressions in edentulous patients: a pilot study",
} as const;

const STEPS = [
  {
    n: "01",
    visit: "Visit 1",
    title: "Final impression and jaw relation",
    text: "The JB Tray records both in one sitting. This visit holds only when those records are captured together.",
    note: "Both records, one sitting",
    instructions: true,
    conditional: false,
  },
  {
    n: "02",
    visit: "Visit 2",
    title: "Printed try-in",
    text: "The patient verifies fit, occlusion, and esthetics. If nothing needs to change, the case ends here.",
    note: "Complete if accepted",
    conditional: false,
  },
  {
    n: "03",
    visit: "Visit 3",
    title: "Definitive delivery",
    text: "If the try-in still needs a change, that next revision is $25 and the patient returns for delivery.",
    note: "Only if the try-in needs a change",
    conditional: true,
  },
] as const;

export default function Home() {
  return (
    <MarketingShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(labProductsJsonLd()) }}
      />
      <section className="pt-[4.25rem]">
        <div className="relative">
          <div className="relative aspect-video w-full">
            <HeroBackdrop />
          </div>
          <div className="relative z-30 px-6 py-10 xl:absolute xl:inset-0 xl:flex xl:items-start xl:px-6 xl:pt-14 xl:pb-0">
            <div className="max-w-6xl mx-auto w-full">
              <div className="max-w-xl xl:bg-white/80 xl:backdrop-blur-sm xl:p-8 xl:-ml-8">
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--pd-teal-dark)]">
                  Printed full dentures · JB Tray workflow
                </p>
                <h1 className="mt-3 text-[clamp(2.2rem,5.5vw,3.75rem)] font-semibold tracking-[-0.04em] leading-[1.05] text-[var(--pd-navy)]">
                  Impression and bite in one tray.
                  <span className="block text-[var(--pd-teal-dark)]">No wax rim. Two visits.</span>
                </h1>
                <p className="mt-5 text-[17px] sm:text-[19px] leading-relaxed text-[var(--pd-slate)]">
                  The JB Tray captures the final impression and the jaw relation in the same sitting, so there is no separate custom tray or wax rim appointment. Visit 2 is a printed try-in. If it is right, the case ends there.
                </p>
                <dl className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-px border border-[var(--pd-border)] bg-[var(--pd-border)]">
                  {HERO_FACTS.map((fact) => (
                    <div key={fact.label} className="bg-white/95 px-4 py-3">
                      <dt className="sr-only">{fact.label}</dt>
                      <dd className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--pd-navy)]">{fact.value}</dd>
                      <dd className="text-[12px] leading-snug text-[var(--pd-muted)]">{fact.label}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <CtaLink href="/first-case" className="h-12 px-6 text-[15px]">
                    Start your first case at 50% off
                  </CtaLink>
                  <CtaLink href="/pricing" variant="secondary" className="h-12 px-6 text-[15px] bg-white/90">
                    See all pricing
                  </CtaLink>
                </div>
                <p className="mt-3 text-[13px] text-[var(--pd-muted)]">
                  The first JB Tray and POP Bow are included with the first case.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[var(--pd-bg)] px-6 pt-16 pb-16 sm:pt-20 sm:pb-20">
        <div className="max-w-6xl mx-auto grid items-start gap-10 lg:grid-cols-2 lg:gap-12">
          <ol>
            {STEPS.map((step, index) => {
              const next = STEPS[index + 1];
              return (
                <li key={step.n} className="grid grid-cols-[2.75rem_1fr] gap-x-4">
                  <div className="flex flex-col items-center">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center border text-[13px] font-semibold tracking-wide ${
                        step.conditional
                          ? "border-dashed border-[var(--pd-navy)] bg-white text-[var(--pd-navy)]"
                          : "border-[var(--pd-navy)] bg-[var(--pd-navy)] text-white"
                      }`}
                    >
                      {step.n}
                    </span>
                    {next && (
                      <span
                        className={`my-1 w-px flex-1 min-h-6 ${
                          next.conditional
                            ? "border-l border-dashed border-[var(--pd-navy)]/40"
                            : "bg-[var(--pd-navy)]/25"
                        }`}
                        aria-hidden
                      />
                    )}
                  </div>
                  <div className={next ? "pb-7" : ""}>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--pd-teal-dark)]">
                      {step.visit}
                    </p>
                    <h2 className="mt-1 text-[20px] font-semibold tracking-[-0.02em] text-[var(--pd-navy)]">
                      {step.title}
                    </h2>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--pd-slate)]">{step.text}</p>
                    {"instructions" in step && (
                      <Link
                        href={CHAIRSIDE_INSTRUCTIONS.href}
                        className="mt-2 inline-block text-[14px] font-medium text-[var(--pd-teal-dark)] hover:text-[var(--pd-navy)] transition-colors"
                      >
                        {CHAIRSIDE_INSTRUCTIONS.label} →
                      </Link>
                    )}
                    <p className="mt-2 text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--pd-muted)]">
                      {step.note}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--pd-teal-dark)]">
              Visit 1 manual
            </p>
            <HeroVideoPanel />
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center gap-4 text-center">
          <div className="flex flex-col items-center gap-3">
            <CtaLink href="/first-case" className="h-14 px-8 text-[16px]">
              Start with 50% off your first case
            </CtaLink>
            <p className="max-w-md text-[15px] leading-relaxed text-[var(--pd-slate)]">
              The first JB Tray and POP Bow are included, so a practice can start the case without buying equipment.
            </p>
          </div>
          <Link
            href={CHAIRSIDE_INSTRUCTIONS.href}
            className="text-[15px] text-[var(--pd-muted)] hover:text-[var(--pd-navy)] transition-colors"
          >
            {CHAIRSIDE_INSTRUCTIONS.homeLabel}
          </Link>
          <Link
            href="/providers#demo"
            className="text-[15px] text-[var(--pd-muted)] hover:text-[var(--pd-navy)] transition-colors"
          >
            Want someone to walk you through it? Request a demo
          </Link>
        </div>
      </section>

      <section className="px-6 py-14 bg-white border-y border-[var(--pd-border)]">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-[clamp(1.75rem,4vw,2.5rem)] font-semibold tracking-[-0.04em] text-[var(--pd-navy)]">
            2 visits, unless it needs a change
          </p>
          <p className="mt-4 text-[17px] leading-relaxed text-[var(--pd-slate)]">
            {`A right try-in ends the case. The design and one revision are already included. If it still needs a change, the printed case ships back and out again: $${DESIGN_REVISION_PRICE} for the revision and $${SHIPPING_FLAT_RATE} one-way shipping, and that delivery is a third visit.`}
          </p>
        </div>
      </section>

      <section className="px-6 py-16 bg-[var(--pd-bg)]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-0.03em] text-[var(--pd-navy)]">
            The same lab prints more than dentures
          </h2>
          <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-[var(--pd-slate)]">
            Order partials, flippers, and night guards on the same account, with the same shipping and the same lab.
          </p>
          <ul className="mt-8 grid gap-px border border-[var(--pd-border)] bg-[var(--pd-border)] sm:grid-cols-2 lg:grid-cols-4">
            {OTHER_PRODUCTS.map((product) => (
              <li key={product.name} className="bg-white">
                <Link
                  href={product.href}
                  className="flex h-full flex-col px-5 py-6 hover:bg-[var(--pd-surface)] transition-colors"
                >
                  <span className="text-[17px] font-semibold text-[var(--pd-navy)]">{product.name}</span>
                  <span className="mt-2 text-[28px] font-semibold tracking-[-0.03em] text-[var(--pd-teal-dark)]">
                    {product.price}
                    <span className="ml-1.5 text-[13px] font-medium tracking-normal text-[var(--pd-muted)]">
                      {product.unit}
                    </span>
                  </span>
                  <span className="mt-2 text-[14px] leading-relaxed text-[var(--pd-slate)]">{product.detail}</span>
                  <span className="mt-auto pt-4 text-[14px] font-medium text-[var(--pd-teal-dark)]">See pricing →</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-6 py-14 bg-white border-y border-[var(--pd-border)]">
        <div className="max-w-3xl mx-auto">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--pd-teal-dark)]">
            Clinical research
          </p>
          <h2 className="mt-2 text-[clamp(1.35rem,2.6vw,1.75rem)] font-semibold tracking-[-0.03em] text-[var(--pd-navy)]">
            Developed and studied at Pusan National University
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-[var(--pd-slate)]">
            Prof. Huh Jung-bo&apos;s group compared the JB Tray with two custom-tray techniques for final impressions in edentulous patients.
          </p>
          <a
            href={PILOT_STUDY.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 block border border-[var(--pd-border)] px-5 py-4 hover:bg-[var(--pd-surface)] transition-colors"
          >
            <span className="block text-[15px] font-medium text-[var(--pd-navy)]">{PILOT_STUDY.title}</span>
            <span className="mt-1 block text-[13px] text-[var(--pd-muted)]">{PILOT_STUDY.citation} Read the paper →</span>
          </a>
        </div>
      </section>

      <section className="px-6 py-16">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--pd-muted)] mb-4">
            More, if you want it
          </h2>
          <ul className="border border-[var(--pd-border)] bg-white divide-y divide-[var(--pd-border)]">
            {LEARN_MORE_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 px-5 py-4 hover:bg-[var(--pd-surface)] transition-colors"
                >
                  <span className="text-[17px] font-medium text-[var(--pd-navy)]">{link.label}</span>
                  <span className="text-[15px] text-[var(--pd-muted)]">{link.detail}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </MarketingShell>
  );
}
