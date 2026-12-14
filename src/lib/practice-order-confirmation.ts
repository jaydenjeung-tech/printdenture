import { Resend } from "resend";
import type { SupabaseClient } from "@supabase/supabase-js";
import { formatCaseNumberLabel } from "@/lib/case-number";
import { escapeInquiryHtml } from "@/lib/provider-inquiry";
import { getResendFrom, sendResendEmail } from "@/lib/resend-mail";

/** Emails the practice that its paid case reached the lab. Best-effort: never throws. */
export async function sendPracticeOrderConfirmation(
  supabase: SupabaseClient,
  orderId: string
): Promise<void> {
  try {
    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) return;

    const { data: order } = await supabase
      .from("orders")
      .select("id, user_id, case_number, product_name, patient_name, total_price, due_date")
      .eq("id", orderId)
      .maybeSingle();
    if (!order?.user_id) return;

    const { data: userData } = await supabase.auth.admin.getUserById(order.user_id);
    const email = userData?.user?.email;
    if (!email) return;

    const { data: profile } = await supabase
      .from("profiles")
      .select("practice_name, first_name, last_name")
      .eq("id", order.user_id)
      .maybeSingle();

    const caseId = `PD-${formatCaseNumberLabel(order.case_number, order.id)}`;
    const greeting = profile?.last_name ? `Dr. ${profile.last_name}` : profile?.practice_name || "Doctor";
    const dashboardUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? "https://printdenture.com"}/dashboard`;
    const due = order.due_date
      ? new Date(`${order.due_date}T12:00:00Z`).toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        })
      : null;

    const rows: [string, string][] = [
      ["Case", caseId],
      ["Product", order.product_name ?? ""],
      ...(order.patient_name ? [["Patient", order.patient_name] as [string, string]] : []),
      ["Paid", `$${order.total_price}`],
      ...(due ? [["Estimated ship", due] as [string, string]] : []),
    ];
    const tableRows = rows
      .map(
        ([label, value]) => `
          <tr>
            <td style="padding:8px 12px 8px 0;font-size:12px;color:#6B6B6B;white-space:nowrap;">${escapeInquiryHtml(label)}</td>
            <td style="padding:8px 0;font-size:14px;color:#1A1A1A;">${escapeInquiryHtml(value)}</td>
          </tr>`
      )
      .join("");

    const resend = new Resend(resendKey);
    await sendResendEmail(resend, {
      from: getResendFrom(),
      to: email,
      replyTo: "info@printdenture.com",
      subject: `Case ${caseId} received — PrintDenture`,
      html: `
        <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:560px;margin:0 auto;padding:24px;">
          <p style="font-size:16px;font-weight:600;color:#1A1A1A;margin:0 0 16px;">Print<span style="color:#1D9E75;">Denture</span></p>
          <h1 style="font-size:20px;color:#1A1A1A;margin:0 0 8px;">Your case is with the lab</h1>
          <p style="font-size:14px;color:#4B4B4B;margin:0 0 16px;">${escapeInquiryHtml(greeting)}, payment went through and IDOC Dental Lab has your case. We will email you if the lab needs anything else.</p>
          <table style="border-collapse:collapse;margin-bottom:20px;">${tableRows}</table>
          <a href="${dashboardUrl}" style="display:inline-block;background:#1A1A1A;color:#fff;text-decoration:none;padding:12px 20px;font-size:14px;font-weight:600;">Track this case</a>
          <p style="font-size:12px;color:#9B9B9B;margin:24px 0 0;">Questions? Reply to this email or write to info@printdenture.com.</p>
        </div>`,
    });
  } catch (err) {
    console.error("Practice confirmation email failed", orderId, err);
  }
}
