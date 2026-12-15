import { NextResponse } from "next/server";
import { requireAdminServiceClient } from "@/lib/admin-api-auth";
import { getUPSToken } from "@/lib/ups/token";

export const dynamic = "force-dynamic";

/**
 * Admin-only check that UPS label printing is set up. Only requests an OAuth
 * token — it never creates a shipment, so nothing is billed.
 */
export async function GET() {
  const auth = await requireAdminServiceClient();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const configured = {
    UPS_CLIENT_ID: !!process.env.UPS_CLIENT_ID,
    UPS_CLIENT_SECRET: !!process.env.UPS_CLIENT_SECRET,
    UPS_ACCOUNT_NUMBER: !!process.env.UPS_ACCOUNT_NUMBER,
  };
  // Lengths and stray whitespace help spot a bad paste without exposing values.
  const shape = Object.fromEntries(
    (["UPS_CLIENT_ID", "UPS_CLIENT_SECRET", "UPS_ACCOUNT_NUMBER"] as const).map((name) => {
      const raw = process.env[name] ?? "";
      return [name, { length: raw.trim().length, hadWhitespace: raw !== raw.trim() || /\s/.test(raw.trim()) }];
    })
  );

  let token: { ok: boolean; error?: string };
  try {
    await getUPSToken(true);
    token = { ok: true };
  } catch (err) {
    token = { ok: false, error: err instanceof Error ? err.message : "Unknown error" };
  }

  const ready = Object.values(configured).every(Boolean) && token.ok;
  return NextResponse.json({ ready, configured, shape, token });
}
