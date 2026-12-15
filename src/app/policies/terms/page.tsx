import type { Metadata } from "next";
import { PolicyLayout, PolicySection, POLICY_EMAIL } from "@/components/marketing/policy-layout";
import { LAB_PARTNER } from "@/lib/marketing/copy";
import { DESIGN_REVISION_PRICE } from "@/lib/products/denture-design";
import { SHIPPING_FLAT_RATE } from "@/lib/shipping";

export const metadata: Metadata = {
  title: "Terms of service — PrintDenture",
  description: "Terms for dental practices that order lab cases and capture devices from PrintDenture.",
  alternates: { canonical: "/policies/terms" },
};

export default function TermsPage() {
  return (
    <PolicyLayout
      title="Terms of service"
      description="PrintDenture is the ordering portal for licensed dental practices. The lab partner fabricates the case from the records you submit."
    >
      <PolicySection title="Who can order">
        <p>
          Accounts are for dental practices and their licensed providers. The license number,
          practice name, and shipping address on the account must be accurate.
        </p>
      </PolicySection>
      <PolicySection title="Your clinical responsibility">
        <p>
          You decide the treatment, obtain patient consent, and submit records that match the
          prescription. PrintDenture and {LAB_PARTNER.name} make the appliance from those records.
          They do not examine the patient.
        </p>
      </PolicySection>
      <PolicySection title="What you are buying">
        <p>
          A lab case includes the service shown at checkout. A printed full denture includes the
          design, design changes before printing, and the printed try-in. If the try-in needs a
          change, we redesign and reprint for ${DESIGN_REVISION_PRICE} plus ${SHIPPING_FLAT_RATE}{" "}
          one-way shipping, and that delivery becomes a third visit. A design-only order includes the
          design and changes before printing. Fabrication is not included. Capture devices are sold
          separately from lab cases, except the JB Tray and POP Bow included with a new practice’s
          first case.
        </p>
        <p>
          {LAB_PARTNER.name} designs and manufactures the appliance. PrintDenture runs the portal,
          payment, and case status.
        </p>
      </PolicySection>
      <PolicySection title="Payment">
        <p>
          The price is the amount shown at checkout. Lab work starts after payment, unless the case
          is a remake under the refund policy. The first-case offer applies to one complete denture
          case for a new practice and includes one JB Tray and one POP Bow for that case. Other
          capture devices are not included.
        </p>
      </PolicySection>
      <PolicySection title="Contact">
        <p>
          PrintDenture, California, USA. {POLICY_EMAIL}.
        </p>
      </PolicySection>
    </PolicyLayout>
  );
}
