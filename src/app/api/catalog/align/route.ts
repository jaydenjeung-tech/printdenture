import { NextResponse } from "next/server";
import { requireAdminServiceClient } from "@/lib/admin-api-auth";
import { alignStorefrontCatalog } from "@/lib/products/sync-denture-catalog";

/** One-time switch to the admin catalog as the storefront's source of truth. Admins only. */
export async function POST() {
  const auth = await requireAdminServiceClient();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const result = await alignStorefrontCatalog(auth.service);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Catalog alignment failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
