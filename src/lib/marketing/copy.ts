import { IMPRESSION_TRAINING_PATH } from "@/lib/guides/impression-training";
import { CAPTURE_DEVICES } from "./devices";
import { DESIGN_REVISION_PRICE } from "@/lib/products/denture-design";
import { SHIPPING_FLAT_RATE } from "@/lib/shipping";

export const SITE_TAGLINE =
  "A clinically-developed capture workflow that cuts denture chair time in half — from capture to finished prosthesis, in one place.";

/** U.S. fulfillment lab — shown on marketing, order, and provider portal. */
export const LAB_PARTNER = {
  name: "IDOC Dental Lab",
  shortName: "IDOC",
  website: "https://idocdentallab.com",
  heroLine: "Cases designed & manufactured by IDOC Dental Lab",
  headerLine: "Lab partner · IDOC Dental Lab",
  workflowLine: "IDOC Dental Lab designs, prints your try-in, and ships the finished case.",
  orderNotice:
    "Submitting to IDOC Dental Lab — design, printed try-in, QC, and delivery. You capture in-office; your lab partner handles the rest.",
  dashboardLine: "Fulfilled by IDOC Dental Lab",
} as const;

export const TRUST_BADGES = [
  { icon: "lab", label: "Fulfillment by IDOC Dental Lab" },
  { icon: "shield", label: "FDA-registered devices" },
  { icon: "academic", label: "Developed by university prosthodontics faculty" },
  { icon: "certificate", label: "CE-accredited provider training" },
] as const;

export const HUH_JUNGBO_PROFILE = {
  src: "/images/clinical/huh-jungbo-profile.png",
  alt: "Prof. Huh Jung-bo, DDS, PhD — Professor of Prosthodontics, Pusan National University",
} as const;

export const NAV_LINKS = [
  { label: "How it works", href: "/how-it-works" },
  { label: "Training", href: IMPRESSION_TRAINING_PATH },
  { label: "Pricing", href: "/pricing" },
  { label: "Get started", href: "/first-case" },
] as const;

/** Extra pages on the homepage. Training sits with the workflow, not only in the header. */
export const LEARN_MORE_LINKS = [
  { label: "Training", href: IMPRESSION_TRAINING_PATH, detail: "Impression 101 and the clinical cases." },
  { label: "How it works", href: "/how-it-works", detail: "The three steps, written out." },
  { label: "The tools", href: "/the-system", detail: "JB Tray, POP Bow, and who designed them." },
  { label: "Pricing", href: "/pricing", detail: "What a case costs." },
] as const;

export const HERO_STATS = [
  { value: "2 visits", label: "vs. 5 in the traditional workflow" },
  { value: "~50%", label: "less chair time per case" },
  { value: "1 appointment", label: "to capture impression, bite & occlusal plane" },
  { value: "Printed try-in", label: "included before final delivery" },
] as const;

/** Landing hero — first-case launch offer */
export const HERO_PROMO = {
  eyebrow: "First case · 50% off",
  headline: "Full dentures in two visits.",
  headlineAccent: "Not five.",
  support: "Capture once chairside. We design, print, and finish.",
  lead:
    "A single-appointment capture system — impression, bite, and occlusal plane in one sitting — developed by a university prosthodontics faculty. You capture; we design, fabricate, and finish. New providers get 50% off their first lab case, and the JB Tray and POP Bow for that case are included.",
  cta: "Claim your first-case offer",
  ctaHref: "/first-case",
  primaryCta: "Request a clinical demo",
  secondaryCta: "See the workflow",
} as const;

/** Chairside steps for the first visit. Shared by the homepage manual, the offer, and the first-case page. */
export const CHAIRSIDE_INSTRUCTIONS = {
  href: IMPRESSION_TRAINING_PATH,
  label: "JB Tray Impression 101",
  homeLabel: "Follow JB Tray Impression 101",
} as const;

