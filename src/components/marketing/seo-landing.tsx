import Image from "next/image";
import Link from "next/link";
import { MarketingShell, PageHero } from "@/components/marketing/marketing-shell";
import { CtaLink, SectionEyebrow } from "@/components/marketing/primitives";
import {
  LANDING_PAGES,
  LANDING_RESOURCE_LINKS,
  PILOT_STUDY_URL,
  type LandingPage,
} from "@/lib/seo/landing-pages";
import { breadcrumbJsonLd, faqJsonLd, jsonLdString, labProductsJsonLd } from "@/lib/seo/site";

export function SeoLandingPage({ page }: { page: LandingPage }) {
  const related = LANDING_PAGES.filter((p) => p.path !== page.path);
  const jsonLd = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: page.navLabel, path: page.path },
    ]),
    faqJsonLd(page.faqs),
  ];

  return (
    <MarketingShell>
      {jsonLd.map((data, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />
      ))}
      {page.path === "/3d-printed-dentures" && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(labProductsJsonLd()) }} />
      )}

      <PageHero eyebrow={page.eyebrow} title={page.h1} lead={page.lead} />

      <section className="py-16 lg:py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <nav aria-label="Breadcrumb" className="mb-10 text-[13px] text-[var(--pd-muted)]">
            <Link href="/" className="hover:text-[var(--pd-teal-dark)]">
              Home
            </Link>
            <span className="mx-2" aria-hidden>
              /
            </span>
            <span className="text-[var(--pd-slate)]">{page.navLabel}</span>
          </nav>

          <div className="flex flex-wrap gap-3 mb-14">
            <CtaLink href="/first-case">Get 50% off your first case</CtaLink>
            <CtaLink href="/how-it-works" variant="secondary">
              See the workflow
            </CtaLink>
          </div>

          {page.sections.map((section, i) => (
            <div key={section.heading} className="mb-12">
              <h2 className="text-[clamp(1.4rem,2.6vw,1.75rem)] font-semibold tracking-[-0.02em] text-[var(--pd-navy)] mb-4">
                {section.heading}
              </h2>
              {section.paragraphs.map((text) => (
                <p key={text} className="text-[16px] leading-relaxed text-[var(--pd-slate)] mb-4">
                  {text}
                </p>
              ))}
              {section.bullets && (
                <ul className="space-y-3">
                  {section.bullets.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-[15px] leading-relaxed text-[var(--pd-slate)]">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-[var(--pd-teal)]" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              )}
              {section.paragraphs.some((t) => t.includes("Journal of Clinical Medicine")) && (
                <p className="text-[14px] mt-2">
                  <a
                    href={PILOT_STUDY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[var(--pd-teal-dark)] hover:underline"
                  >
                    Read the pilot study →
                  </a>
                </p>
              )}
              {i === 0 && page.image && (
                <div className="mt-8 border border-[var(--pd-border)] bg-white">
                  <Image
                    src={page.image.src}
                    alt={page.image.alt}
                    width={page.image.width}
                    height={page.image.height}
                    className="w-full h-auto"
                    sizes="(max-width: 768px) 100vw, 768px"
                  />
                </div>
              )}
            </div>
          ))}

          <div className="mb-14">
            <SectionEyebrow>FAQ</SectionEyebrow>
            <h2 className="text-[clamp(1.4rem,2.6vw,1.75rem)] font-semibold tracking-[-0.02em] text-[var(--pd-navy)] mb-6">
              Questions dentists ask
            </h2>
            <div className="border border-[var(--pd-border)] bg-white">
              {page.faqs.map((faq, i) => (
                <div key={faq.question} className={`p-6 ${i > 0 ? "border-t border-[var(--pd-border)]" : ""}`}>
                  <h3 className="text-[16px] font-semibold text-[var(--pd-navy)] mb-2">{faq.question}</h3>
                  <p className="text-[15px] leading-relaxed text-[var(--pd-slate)]">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-[var(--pd-teal)]/30 bg-[var(--pd-teal)]/5 p-6 lg:p-8 mb-14">
            <h2 className="text-[20px] font-semibold text-[var(--pd-navy)] mb-2">Start with one case at half price</h2>
            <p className="text-[15px] leading-relaxed text-[var(--pd-slate)] mb-5">
              New practices get 50% off their first full denture case, and the JB Tray and POP Bow for that case are
              free.
            </p>
            <div className="flex flex-wrap gap-3">
              <CtaLink href="/signup">Register your practice</CtaLink>
              <CtaLink href="/pricing" variant="secondary">
                See lab pricing
              </CtaLink>
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pd-muted)] mb-3">
                Learn more
              </p>
              <ul className="space-y-2.5">
                {LANDING_RESOURCE_LINKS.map((link) => (
                  <li key={link.href} className="text-[14px]">
                    <Link href={link.href} className="font-medium text-[var(--pd-teal-dark)] hover:underline">
                      {link.label}
                    </Link>
                    <span className="text-[var(--pd-muted)]"> · {link.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pd-muted)] mb-3">
                Related
              </p>
              <ul className="space-y-2.5">
                {related.map((p) => (
                  <li key={p.path} className="text-[14px]">
                    <Link href={p.path} className="font-medium text-[var(--pd-teal-dark)] hover:underline">
                      {p.h1}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
