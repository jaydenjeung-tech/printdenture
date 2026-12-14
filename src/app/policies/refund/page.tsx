import type { Metadata } from "next";
import { PolicyLayout, PolicySection } from "@/components/marketing/policy-layout";
import { SHIPPING_FLAT_RATE, SHIPPING_LABEL } from "@/lib/shipping";
import { DESIGN_REVISION_PRICE } from "@/lib/products/denture-design";

export const metadata: Metadata = {
  title: "Refund and remake policy — PrintDenture",
  description: "When a PrintDenture lab case is remade, and when a capture device can be returned.",
  alternates: { canonical: "/policies/refund" },
};

export default function RefundPolicyPage() {
  return (
    <PolicyLayout
      title="Refund and remake policy"
      description="Lab appliances are made for one prescription. A fabrication problem is remade. A change to the prescription is a new charge."
    >
      <PolicySection title="Free remake">
        <p>
          If the finished appliance does not match the records the practice submitted, or it has a
          fabrication defect, PrintDenture remakes that case without a second case fee. Email the
          case number and photos of the appliance. The original records must still be the ones the
          lab used.
        </p>
      </PolicySection>
      <PolicySection title="Not a remake">
        <p>
          The case price includes the design, one design revision, and the printed try-in. A
          further design change, a new shade, or a new tooth setup is not a free remake. The printed
          case then ships back to the lab and out again. That next revision is ${DESIGN_REVISION_PRICE},
          plus ${SHIPPING_FLAT_RATE} one-way shipping, before the final denture. A different
          prescription is a new case.
        </p>
        <p>
          A design-only order includes the first design and one revision through the try-in. A later
          revision is ${DESIGN_REVISION_PRICE}.
        </p>
      </PolicySection>
      <PolicySection title="Capture devices">
        <p>
          An unopened JB Tray or POP Bow kit can be returned within 30 days of delivery. Opened
          clinical kits are not returnable. Email before shipping anything back.
        </p>
      </PolicySection>
      <PolicySection title="Shipping and refunds">
        <p>
          Checkout adds ${SHIPPING_FLAT_RATE} for {SHIPPING_LABEL}. That shipping charge is not
          refunded after the package has shipped, except when PrintDenture ships a remake at its
          own cost. Approved refunds go back to the original payment method.
        </p>
      </PolicySection>
    </PolicyLayout>
  );
}
