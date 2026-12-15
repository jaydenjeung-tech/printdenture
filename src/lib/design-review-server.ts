import { Resend } from "resend";
import type { SupabaseClient } from "@supabase/supabase-js";
import { formatCaseNumberLabel } from "@/lib/case-number";
import { parseDesignDeliverables } from "@/lib/design-deliverables";
import {
  DESIGN_REVIEW_POLICY,
  DESIGN_REVIEW_PREFIX,
  DESIGN_REVIEW_WINDOW_HOURS,
  deriveDesignReview,
  designPreviewKind,
  skipsDesignReview,
  type DesignReviewState,
} from "@/lib/design-review";
import { escapeInquiryHtml } from "@/lib/provider-inquiry";
import { getMessageNotifyRecipients, getResendFrom, sendResendEmail } from "@/lib/resend-mail";

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL ?? "https://printdenture.com";
}

export function caseLabel(order: { case_number: number | null; id: string }) {
  return `PD-${formatCaseNumberLabel(order.case_number, order.id)}`;
}

export async function loadDesignReview(
  service: SupabaseClient,
  orderId: string
): Promise<DesignReviewState> {
  const { data } = await service
    .from("order_messages")
    .select("message, created_at, sender_role")
    .eq("order_id", orderId)
    .eq("is_internal", false)
    .order("created_at", { ascending: true });
  return deriveDesignReview(data ?? []);
}

export type DesignPreviewFile = {
  fileName: string;
  kind: ReturnType<typeof designPreviewKind>;
  url: string | null;
  uploadedAt: string;
};

export async function signedDesignPreviews(
  service: SupabaseClient,
  deliverablesValue: unknown
): Promise<DesignPreviewFile[]> {
  const deliverables = parseDesignDeliverables(deliverablesValue);
  return Promise.all(
    deliverables.map(async (file) => {
      const { data } = await service.storage.from("stl-files").createSignedUrl(file.path, 60 * 60);
      return {
        fileName: file.fileName,
        kind: designPreviewKind(file.fileName),
        url: data?.signedUrl ?? null,
        uploadedAt: file.uploadedAt,
      };
    })
  );
}

function emailShell(title: string, body: string) {
  return `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:560px;margin:0 auto;padding:24px;">
      <p style="font-size:16px;font-weight:600;color:#1A1A1A;margin:0 0 16px;">Print<span style="color:#1D9E75;">Denture</span></p>
      <h1 style="font-size:20px;color:#1A1A1A;margin:0 0 12px;">${title}</h1>
      ${body}
    </div>`;
}

/** Emails the lab and ADMIN_EMAIL. Best-effort: never throws. */
export async function emailLab(subject: string, html: string) {
  try {
    const resendKey = process.env.RESEND_API_KEY;
    const adminEmail = process.env.ADMIN_EMAIL;
    if (!resendKey || !adminEmail) return;
    await sendResendEmail(new Resend(resendKey), {
      from: getResendFrom(),
      to: getMessageNotifyRecipients(adminEmail),
      subject,
      html: emailShell(escapeInquiryHtml(subject), html),
    });
  } catch (error) {
    console.error("Design review lab email failed:", error);
  }
}

async function emailPracticeReview(
  service: SupabaseClient,
  order: { id: string; user_id: string; case_number: number | null; product_name: string | null }
) {
  try {
    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) return;
    const { data: userData } = await service.auth.admin.getUserById(order.user_id);
    const email = userData?.user?.email;
    if (!email) return;
    const { data: profile } = await service
      .from("profiles")
      .select("practice_name, last_name")
      .eq("id", order.user_id)
      .maybeSingle();
    const greeting = profile?.last_name ? `Dr. ${profile.last_name}` : profile?.practice_name || "Doctor";
    const id = caseLabel(order);
    const link = `${appUrl()}/dashboard?review=${order.id}`;
    await sendResendEmail(new Resend(resendKey), {
      from: getResendFrom(),
      to: email,
      replyTo: "info@printdenture.com",
      subject: `Design review needed — case ${id}`,
      html: emailShell(
        "Your design is ready to review",
        `<p style="font-size:14px;color:#4B4B4B;margin:0 0 12px;">${escapeInquiryHtml(greeting)}, the design for case ${escapeInquiryHtml(id)}${order.product_name ? ` (${escapeInquiryHtml(order.product_name)})` : ""} is ready. Open the preview and approve it, or request changes with a comment.</p>
        <p style="font-size:14px;color:#4B4B4B;margin:0 0 16px;">If we don't hear back within ${DESIGN_REVIEW_WINDOW_HOURS} hours, the design is approved automatically and goes to print.</p>
        <a href="${link}" style="display:inline-block;background:#1D9E75;color:#fff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 20px;">Review the design</a>
        <p style="font-size:12px;color:#6B6B6B;margin:20px 0 0;">${escapeInquiryHtml(DESIGN_REVIEW_POLICY)}</p>`
      ),
    });
  } catch (error) {
    console.error("Design review practice email failed:", error);
  }
}

