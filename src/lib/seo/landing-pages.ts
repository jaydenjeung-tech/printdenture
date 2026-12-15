import { FULL_DENTURE_PRICE_PER_ARCH } from "@/lib/products/arch-pricing";
import { DESIGN_REVISION_PRICE } from "@/lib/products/denture-design";
import { SHIPPING_FLAT_RATE } from "@/lib/shipping";
import { IMPRESSION_TRAINING_PATH } from "@/lib/guides/impression-training";

/**
 * Search landing pages for dentists who treat denture patients.
 * Each page answers one search intent and links to the rest of the site.
 * Keep every claim here in line with pricing, the order flow, and the policies.
 */

export type LandingSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type LandingFaq = { question: string; answer: string };

export type LandingImage = { src: string; alt: string; width: number; height: number };

export type LandingPage = {
  path: string;
  /** Short name for the footer and breadcrumbs. */
  navLabel: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  lead: string;
  image?: LandingImage;
  sections: LandingSection[];
  faqs: LandingFaq[];
};

const PRICE = `$${FULL_DENTURE_PRICE_PER_ARCH}`;
const REVISION = `$${DESIGN_REVISION_PRICE} plus $${SHIPPING_FLAT_RATE} one-way shipping`;

export const PILOT_STUDY_URL = "https://www.mdpi.com/2077-0383/14/24/8804";

const SHARED_FAQS: Record<string, LandingFaq> = {
  price: {
    question: "How much does a printed full denture cost?",
    answer: `${PRICE} per arch, with design, the printed try-in, QC, and finishing included. A full upper and lower set is two arches. Your first full denture case is 50% off, and the JB Tray and POP Bow for that case are free.`,
  },
  revision: {
    question: "What if the try-in needs a change?",
    answer: `Design changes before printing are free: you approve the design first. If the printed try-in needs a change, we redesign and reprint for ${REVISION}, and that delivery becomes a third visit.`,
  },
  scanner: {
    question: "Do I need an intraoral scanner?",
    answer: "No. You can scan the JB Tray impression and upload it, or mail the physical impression to the lab with a prepaid UPS label we provide.",
  },
};