/** Dedicated first-case 50% off landing */
export const FIRST_CASE_OFFER = {
  eyebrow: "Launch offer",
  title: "50% off your first lab case. The JB Tray and POP Bow are included.",
  lead:
    "New practices get half off their first complete denture case from IDOC Dental Lab, plus a JB Tray and POP Bow to capture it — so the practice can start without buying equipment.",
  highlights: [
    {
      title: "Half off lab fabrication",
      detail: "50% discount on your first PrintDenture lab case — design, printed try-in, QC, and finishing included.",
    },
    {
      title: "First JB Tray and POP Bow included",
      detail: "One JB Tray and one POP Bow come with the first case, so the practice can capture records without a separate equipment purchase.",
    },
    {
      title: "You capture. We fabricate.",
      detail: "Use the included JB Tray and POP Bow chairside, upload your records, and IDOC handles the rest.",
    },
  ],
  steps: [
    { text: "Register your practice. Then open New case, choose Full denture, and press “Send my free tray and POP Bow.” We ship the kit at no charge." },
    {
      text: "When the kit arrives, capture the impression and bite in one visit, then upload the scan or mail the impression with a free UPS label.",
      linkLabel: CHAIRSIDE_INSTRUCTIONS.label,
      linkHref: CHAIRSIDE_INSTRUCTIONS.href,
    },
    {
      text: "Checkout takes 50% off that first full denture automatically. Nothing to mention or enter.",
    },
  ],
  note: "One lab case, one JB Tray, and one POP Bow per new practice. Additional trays and POP Bow are priced separately. Standard remake policy applies.",
  primaryCta: "Register & claim offer",
  primaryHref: "/signup",
  secondaryCta: "See lab pricing",
  secondaryHref: "/pricing",
  demoCta: "Prefer a guided demo instead?",
  demoHref: "/providers#demo",
} as const;

/** Homepage hero — clinic consult with the chairside-to-delivery workflow. */
export const HERO_IMAGE = {
  src: "/images/hero/chairside-workflow.jpg",
  alt: "Dentist consulting with a patient, with records, printing, and the finished denture in one workflow",
} as const;

/** Looping homepage hero. Still frame is HERO_IMAGE. */
export const HERO_VIDEO = {
  src: "/videos/hero-steps.mp4",
} as const;

export const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Final impression and jaw relation",
    subtitle: "Visit 1",
    description:
      "Record both in one sitting with the JB Tray, then scan and upload. This visit holds only when those records are captured together.",
  },
  {
    step: "02",
    title: "Printed try-in",
    subtitle: "Visit 2",
    description:
      "The lab designs the case and you approve it before printing; design changes before printing are included. The patient checks fit, occlusion, and esthetics on the printed try-in. If nothing needs to change, the case ends on this visit.",
  },
  {
    step: "03",
    title: "Definitive delivery",
    subtitle: "Only if the try-in needs a change",
    description:
      `The patient returns for the revised denture. If the try-in needs a change, we redesign and reprint for $${DESIGN_REVISION_PRICE} plus $${SHIPPING_FLAT_RATE} one-way shipping.`,
  },
] as const;

export const SYSTEM_DEVICES = CAPTURE_DEVICES.map((d) => ({
  name: d.name,
  description: d.description,
  image: d.image,
}));

export const COMPARISON_ROWS = [
  { label: "Visits", traditional: "5+", inHouse: "2–3", printDenture: "2" },
  { label: "Equipment cost", traditional: "—", inHouse: "High", printDenture: "None" },
  {
    label: "Post-processing labor",
    traditional: "High",
    inHouse: "High (you)",
    printDenture: "None (we do it)",
  },
  { label: "Try-in verification", traditional: "Yes", inHouse: "Variable", printDenture: "Yes (printed)" },
  {
    label: "Consistency / QC",
    traditional: "Variable",
    inHouse: "Variable",
    printDenture: "Lab-controlled",
  },
] as const;

/**
 * Visit pathways — conventional digital compared with the JB Tray workflow.
 */
export type VisitProtocolImage = {
  src: string;
  alt: string;
};

export type VisitProtocolStep = {
  title: string;
  detail: string;
  combined: boolean;
  image?: string;
  imageAlt?: string;
  images?: VisitProtocolImage[];
};

export type VisitProtocol = {
  id: string;
  name: string;
  visits: number;
  visitsLabel: string;
  summary: string;
  device: string | null;
  highlighted: boolean;
  steps: VisitProtocolStep[];
};

