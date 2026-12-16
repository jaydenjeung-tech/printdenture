import {
  FLIPPER_PRICE,
  FULL_DENTURE_PRICE_PER_ARCH,
  NIGHT_GUARD_PRICE_PER_ARCH,
  PARTIAL_PRICE_PER_ARCH,
} from "@/lib/products/arch-pricing";

/**
 * Public origin used for canonical URLs, the sitemap, and Open Graph links.
 * Set NEXT_PUBLIC_SITE_URL if the live site moves to another host (for example www.).
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://printdenture.com").replace(/\/$/, "");

export const SITE_NAME = "PrintDenture";
export const SITE_EMAIL = "info@printdenture.com";

export const SITE_DEFAULT_TITLE = `Printed full dentures in 2 visits with the JB Tray — ${SITE_NAME}`;
export const SITE_DEFAULT_DESCRIPTION =
  `Impression and bite in one tray, no wax rim. Printed full dentures from $${FULL_DENTURE_PRICE_PER_ARCH}/arch with the try-in included, in 2 visits. First case 50% off. Night guards, flippers, and flexible partials too.`;

/** Pages crawlers should see. Account, lab, and checkout areas are left out on purpose. */
export const PUBLIC_ROUTES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/pricing", priority: 0.9, changeFrequency: "monthly" },
  { path: "/first-case", priority: 0.9, changeFrequency: "monthly" },
  { path: "/how-it-works", priority: 0.8, changeFrequency: "monthly" },
  { path: "/the-system", priority: 0.8, changeFrequency: "monthly" },
  { path: "/two-visit-dentures", priority: 0.8, changeFrequency: "monthly" },
  { path: "/3d-printed-dentures", priority: 0.8, changeFrequency: "monthly" },
  { path: "/digital-dentures-without-scanner", priority: 0.8, changeFrequency: "monthly" },
  { path: "/guides/jb-tray", priority: 0.7, changeFrequency: "monthly" },
  { path: "/guides/jb-tray/training", priority: 0.7, changeFrequency: "monthly" },
  { path: "/shop", priority: 0.6, changeFrequency: "monthly" },
  { path: "/providers", priority: 0.6, changeFrequency: "monthly" },
  { path: "/policies/terms", priority: 0.2, changeFrequency: "yearly" },
  { path: "/policies/privacy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/policies/refund", priority: 0.2, changeFrequency: "yearly" },
];

export const PRIVATE_PATH_PREFIXES = [
  "/admin",
  "/api",
  "/auth",
  "/dashboard",
  "/lab",
  "/login",
  "/order",
  "/partner",
  "/portal",
  "/reset-password",
  "/shipping-label",
  "/signup",
];

const LAB_PRODUCTS = [
  {
    name: "Printed full denture (JB Tray workflow)",
    description: "Final impression and jaw relation in one JB Tray sitting, a printed try-in on visit 2, design changes before printing included.",
    price: FULL_DENTURE_PRICE_PER_ARCH,
    unit: "arch",
  },
  {
    name: "Printed flexible partial denture",
    description: "Printed flexible partial with digital clasp design.",
    price: PARTIAL_PRICE_PER_ARCH,
    unit: "arch",
  },
  {
    name: "Printed temporary flipper",
    description: "Printed temporary flipper. Up to 3 teeth included, $10 per extra tooth.",
    price: FLIPPER_PRICE,
    unit: "case",
  },
  {
    name: "Printed night guard",
    description: "Printed night guard in soft, hard, or Thermo-flex.",
    price: NIGHT_GUARD_PRICE_PER_ARCH,
    unit: "arch",
  },
] as const;

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/images/brand/printdenture-mark.png`,
    email: SITE_EMAIL,
    description: SITE_DEFAULT_DESCRIPTION,
    areaServed: { "@type": "Country", name: "United States" },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: SITE_EMAIL,
      areaServed: "US",
      availableLanguage: ["English"],
    },
  };
}

export function labProductsJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": LAB_PRODUCTS.map((p) => ({
      "@type": "Product",
      name: p.name,
      description: p.description,
      brand: { "@id": `${SITE_URL}/#organization` },
      offers: {
        "@type": "Offer",
        price: p.price,
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        url: `${SITE_URL}/pricing`,
        seller: { "@id": `${SITE_URL}/#organization` },
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: p.price,
          priceCurrency: "USD",
          unitText: p.unit,
        },
      },
    })),
  };
}

/** Serialize for a <script type="application/ld+json"> tag without allowing markup injection. */
export function jsonLdString(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * Page metadata with its own canonical, Open Graph, and Twitter fields.
 * A page that sets openGraph replaces the root one entirely, so the shared fields are repeated here.
 */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }) {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website" as const,
      siteName: SITE_NAME,
      locale: "en_US",
      url: path,
      title,
      description,
      // Setting openGraph here drops the root opengraph-image, so point back to it.
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME}: printed full dentures in 2 visits` }],
    },
    twitter: { card: "summary_large_image" as const, title, description, images: ["/twitter-image"] },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}
