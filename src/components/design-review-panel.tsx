"use client";

import { useEffect, useState } from "react";
import {
  DESIGN_REVIEW_POLICY,
  DESIGN_REVIEW_WINDOW_HOURS,
  hoursLeft,
  type DesignReviewState,
} from "@/lib/design-review";
import { StlPreview } from "@/components/stl-preview";

type PreviewFile = {
  fileName: string;
  kind: "model" | "image" | "pdf" | "file";
  url: string | null;
  uploadedAt: string;
};

function formatWhen(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Practice-side design preview with Approve / Request changes. */
export function DesignReviewPanel({
  orderId,
  initialState,
  onChange,
}: {
  orderId: string;
  initialState: DesignReviewState;
  onChange: (state: DesignReviewState) => void;
}) {
  const [state, setState] = useState(initialState);
  const [files, setFiles] = useState<PreviewFile[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [mode, setMode] = useState<"idle" | "changes">("idle");
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState<"approved" | "changes" | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await fetch(`/api/orders/design-review?orderId=${encodeURIComponent(orderId)}`);
      const result = await res.json().catch(() => ({}));
      if (cancelled) return;
      if (!res.ok) {
        setLoadError(result.error || "Could not load the design preview.");
        setFiles([]);
        return;
      }
      setFiles(result.files ?? []);
      if (result.state) setState(result.state);
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  async function decide(decision: "approved" | "changes") {
    setSaving(decision);
    setError("");
    const res = await fetch("/api/orders/design-review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, decision, comment }),
    });
    const result = await res.json().catch(() => ({}));
    setSaving(null);
    if (result.state) {
      setState(result.state);
      onChange(result.state);
    }
    if (!res.ok) {
      setError(result.error || "Could not save that. Try again.");
      return;
    }
    setMode("idle");
    setComment("");
  }

  const pending = state.status === "pending";
  const models = (files ?? []).filter((f) => f.kind === "model" && f.url);
  const images = (files ?? []).filter((f) => f.kind === "image" && f.url);
  const others = (files ?? []).filter((f) => f.kind === "pdf" || f.kind === "file");

  return (
    <div className="border border-[var(--pd-border)] bg-white p-4 space-y-3" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <p className="text-[14px] font-semibold text-[var(--pd-navy)]">Design review</p>
          {pending && (
            <p className="text-[12px] text-[var(--pd-slate)] mt-0.5">
              Approve the design or request changes. With no reply it is approved automatically in{" "}
              {hoursLeft(state.dueAt)} hour{hoursLeft(state.dueAt) === 1 ? "" : "s"} ({formatWhen(state.dueAt)}) and goes to
              print.
            </p>
          )}
          {state.status === "approved" && (
            <p className="text-[12px] text-[var(--pd-teal-dark)] mt-0.5">You approved this design on {formatWhen(state.decidedAt)}. It is cleared for print.</p>
          )}
          {state.status === "auto_approved" && (
            <p className="text-[12px] text-[var(--pd-teal-dark)] mt-0.5">
              No reply within {DESIGN_REVIEW_WINDOW_HOURS} hours, so the design was approved automatically on {formatWhen(state.decidedAt)} and went to print.
            </p>
          )}
          {state.status === "changes" && (
            <p className="text-[12px] text-[#C2410C] mt-0.5">
              You requested changes on {formatWhen(state.decidedAt)}. The lab will revise the design and send it back for review.
            </p>
          )}
        </div>
      </div>

      {files === null && <p className="text-[12px] text-[var(--pd-muted)]">Loading the design…</p>}
      {loadError && <p className="text-[12px] text-red-700">{loadError}</p>}
      {models.map((file) => (
        <StlPreview key={file.url} url={file.url as string} label={file.fileName} />
      ))}
      {images.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {images.map((file) => (
            <a key={file.url} href={file.url as string} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={file.url as string} alt={file.fileName} className="w-full border border-[var(--pd-border)]" />
            </a>
          ))}
        </div>
      )}
      {files && files.length > 0 && (
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {[...models, ...images, ...others].map((file) =>
            file.url ? (
              <a
                key={`dl-${file.url}`}
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[12px] text-[var(--pd-teal-dark)] hover:underline"
              >
                Download {file.fileName}
              </a>
            ) : null
          )}
        </div>
      )}
      {files && files.length === 0 && !loadError && (
        <p className="text-[12px] text-[var(--pd-muted)]">The lab has not attached a preview file. Message the lab if you need one.</p>
      )}
      {state.comment && (
        <p className="text-[12px] text-[var(--pd-slate)] border-l-2 border-[#C2410C] pl-3 whitespace-pre-wrap">{state.comment}</p>
      )}

      {pending && mode === "idle" && (
        <div className="flex gap-2 flex-wrap">
          <button
            type="button"
            disabled={saving !== null}
            onClick={() => void decide("approved")}
            className="h-10 px-5 bg-[var(--pd-teal)] hover:bg-[var(--pd-teal-dark)] text-white text-[13px] font-semibold transition-colors disabled:opacity-50"
          >
            {saving === "approved" ? "Saving…" : "Approve design"}
          </button>
          <button
            type="button"
            disabled={saving !== null}
            onClick={() => setMode("changes")}
            className="h-10 px-5 bg-white border border-[var(--pd-border)] hover:border-[#C2410C] text-[var(--pd-navy)] text-[13px] font-semibold transition-colors"
          >
            Request changes
          </button>
        </div>
      )}
      {pending && mode === "changes" && (
        <div className="space-y-2">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            maxLength={2000}
            placeholder="What should change? For example: midline 1 mm to the right, longer central incisors."
            className="w-full border border-[var(--pd-border)] px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--pd-teal)]"
          />
          <div className="flex gap-2 flex-wrap">
            <button
              type="button"
              disabled={saving !== null || !comment.trim()}
              onClick={() => void decide("changes")}
              className="h-10 px-5 bg-[#C2410C] hover:opacity-90 text-white text-[13px] font-semibold transition-opacity disabled:opacity-50"
            >
              {saving === "changes" ? "Sending…" : "Send change request"}
            </button>
            <button
              type="button"
              onClick={() => setMode("idle")}
              className="h-10 px-4 text-[13px] text-[var(--pd-slate)] hover:text-[var(--pd-navy)]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      {error && <p className="text-[12px] text-red-700">{error}</p>}
      <p className="text-[11px] text-[var(--pd-muted)] leading-relaxed">{DESIGN_REVIEW_POLICY}</p>
    </div>
  );
}