export const VISIT_PROTOCOLS: VisitProtocol[] = [
  {
    id: "conventional",
    name: "Conventional digital",
    visits: 4,
    visitsLabel: "4 visits",
    summary: "Separate scans, wax-rim records, temporary, and final delivery.",
    device: null,
    highlighted: false,
    steps: [
      {
        title: "Initial scans",
        detail: "Edentulous arch scans",
        combined: false,
        image: "/images/visit-protocols/step-intraoral-scan.jpg",
        imageAlt: "Chairside intraoral scan and digital arch model",
      },
      {
        title: "Definitive impression",
        detail: "With wax rims",
        combined: false,
        image: "/images/visit-protocols/step-wax-rim-impression.jpg",
        imageAlt: "Definitive impression with wax rim on articulator",
      },
      {
        title: "Temporary denture",
        detail: "Try-in / provisional delivery",
        combined: false,
        image: "/images/visit-protocols/step-wax-setup.jpg",
        imageAlt: "Temporary denture setup on articulator",
      },
      {
        title: "Final denture",
        detail: "Definitive delivery",
        combined: false,
        image: "/images/visit-protocols/step-final-denture.jpg",
        imageAlt: "Finished definitive denture",
      },
    ],
  },
  {
    id: "jb-tray",
    name: "JB Tray",
    visits: 2,
    visitsLabel: "2 visits, or 3 if revised",
    summary: `Try-in on visit 2. Design changes before printing are included. If the try-in needs a change, we redesign and reprint for $${DESIGN_REVISION_PRICE} plus $${SHIPPING_FLAT_RATE} one-way shipping, and that delivery becomes a third visit.`,
    device: "JB Tray",
    highlighted: true,
    steps: [
      {
        title: "Definitive impression & jaw relation",
        detail: "Visit 1 with JB Tray",
        combined: true,
        images: [
          {
            src: "/images/visit-protocols/jb-tray-impression.png",
            alt: "Final impression recorded with the JB Tray",
          },
          {
            src: "/images/visit-protocols/jb-tray-jaw-front.png",
            alt: "POP Bow seated for jaw relation, frontal view",
          },
          {
            src: "/images/visit-protocols/jb-tray-jaw-side.png",
            alt: "Occlusal plane reference with the POP Bow, lateral view",
          },
        ],
      },
      {
        title: "Printed try-in",
        detail: `Visit 2. The case ends here if nothing needs to change. Design changes before printing are included. If the try-in needs a change, we redesign and reprint for $${DESIGN_REVISION_PRICE} plus $${SHIPPING_FLAT_RATE} one-way shipping, and that delivery becomes a third visit.`,
        combined: false,
        image: "/images/visit-protocols/step-final-denture.jpg",
        imageAlt: "Finished definitive denture",
      },
    ],
  },
];

export const VISIT_PROTOCOL_NOTE =
  "Protocols developed by PNU ADD (Pusan National University Advanced Digital Dentistry). With PrintDenture, Dental Lab fabricates from your verified digital record set — including a printed try-in before final delivery.";

export const PROVIDER_BENEFITS = [
  "Faculty-led clinical training & certification",
  "CE credits",
  "Early access to the workflow and new devices",
  "Co-authorship / research participation opportunities",
  "Regional provider positioning",
] as const;

/** Shown on /providers#demo — sets expectations before and after submit. */
export const CLINICAL_DEMO_INTRO =
  "A clinical demo is a guided first case — not instant portal access. After you submit, our team contacts you to help select an appropriate case, review records, and walk you through the workflow before you scan and order.";

export const CLINICAL_DEMO_NEXT_STEPS = [
  "Submit your contact details below.",
  "Our clinical team reaches out within 2 business days by phone or email.",
  "We confirm your first demo case type, records checklist, and any starter equipment needs.",
  "You receive step-by-step case guidance, then submit your first guided order in the portal.",
] as const;

export const CLINICAL_DEMO_SUCCESS_LEAD =
  "Thank you — your request is in our queue. A member of our clinical team will contact you within 2 business days to schedule your guided demo case.";
