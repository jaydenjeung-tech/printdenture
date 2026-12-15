"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DESIGN_REVIEW_LABEL,
  DESIGN_REVIEW_WINDOW_HOURS,
  hoursLeft,
  isDesignReviewDecided,
  type DesignReviewState,
} from "@/lib/design-review";
import { DESIGN_DELIVERABLE_ACCEPT } from "@/lib/design-deliverables";

type PreviewFile = { fileName: string; kind: string; url: string | null; uploadedAt: string };

function when(iso: string | null) {
  return iso
    ? new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
    : "";
}

/** Lab side of design approval: add preview files, send to the practice, see the decision. */
export function AdminDesignReviewPanel({ orderId }: { orderId: string }) {
  const [state, setState] = useState<DesignReviewState | null>(null);
  const [files, setFiles] = useState<PreviewFile[]>([]);
  const [skip, setSkip] = useState(false);
  const [busy, setBusy] = useState<"upload" | "send" | null>(null);
  const [message, setMessage] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);
  const load = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await fetch(`/api/admin/design-review?orderId=${encodeURIComponent(orderId)}`);
      const result = await res.json().catch(() => ({}));
      if (cancelled) return;
      if (!res.ok) {
        setMessage(result.error || "Could not load the design review.");
        return;
      }
      setState(result.state);
      setFiles(result.files ?? []);
      setSkip(!!result.skip);
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId, refreshKey]);

  async function upload(file: File) {
    setBusy("upload");
    setMessage("");
    const form = new FormData();
    form.append("orderId", orderId);
    form.append("file", file);
    const res = await fetch("/api/admin/design-review/upload", { method: "POST", body: form });
    const result = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) {
      setMessage(result.error || "Upload failed.");
      return;
    }
    load();
  }

  async function send() {
    setBusy("send");
    setMessage("");
    const res = await fetch("/api/admin/design-review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    const result = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) {
      setMessage(result.error || "Could not send the review.");
      return;
    }
    setMessage(result.skipped ? "Recorded: the practice skipped review. Print now." : "Sent. The practice has an email and a dashboard alert.");
    load();
  }

  const status = state?.status ?? "none";
  const decided = isDesignReviewDecided(status);
  const canSend = status === "none" || status === "changes";

  return (
    <div className="border border-[var(--pd-border)] bg-white">
      <div className="px-4 py-3 border-b border-[var(--pd-border)] bg-[var(--pd-surface)]">
        <h2 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--pd-muted)]">Design approval</h2>
        <p className="text-[12px] text-[var(--pd-slate)] mt-0.5">
          {skip
            ? "The practice chose to print without design approval."
            : `The practice approves the design before printing. No reply in ${DESIGN_REVIEW_WINDOW_HOURS} hours approves it.`}
        </p>
      </div>
      <div className="p-4 space-y-3 text-[13px]">
        {state && status !== "none" && (
          <div
            className={`px-3 py-2 border ${
              decided
                ? "border-[#9FE1CB] bg-[#E1F5EE] text-[var(--pd-teal-dark)]"
                : status === "changes"
                  ? "border-[#FED7AA] bg-[#FFF7ED] text-[#C2410C]"
                  : "border-amber-300 bg-amber-50 text-amber-950"
            }`}
          >
            <p className="font-semibold">
              {decided ? `${DESIGN_REVIEW_LABEL[status]}: cleared for print` : DESIGN_REVIEW_LABEL[status]}
            </p>
            {status === "pending" && (
              <p className="text-[12px] mt-0.5">
                Sent {when(state.requestedAt)}. Auto-approves {when(state.dueAt)} ({hoursLeft(state.dueAt)}h left).
              </p>
            )}
            {decided && state.decidedAt && <p className="text-[12px] mt-0.5">{when(state.decidedAt)}</p>}
            {state.comment && <p className="text-[12px] mt-1 whitespace-pre-wrap">“{state.comment}”</p>}
            {state.rounds > 1 && <p className="text-[11px] mt-1 opacity-80">Review round {state.rounds}</p>}
          </div>
        )}

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--pd-muted)] mb-1">
            Design files the practice sees ({files.length})
          </p>
          {files.length === 0 ? (
            <p className="text-[12px] text-[var(--pd-muted)]">None yet. Add the design STL, and a PNG or PDF view if useful.</p>
          ) : (
            <ul className="space-y-0.5">
              {files.map((file) => (
                <li key={`${file.fileName}-${file.uploadedAt}`}>
                  {file.url ? (
                    <a href={file.url} target="_blank" rel="noopener noreferrer" className="text-[12px] text-[var(--pd-teal-dark)] hover:underline">
                      {file.fileName}
                    </a>
                  ) : (
                    <span className="text-[12px]">{file.fileName}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
          <label className="mt-2 inline-flex items-center h-9 px-3 border border-[var(--pd-border)] bg-white text-[12px] text-[var(--pd-navy)] cursor-pointer hover:bg-[var(--pd-surface)]">
            {busy === "upload" ? "Uploading…" : "Add design file"}
            <input
              type="file"
              accept={DESIGN_DELIVERABLE_ACCEPT}
              className="hidden"
              disabled={busy !== null}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void upload(file);
              }}
            />
          </label>
        </div>

        {canSend && (
          <button
            type="button"
            disabled={busy !== null || (!skip && files.length === 0)}
            onClick={() => void send()}
            className="w-full h-10 bg-[var(--pd-teal)] hover:bg-[var(--pd-teal-dark)] text-white text-[13px] font-semibold disabled:opacity-50"
          >
            {busy === "send"
              ? "Sending…"
              : skip
                ? "Design done: record and print"
                : status === "changes"
                  ? "Send revised design for review"
                  : "Send design to practice for review"}
          </button>
        )}
        {message && <p className="text-[12px] text-[var(--pd-slate)]">{message}</p>}
      </div>
    </div>
  );
}
