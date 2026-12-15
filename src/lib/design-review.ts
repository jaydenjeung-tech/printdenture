/**
 * Design approval before printing.
 *
 * The review history lives in order_messages (visible to the practice), so no
 * schema change is needed. Each step writes a message that starts with one of
 * the prefixes below; the current state is derived from them.
 */

import { DESIGN_REVISION_PRICE } from "@/lib/products/denture-design";
import { SHIPPING_FLAT_RATE } from "@/lib/shipping";

export const DESIGN_REVIEW_WINDOW_HOURS = 24;
const WINDOW_MS = DESIGN_REVIEW_WINDOW_HOURS * 60 * 60 * 1000;

export const DESIGN_REVIEW_PREFIX = {
  requested: "Design review requested",
  approved: "Design approved by practice",
  autoApproved: "Design auto-approved",
  changes: "Design changes requested by practice",
  skipped: "Design review skipped",
} as const;

/** Added to the order notes when the practice chooses to print without approval. */
export const DESIGN_REVIEW_SKIP_NOTE = "Design review: print without approval (practice chose to skip the design preview).";

export const DESIGN_REVIEW_POLICY =
  `Design changes before printing are included. If the try-in needs a change, we redesign and reprint for $${DESIGN_REVISION_PRICE} plus $${SHIPPING_FLAT_RATE} one-way shipping, and that delivery becomes a third visit.`;

export function skipsDesignReview(notes: string | null | undefined): boolean {
  return !!notes && notes.includes("Design review: print without approval");
}

export type DesignReviewStatus = "none" | "pending" | "approved" | "auto_approved" | "changes" | "skipped";

export type DesignReviewState = {
  status: DesignReviewStatus;
  /** When the latest review request was sent. */
  requestedAt: string | null;
  /** When the pending review auto-approves. */
  dueAt: string | null;
  decidedAt: string | null;
  /** The practice's comment with a change request. */
  comment: string | null;
  /** Auto-approval is due but no record has been written yet. */
  autoApprovalUnrecorded: boolean;
  /** How many review rounds were sent. */
  rounds: number;
};

export type DesignReviewMessage = {
  message: string;
  created_at: string;
  sender_role?: string | null;
};

const LAB_ROLES = new Set(["lab", "admin"]);

function fromLab(row: DesignReviewMessage) {
  // Older callers may not select sender_role; trust the prefix then.
  return row.sender_role == null || LAB_ROLES.has(row.sender_role);
}

export function deriveDesignReview(
  messages: readonly DesignReviewMessage[],
  now: number = Date.now()
): DesignReviewState {
  const rows = [...messages].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const state: DesignReviewState = {
    status: "none",
    requestedAt: null,
    dueAt: null,
    decidedAt: null,
    comment: null,
    autoApprovalUnrecorded: false,
    rounds: 0,
  };

  for (const row of rows) {
    const text = row.message ?? "";
    if (text.startsWith(DESIGN_REVIEW_PREFIX.requested) && fromLab(row)) {
      state.status = "pending";
      state.requestedAt = row.created_at;
      state.dueAt = new Date(new Date(row.created_at).getTime() + WINDOW_MS).toISOString();
      state.decidedAt = null;
      state.comment = null;
      state.rounds += 1;
    } else if (text.startsWith(DESIGN_REVIEW_PREFIX.skipped) && fromLab(row)) {
      state.status = "skipped";
      state.decidedAt = row.created_at;
    } else if (state.status === "pending" && text.startsWith(DESIGN_REVIEW_PREFIX.approved)) {
      state.status = "approved";
      state.decidedAt = row.created_at;
    } else if (state.status === "pending" && text.startsWith(DESIGN_REVIEW_PREFIX.autoApproved)) {
      state.status = "auto_approved";
      state.decidedAt = row.created_at;
    } else if (state.status === "pending" && text.startsWith(DESIGN_REVIEW_PREFIX.changes)) {
      state.status = "changes";
      state.decidedAt = row.created_at;
      const comment = text.slice(DESIGN_REVIEW_PREFIX.changes.length).replace(/^[:.\s]+/, "").trim();
      state.comment = comment || null;
    }
  }

  if (state.status === "pending" && state.dueAt && now >= new Date(state.dueAt).getTime()) {
    state.status = "auto_approved";
    state.decidedAt = state.dueAt;
    state.autoApprovalUnrecorded = true;
  }

  return state;
}

export function isDesignReviewDecided(status: DesignReviewStatus) {
  return status === "approved" || status === "auto_approved" || status === "skipped";
}

export const DESIGN_REVIEW_LABEL: Record<DesignReviewStatus, string> = {
  none: "",
  pending: "Design review needed",
  approved: "Design approved",
  auto_approved: "Design auto-approved",
  changes: "Design changes requested",
  skipped: "Printing without design review",
};

export function hoursLeft(dueAt: string | null, now: number = Date.now()) {
  if (!dueAt) return 0;
  return Math.max(0, Math.ceil((new Date(dueAt).getTime() - now) / 3600000));
}

export type DesignPreviewKind = "model" | "image" | "pdf" | "file";

export function designPreviewKind(fileName: string): DesignPreviewKind {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "stl") return "model";
  if (["png", "jpg", "jpeg", "webp", "gif"].includes(ext)) return "image";
  if (ext === "pdf") return "pdf";
  return "file";
}
