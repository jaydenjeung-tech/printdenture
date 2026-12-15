import Link from "next/link";
import { HeroBackdrop } from "@/components/marketing/hero-backdrop";
import { HeroVideoPanel } from "@/components/marketing/hero-video-panel";
import { MarketingShell } from "@/components/marketing/marketing-shell";
import { CtaLink } from "@/components/marketing/primitives";
import { GuideImageFrame } from "@/components/marketing/guide-image";
import { CHAIRSIDE_INSTRUCTIONS, HUH_JUNGBO_PROFILE, LEARN_MORE_LINKS } from "@/lib/marketing/copy";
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
    detail: "You print in-house. Design changes before printing included.",
    href: "/pricing#pricing-design",
  },
] as const;

const STUDY_FINDINGS = [
  {
    value: "1 step",
    label: "Border molding and the final impression in the same tray, with no custom tray made in between.",
  },
  {
    value: "Same fit",
    label: "No significant difference in internal fit versus two custom-tray techniques (p\u00a0>\u00a00.05).",
  },
  {
    value: "Wider borders",
    label: "Broader border extension than both custom-tray methods, most clearly in the mandible.",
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
    text: "If the try-in needs a change, we redesign and reprint for $25 plus $12 one-way shipping, and the patient returns for delivery.",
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
          <div className="relative z-30 px-6 py-10 lg:absolute lg:inset-0 lg:flex lg:items-start lg:px-6 lg:pt-16 lg:pb-0">
            <div className="max-w-6xl mx-auto w-full">
              <div className="max-w-2xl">
                <h1 className="text-[clamp(2.4rem,6vw,4rem)] font-semibold tracking-[-0.04em] leading-[1.05] text-[var(--pd-navy)]">
                  One tray
                  <span className="block text-[var(--pd-teal-dark)]">Impression and bite</span>
                </h1>
                <p className="mt-6 max-w-xl text-[18px] sm:text-[20px] leading-relaxed text-[var(--pd-slate)]">
                  No custom tray, no wax rim. The printed try-in is the next visit, and if nothing needs to change, the case ends there.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-[var(--pd-border)] px-6 py-6">
        <div className="max-w-6xl mx-auto flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <dl className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4 sm:gap-x-10">
            {HERO_FACTS.map((fact) => (
              <div key={fact.label} className="flex flex-col-reverse">
                <dt className="text-[12px] leading-snug text-[var(--pd-muted)]">{fact.label}</dt>
                <dd className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--pd-navy)]">{fact.value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center gap-3 lg:flex-nowrap lg:shrink-0">
            <CtaLink href="/first-case">Start your first case at 50% off</CtaLink>
            <CtaLink href="/pricing" variant="secondary">See pricing</CtaLink>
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
            {`A right try-in ends the case. You approve the design before it prints, and design changes before printing are included. If the try-in needs a change, we redesign and reprint for $${DESIGN_REVISION_PRICE} plus $${SHIPPING_FLAT_RATE} one-way shipping, and that delivery becomes a third visit.`}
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

      <section className="px-6 py-16 sm:py-20 bg-white border-y border-[var(--pd-border)]">
        <div className="max-w-6xl mx-auto grid items-center gap-10 lg:grid-cols-[5fr_7fr] lg:gap-14">
          <figure>
            <GuideImageFrame
              src={HUH_JUNGBO_PROFILE.src}
              alt={HUH_JUNGBO_PROFILE.alt}
              variant="banner"
              className="w-full"
            />
            <figcaption className="mt-4">
              <span className="block text-[17px] font-semibold text-[var(--pd-navy)]">Huh Jung-bo, DDS, PhD</span>
              <span className="block text-[14px] text-[var(--pd-slate)]">
                Professor of Prosthodontics, Pusan National University · Inventor of the JB Tray
              </span>
            </figcaption>
          </figure>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--pd-teal-dark)]">
              Clinical research · J. Clin. Med. 2025
            </p>
            <h2 className="mt-2 text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-0.03em] leading-[1.15] text-[var(--pd-navy)]">
              Tested against custom trays.
              <span className="block">The fit held up.</span>
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-[var(--pd-slate)]">
              In a pilot study at Pusan National University, one prosthodontist took final impressions on five edentulous patients three ways: with the JB Tray and with two custom-tray techniques.
            </p>

            <dl className="mt-8 grid gap-px border border-[var(--pd-border)] bg-[var(--pd-border)] sm:grid-cols-3">
              {STUDY_FINDINGS.map((finding) => (
                <div key={finding.value} className="flex flex-col-reverse bg-[var(--pd-bg)] px-5 py-5">
                  <dt className="mt-2 text-[14px] leading-relaxed text-[var(--pd-slate)]">{finding.label}</dt>
                  <dd className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--pd-teal-dark)]">{finding.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
              <a
                href={PILOT_STUDY.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap border border-[var(--pd-navy)] px-6 text-[14px] font-medium text-[var(--pd-navy)] transition-colors hover:bg-[var(--pd-navy)] hover:text-white"
              >
                Read the paper →
              </a>
              <p className="text-[12px] leading-snug text-[var(--pd-muted)]">
                Pilot study, 5 patients. {PILOT_STUDY.citation}
              </p>
            </div>
          </div>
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
