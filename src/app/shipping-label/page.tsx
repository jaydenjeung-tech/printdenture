import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { MarketingShell, PageHero } from "@/components/marketing/marketing-shell";
import ShippingLabelForm from "@/components/shipping-label-form";
import { SHIPPING_LABEL } from "@/lib/shipping";
import { inboundCaseLabel, isInboundLabelCase, type InboundLabelOrder } from "@/lib/inbound-label";
import { scopeOrdersForSite } from "@/lib/orders/site-scope";

export const metadata = {
  title: "Print a UPS label — PrintDenture",
  description: `Generate a ${SHIPPING_LABEL} label to send a case to the lab.`,
};

export default async function ShippingLabelPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const requested = (await searchParams).order;
  const requestedOrderId = typeof requested === "string" ? requested : null;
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

  const { data: orderRows } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  const scoped = await scopeOrdersForSite(
    supabase,
    (orderRows ?? []) as (InboundLabelOrder & { product_id?: string | null; site?: string | null })[]
  );
  const cases = scoped.filter(isInboundLabelCase).map((order) => ({
    id: order.id,
    caseLabel: inboundCaseLabel(order),
    productName: order.product_name ?? "",
  }));

  return (
    <MarketingShell>
      <PageHero
        eyebrow="Send a case"
        title="Print a UPS label"
        lead={`Generate a ${SHIPPING_LABEL} label, print it, and attach it to the case box. The lab account is billed.`}
        showLabPartner={false}
      />
      <ShippingLabelForm cases={cases} initialOrderId={requestedOrderId} />
    </MarketingShell>
  );
}