export const LANDING_PAGES: LandingPage[] = [
  {
    path: "/two-visit-dentures",
    navLabel: "2-visit dentures",
    title: `2-Appointment Dentures for Dentists, from ${PRICE}/arch — PrintDenture`,
    description: `Deliver complete dentures in 2 appointments: final impression and bite in one JB Tray visit, printed try-in on visit 2. No wax rims. From ${PRICE}/arch, first case 50% off.`,
    eyebrow: "2-appointment dentures",
    h1: "Complete dentures in two appointments",
    lead: "Take the final impression and the bite in one JB Tray sitting. The lab designs and prints the denture, and the patient tries it in on visit 2. When nothing needs to change, that is the last visit.",
    image: {
      src: "/images/visit-protocols/denture-visit-comparison.jpg",
      alt: "Traditional five-visit denture procedure compared with a two-visit workflow: one-step final impression and jaw relation, then try-in and delivery",
      width: 1024,
      height: 576,
    },
    sections: [
      {
        heading: "Why most denture cases take five visits",
        paragraphs: [
          "A conventional complete denture usually means a preliminary impression, a border-molded final impression, a wax-rim bite registration, a wax try-in, and delivery. Every step is a separate appointment, and every appointment is chair time that edentulous patients, many of them older, have to travel for.",
          "The two-appointment workflow removes the steps that only exist to move records between visits. The final impression and the jaw relation are recorded together, so the lab has everything it needs after the first appointment.",
        ],
      },
      {
        heading: "How the two appointments work",
        paragraphs: [],
        bullets: [
          "Visit 1: final impression and jaw relation in one JB Tray sitting. The POP Bow records the occlusal plane. Scan and upload, or mail the impression.",
          "Between visits: the lab designs the denture and sends it for your approval before printing. Design changes at this stage are free.",
          "Visit 2: the patient tries in the printed denture. You check fit, occlusion, and esthetics. If it is right, the case is done.",
          `Only if the try-in needs a change: we redesign and reprint for ${REVISION}, and the patient returns for a third visit.`,
        ],
      },
      {
        heading: "What makes one-visit records possible",
        paragraphs: [
          "The JB Tray captures the final impression and the bite in the same tray, with no wax rim. It was developed by Prof. Huh Jung-bo, Professor of Prosthodontics at Pusan National University, and PrintDenture is its exclusive U.S. distributor. A pilot clinical study of the workflow was published in the Journal of Clinical Medicine.",
        ],
      },
      {
        heading: "What it means for your practice",
        paragraphs: [],
        bullets: [
          "Roughly half the chair time of a five-visit denture case.",
          "No wax rims, no separate bite appointment, no in-office printer.",
          "A printed try-in is always included before delivery. We do not recommend skipping the try-in.",
          `Flat pricing: ${PRICE} per arch, with design, printing, QC, and finishing included.`,
        ],
      },
    ],
    faqs: [
      {
        question: "Are two-appointment dentures as accurate as conventional dentures?",
        answer: "The case is still checked on the patient before it is final: the printed try-in on visit 2 is where you verify fit, occlusion, and esthetics. If anything needs to change, the denture is redesigned and reprinted before delivery.",
      },
      {
        question: "Which patients is the two-visit workflow for?",
        answer: "Complete denture patients, upper, lower, or both arches. The training walks through the clinical cases, including how to take the JB Tray impression and bite in one sitting.",
      },
      SHARED_FAQS.scanner,
      SHARED_FAQS.revision,
      SHARED_FAQS.price,
    ],
  },
  {
    path: "/3d-printed-dentures",
    navLabel: "3D printed dentures",
    title: `3D Printed Dentures: Digital Denture Lab for Dentists — PrintDenture`,
    description: `Send JB Tray records and get digitally designed, 3D printed complete dentures, flexible partials, flippers, and night guards. Full dentures ${PRICE}/arch with a printed try-in. U.S. lab.`,
    eyebrow: "Digital denture lab",
    h1: "3D printed dentures, designed and finished by a U.S. lab",
    lead: "You take the records. IDOC Dental Lab designs the denture digitally, sends the design for your approval, prints it, and finishes it. No printer, resin, or post-processing in your office.",
    image: {
      src: "/images/jb-tray/denture-fabrication.jpg",
      alt: "Complete denture set up on an articulator and the finished upper and lower dentures",
      width: 1000,
      height: 562,
    },
    sections: [
      {
        heading: "Digital design you approve before printing",
        paragraphs: [
          "Every case is designed in CAD from your records. Before anything is printed, the design comes to you for approval, and changes at that stage are free. If you do not reply within 24 hours, the design is approved automatically so the case keeps moving. You can also choose to print right away without an approval step.",
        ],
      },
      {
        heading: "What we print",
        paragraphs: [],
        bullets: [
          `Printed complete dentures (JB Tray workflow): ${PRICE} per arch, printed try-in included.`,
          "Printed flexible partial dentures with digital clasp design.",
          "Printed temporary flippers: up to 3 teeth included, $10 per extra tooth.",
          "Printed night guards in soft, hard, or Thermo-flex.",
          "Design-only files if you print in-house.",
        ],
      },
      {
        heading: "Printed in a lab, not in your operatory",
        paragraphs: [
          "Printing dentures in-house means buying a printer, managing resins, washing, curing, and finishing every case yourself. With PrintDenture the lab does that work under its own quality control, and you get the consistency of lab-controlled printing without the equipment cost.",
        ],
      },
      {
        heading: "Records that fit a digital workflow",
        paragraphs: [
          "The JB Tray records the final impression and the jaw relation in one sitting, and the POP Bow records the occlusal plane. Scan the impression with an intraoral or model scanner and upload it, or mail the physical impression with a prepaid UPS label.",
        ],
      },
    ],
    faqs: [
      {
        question: "Who fabricates the dentures?",
        answer: "IDOC Dental Lab, our U.S. lab partner, designs, prints, finishes, and ships every PrintDenture case.",
      },
      {
        question: "Is a try-in included?",
        answer: "Yes. Every complete denture comes with a printed try-in so you can verify fit, occlusion, and esthetics chairside before the case is final.",
      },
      SHARED_FAQS.scanner,
      SHARED_FAQS.price,
      {
        question: "Can I order only the design and print it myself?",
        answer: "Yes. Full denture design is available on its own, priced per arch on the pricing page.",
      },
    ],
  },
  {
    path: "/digital-dentures-without-scanner",
    navLabel: "Digital dentures, no scanner",
    title: "Digital Dentures Without an Intraoral Scanner — PrintDenture",
    description: `No intraoral scanner? Take the JB Tray impression and bite in one visit, mail it with a prepaid UPS label, and get a printed denture with a try-in. ${PRICE}/arch, first case 50% off.`,
    eyebrow: "No scanner needed",
    h1: "Digital dentures without an intraoral scanner",
    lead: "Take the final impression and bite in one JB Tray visit and mail it to the lab with a prepaid UPS label. The lab scans it, designs the denture digitally, and prints your try-in.",
    image: {
      src: "/images/jb-tray/product.jpg",
      alt: "JB Tray upper and lower trays for recording the final impression and bite in one sitting",
      width: 1000,
      height: 1000,
    },
    sections: [
      {
        heading: "Digital dentures should not require a scanner purchase",
        paragraphs: [
          "Many digital denture workflows start with an intraoral scan. Scanning edentulous arches is hard, and many practices that treat denture patients do not own a scanner at all. With PrintDenture, the lab does the digital part. You take one physical impression, and the rest of the case is digital.",
        ],
      },
      {
        heading: "How mail-in records work",
        paragraphs: [],
        bullets: [
          "Take the final impression and jaw relation in one JB Tray sitting.",
          "Create the case online and choose “Mail the impression.”",
          "Print the prepaid UPS label from your dashboard. It shows the case number only, no patient name.",
          "The lab scans the impression, designs the denture, and sends the design for your approval before printing.",
          "The patient tries in the printed denture on the second visit.",
        ],
      },
      {
        heading: "Have a scanner? Upload instead",
        paragraphs: [
          "If your office has an intraoral or model scanner, scan the JB Tray impression and upload the files when you create the case. Both routes lead to the same digital design and printed try-in.",
        ],
      },
    ],
    faqs: [
      {
        question: "Who pays for shipping the impression to the lab?",
        answer: "The lab does. The UPS label for mailing the impression is billed to the lab.",
      },
      {
        question: "Is the patient's name on the shipping label?",
        answer: "No. The label shows the case number only.",
      },
      SHARED_FAQS.revision,
      SHARED_FAQS.price,
    ],
  },
];

export function getLandingPage(path: string): LandingPage {
  const page = LANDING_PAGES.find((p) => p.path === path);
  if (!page) throw new Error(`Unknown landing page: ${path}`);
  return page;
}

/** Links shown at the end of every landing page. */
export const LANDING_RESOURCE_LINKS = [
  { label: "How it works", href: "/how-it-works", detail: "The visits, step by step." },
  { label: "Training", href: IMPRESSION_TRAINING_PATH, detail: "Impression 101 and the clinical cases." },
  { label: "The JB Tray and POP Bow", href: "/the-system", detail: "The tools and who designed them." },
  { label: "Pricing", href: "/pricing", detail: "What every case costs." },
] as const;
