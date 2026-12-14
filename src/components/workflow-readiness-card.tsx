"use client";

import Link from "next/link";
import { useState } from "react";
import { createAppClient } from "@/lib/supabase";
import {
  EQUIPMENT_STATUS_LABELS,
  type EquipmentProfile,
  type EquipmentStatus,
} from "@/lib/equipment-requirements";

type Props = {
  userId: string;
  /** No paid lab case yet: the first JB Tray and POP Bow ship free. */
  firstCaseEligible?: boolean;
  profile: EquipmentProfile;
  onUpdate: (patch: EquipmentProfile) => void;
};

function StatusRow({
  label,
  status,
  trained,
  onMarkReceived,
  marking,
}: {
  label: string;
  status: EquipmentStatus;
  trained: boolean;
  onMarkReceived: () => void;
  marking: boolean;
}) {
  const ready = status === "have" && trained;
  const actionLabel =
    status === "ordered" ? "It arrived" : status === "have" ? "Training done" : "I already have it";
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b border-[var(--pd-border)] last:border-0">
      <div>
        <p className="text-[14px] font-medium text-[var(--pd-navy)]">{label}</p>
        <p className="text-[12px] text-[var(--pd-muted)] mt-0.5">
          {ready
            ? "Ready for full denture cases"
            : status === "need"
              ? "Not in the practice yet"
              : `${EQUIPMENT_STATUS_LABELS[status]}${trained ? "" : " · training not confirmed"}`}
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span
          className={`text-[11px] font-medium px-2.5 py-1 border uppercase tracking-wide ${
            ready
              ? "bg-[#E1F5EE] text-[var(--pd-teal-dark)] border-[#9FE1CB]"
              : status === "ordered"
                ? "bg-amber-50 text-amber-800 border-amber-200"
                : "bg-[var(--pd-surface)] text-[var(--pd-slate)] border-[var(--pd-border)]"
          }`}
        >
          {ready ? "Ready" : EQUIPMENT_STATUS_LABELS[status]}
        </span>
        {!ready && (
          <button
            type="button"
            disabled={marking}
            onClick={onMarkReceived}
            className="h-8 px-3 bg-[var(--pd-teal)] hover:bg-[var(--pd-teal-dark)] text-white text-[12px] font-medium transition-colors disabled:opacity-40"
          >
            {marking ? "Saving…" : actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}

export default function WorkflowReadinessCard({ userId, profile, onUpdate, firstCaseEligible = false }: Props) {
  const [marking, setMarking] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [requestError, setRequestError] = useState("");

  async function requestFreeKit() {
    setRequesting(true);
    setRequestError("");
    try {
      const res = await fetch("/api/first-case/tray-request", { method: "POST" });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        setRequestError(result.error || "Could not send the request. Email info@printdenture.com.");
        return;
      }
      onUpdate({ ...profile, jb_tray_status: result.status ?? "ordered" });
    } finally {
      setRequesting(false);
    }
  }

  const trayStatus = (profile.jb_tray_status as EquipmentStatus) || "need";

  async function markReceived() {
    setMarking(true);
    const supabase = createAppClient();
    const patch = { jb_tray_status: "have" as const, jb_tray_trained: true };
    const { error } = await supabase.from("profiles").update(patch).eq("id", userId);
    setMarking(false);
    if (!error) onUpdate({ ...profile, ...patch });
  }

  const allReady = trayStatus === "have" && profile.jb_tray_trained;

  return (
    <div className="border border-[var(--pd-border)] bg-white mb-6 overflow-hidden">
      <div className="px-4 sm:px-5 py-3 border-b border-[var(--pd-border)] flex items-center justify-between gap-3 bg-[var(--pd-surface)]">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pd-teal-dark)] mb-1">
            Capture readiness
          </p>
          <p className="text-[14px] font-medium text-[var(--pd-navy)]">JB Tray for full dentures</p>
          <p className="text-[12px] text-[var(--pd-muted)] mt-0.5">
            {allReady
              ? "Full denture cases are open. Partials and night guards never needed the tray."
              : "Full dentures stay closed until the tray is here. Other cases can be sent now."}
          </p>
        </div>
        <Link href="/shop?family=jb_tray" className="text-[12px] font-medium text-[var(--pd-teal-dark)] hover:underline shrink-0">
          Order a tray →
        </Link>
      </div>
      <div className="px-4 sm:px-5">
        <StatusRow
          label="JB Tray"
          status={trayStatus}
          trained={!!profile.jb_tray_trained}
          marking={marking}
          onMarkReceived={() => void markReceived()}
        />
      </div>
      {firstCaseEligible && trayStatus === "need" && (
        <div className="px-4 sm:px-5 py-4 border-t border-[var(--pd-border)] bg-[#E1F5EE]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[14px] font-medium text-[var(--pd-teal-dark)]">Your first JB Tray and POP Bow are free</p>
            <p className="text-[12px] text-[var(--pd-teal-dark)] mt-0.5 leading-relaxed">
              We ship them at no charge. Your first full denture is 50% off at checkout.
            </p>
            {requestError && <p className="text-[12px] text-red-700 mt-1">{requestError}</p>}
          </div>
          <button
            type="button"
            disabled={requesting}
            onClick={() => void requestFreeKit()}
            className="h-9 px-4 bg-[var(--pd-teal)] hover:bg-[var(--pd-teal-dark)] text-white text-[13px] font-semibold transition-colors disabled:opacity-40 shrink-0"
          >
            {requesting ? "Sending…" : "Send my free kit"}
          </button>
        </div>
      )}
      {!allReady && (
        <div className="px-4 sm:px-5 py-3 bg-[var(--pd-surface)] border-t border-[var(--pd-border)]">
          <p className="text-[12px] text-[var(--pd-slate)] leading-relaxed">
            If the tray is already in the practice, use the button on this row. If it is not, order one.
            Then start a full denture case and upload the scan.
          </p>
        </div>
      )}
    </div>
  );
}