export type RequestReviewResult =
  | { ok: true; state: DesignReviewState; skipped: boolean }
  | { ok: false; status: number; error: string };

/**
 * Sends the finished design to the practice for approval, or, when the practice
 * chose to print without approval, records that and tells the lab to print.
 */
export async function requestDesignReview(
  service: SupabaseClient,
  orderId: string,
  sender: { id: string; role: "lab" | "admin" }
): Promise<RequestReviewResult> {
  const { data: order } = await service
    .from("orders")
    .select("id, user_id, case_number, product_name, notes, order_type, is_remake, design_deliverables")
    .eq("id", orderId)
    .maybeSingle();
  if (!order) return { ok: false, status: 404, error: "Case not found" };
  if (order.order_type === "equipment") {
    return { ok: false, status: 400, error: "Equipment orders have no design review" };
  }

  const current = await loadDesignReview(service, orderId);
  const skip = skipsDesignReview(order.notes);
  const id = caseLabel(order);

  if (skip) {
    if (current.status !== "skipped") {
      const { error } = await service.from("order_messages").insert({
        order_id: orderId,
        sender_id: sender.id,
        sender_role: sender.role,
        message: `${DESIGN_REVIEW_PREFIX.skipped}. The practice chose to print without design approval, so the design goes straight to print.`,
        is_internal: false,
      });
      if (error) return { ok: false, status: 500, error: error.message };
      await emailLab(
        `Print now: case ${id} (no design review)`,
        `<p style="font-size:14px;color:#4B4B4B;">The practice chose to print without design approval. Case ${escapeInquiryHtml(id)} can go to print.</p>`
      );
    }
    return { ok: true, state: await loadDesignReview(service, orderId), skipped: true };
  }

  if (parseDesignDeliverables(order.design_deliverables).length === 0) {
    return { ok: false, status: 400, error: "Upload the design files before sending them for review" };
  }
  if (current.status === "pending") {
    return { ok: false, status: 409, error: "A design review is already waiting on the practice" };
  }

  const { error } = await service.from("order_messages").insert({
    order_id: orderId,
    sender_id: sender.id,
    sender_role: sender.role,
    message: `${DESIGN_REVIEW_PREFIX.requested}. The design is ready: approve it or request changes in the dashboard. With no reply in ${DESIGN_REVIEW_WINDOW_HOURS} hours it is approved automatically and goes to print.`,
    is_internal: false,
  });
  if (error) return { ok: false, status: 500, error: error.message };

  await emailPracticeReview(service, order);
  return { ok: true, state: await loadDesignReview(service, orderId), skipped: false };
}

/** Writes the auto-approval record for a review whose 24 hours have passed. */
export async function recordAutoApproval(
  service: SupabaseClient,
  order: { id: string; user_id: string },
  state: DesignReviewState
) {
  if (!state.autoApprovalUnrecorded) return false;
  const { error } = await service.from("order_messages").insert({
    order_id: order.id,
    sender_id: order.user_id,
    sender_role: "user",
    message: `${DESIGN_REVIEW_PREFIX.autoApproved}: no reply within ${DESIGN_REVIEW_WINDOW_HOURS} hours of the review request (${state.requestedAt}). Cleared for print.`,
    is_internal: false,
  });
  return !error;
}
