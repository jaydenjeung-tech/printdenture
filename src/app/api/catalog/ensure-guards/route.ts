import { NextResponse } from "next/server";
import { requireAdminServiceClient } from "@/lib/admin-api-auth";
import { alignPrintedNightGuard, ensureSharedGuardProducts } from "@/lib/products/sync-denture-catalog";

/** Restore Printed Night Guard and Sports Guard rows if an admin deleted them. */
export async function POST() {
  const auth = await requireAdminServiceClient();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const supabase = auth.service;
    await alignPrintedNightGuard(supabase);
    const inserted = await ensureSharedGuardProducts(supabase);
    return NextResponse.json({ inserted });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Guard restore failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
