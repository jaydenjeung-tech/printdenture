import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { MarketingShell, PageHero } from "@/components/marketing/marketing-shell";
import ShippingLabelForm from "@/components/shipping-label-form";
import { SHIPPING_LABEL } from "@/lib/shipping";

export const metadata = {
  title: "Print a UPS label — PrintDenture",
  description: `Generate a ${SHIPPING_LABEL} label to send a case to the lab.`,
};

export default async function ShippingLabelPage() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
      },
    }
  );
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth?next=%2Fshipping-label");

  return (
    <MarketingShell>
      <PageHero
        eyebrow="Send a case"
        title="Print a UPS label"
        lead={`Generate a ${SHIPPING_LABEL} label, print it, and attach it to the case box. The lab account is billed.`}
        showLabPartner={false}
      />
      <ShippingLabelForm />
    </MarketingShell>
  );
}
