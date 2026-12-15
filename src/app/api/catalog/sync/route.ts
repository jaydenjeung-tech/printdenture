import { NextResponse } from "next/server";
import { requireAdminServiceClient } from "@/lib/admin-api-auth";
import { CURRENT_SITE } from "@/lib/products/site-catalog";
import {
  alignPrintedNightGuard,
  ensureSharedGuardProducts,
  alignStorefrontCatalog,
  syncPrintDentureCatalog,
} from "@/lib/products/sync-denture-catalog";

/** Bootstrap catalog — always restores shared guards; full denture seed on PrintDenture only. */
export async function POST() {
  const auth = await requireAdminServiceClient();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const supabase = auth.service;
    await alignPrintedNightGuard(supabase);
    const guardsInserted = await ensureSharedGuardProducts(supabase);

    if (CURRENT_SITE !== "printdenture") {
      return NextResponse.json({
        inserted: guardsInserted,
        updated: 0,
        retired: 0,
        guardsInserted,
        dentureSyncSkipped: true,
      });
    }

    // Rename legacy rows first so the seed insert does not add a second full denture.
    await alignStorefrontCatalog(supabase);
    const result = await syncPrintDentureCatalog(supabase);
    return NextResponse.json({
      ...result,
      guardsInserted,
      inserted: result.inserted + guardsInserted,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Catalog sync failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
