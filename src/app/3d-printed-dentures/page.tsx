import { SeoLandingPage } from "@/components/marketing/seo-landing";
import { getLandingPage } from "@/lib/seo/landing-pages";
import { pageMetadata } from "@/lib/seo/site";

const page = getLandingPage("/3d-printed-dentures");

export const metadata = pageMetadata(page);

export default function LandingPage() {
  return <SeoLandingPage page={page} />;
}
