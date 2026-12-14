import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { hasPaidLabCase } from "@/lib/first-case-offer";
import { isPracticeProfileComplete } from "@/lib/profile-requirements";
import { escapeInquiryHtml } from "@/lib/provider-inquiry";
import {
  getMessageNotifyRecipients,
  getResendFrom,
  resendErrorMessage,
  sendResendEmail,
} from "@/lib/resend-mail";

/**
 * A new practice asks for the JB Tray and POP Bow included with its first case.
 * Marks the tray as on its way and emails the lab the ship-to address.
 */
export async function POST() {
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

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to request the kit." }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, last_name, practice_name, phone, address, city, state, zip, jb_tray_status")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || !isPracticeProfileComplete(profile)) {
    return NextResponse.json(
      { error: "Add your practice name, phone, and address on the dashboard first." },
      { status: 400 }
    );
  }
  if (profile.jb_tray_status === "ordered" || profile.jb_tray_status === "have") {
    return NextResponse.json({ ok: true, status: profile.jb_tray_status });
  }
  if (await hasPaidLabCase(supabase, user.id)) {
    return NextResponse.json(
      { error: "The free kit comes with a practice's first case. Order more trays from the shop." },
      { status: 400 }
    );
  }

  const resendKey = process.env.RESEND_API_KEY;
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!resendKey || !adminEmail) {
    return NextResponse.json({ error: "Email is not configured. Contact info@printdenture.com." }, { status: 500 });
  }

  const rows: [string, string][] = [
    ["Practice", profile.practice_name ?? ""],
    ["Contact", [profile.first_name, profile.last_name].filter(Boolean).join(" ") || "—"],
    ["Email", user.email ?? "—"],
    ["Phone", profile.phone ?? ""],
    ["Ship to", `${profile.address}\n${profile.city}, ${profile.state} ${profile.zip}`],
  ];
  const tableRows = rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:8px 12px 8px 0;font-size:12px;color:#6B6B6B;vertical-align:top;white-space:nowrap;">${escapeInquiryHtml(label)}</td>
          <td style="padding:8px 0;font-size:14px;color:#1A1A1A;vertical-align:top;">${escapeInquiryHtml(value).replace(/\n/g, "<br>")}</td>
        </tr>`
    )
    .join("");

  const resend = new Resend(resendKey);
  const sent = await sendResendEmail(resend, {
    from: getResendFrom(),
    to: getMessageNotifyRecipients(adminEmail),
    subject: `Free first-case kit request — ${profile.practice_name}`,
    html: `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:560px;margin:0 auto;padding:24px;">
        <h1 style="font-size:20px;color:#1A1A1A;margin:0 0 8px;">Ship the free JB Tray + POP Bow</h1>
        <p style="font-size:14px;color:#4B4B4B;margin:0 0 16px;">A new practice requested the kit included with its first case (no charge). Their first full denture case gets 50% off automatically at checkout.</p>
        <table style="border-collapse:collapse;">${tableRows}</table>
      </div>`,
  });
  if (!sent.ok) {
    return NextResponse.json({ error: resendErrorMessage(sent.error) }, { status: 500 });
  }

  const { error } = await supabase
    .from("profiles")
    .update({ jb_tray_status: "ordered" })
    .eq("id", user.id);
  if (error) {
    console.error("Could not mark the free kit as ordered:", error.message);
  }

  return NextResponse.json({ ok: true, status: "ordered" });
}
