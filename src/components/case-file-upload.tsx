"use client";

import { useState, useRef, type DragEvent } from "react";
import { cn } from "@/lib/utils";
import {
  CASE_FILE_KIND_META,
  createPendingCaseFile,
  inferCaseFileKind,
  type CaseFileKind,
  type PendingCaseFile,
  validateCaseFile,
} from "@/lib/products/case-files";
import { ORDER_LABEL_CLASS } from "@/components/marketing/order-ui";

type Props = {
  requiredKinds: CaseFileKind[];
  recommendedKinds: CaseFileKind[];
  files: PendingCaseFile[];
  onAdd: (file: PendingCaseFile) => void;
  onRemove: (id: string) => void;
  error: string | null;
  onError: (message: string | null) => void;
};

function readDroppedFiles(dataTransfer: DataTransfer): File[] {
  return Array.from(dataTransfer.files ?? []);
}

function acceptForKinds(kinds: CaseFileKind[]): string {
  const parts = kinds.flatMap((kind) => CASE_FILE_KIND_META[kind].accept.split(","));
  return [...new Set(parts.map((part) => part.trim()))].join(",");
}

function UnifiedDropZone({
  allowedKinds,
  onAdd,
  onError,
}: {
  allowedKinds: CaseFileKind[];
  onAdd: (file: PendingCaseFile) => void;
  onError: (message: string | null) => void;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const dragDepth = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const accept = acceptForKinds(allowedKinds);

  function resolveKind(file: File): CaseFileKind | null {
    const inferred = inferCaseFileKind(file.name);
    if (!inferred) return null;
    if (inferred === "archive" && allowedKinds.includes("cbct") && file.name.toLowerCase().endsWith(".zip")) {
      return "cbct";
    }
    if (allowedKinds.includes(inferred)) return inferred;
    return null;
  }

  function handleFiles(picked: File[] | FileList | null) {
    if (!picked?.length) return;

    let added = 0;
    let lastError: string | null = null;

    for (const file of Array.from(picked)) {
      const kind = resolveKind(file);
      if (!kind) {
        lastError = `"${file.name}" is not a supported file type for this case.`;
        continue;
      }
      const validationError = validateCaseFile(file, kind);
      if (validationError) {
        lastError = validationError;
        continue;
      }
      onAdd(createPendingCaseFile(file, kind));
      added += 1;
    }

    if (added > 0) onError(null);
    else if (lastError) onError(lastError);
  }

  function handleDragEnter(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    dragDepth.current += 1;
    setIsDragging(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    dragDepth.current -= 1;
    if (dragDepth.current <= 0) {
      dragDepth.current = 0;
      setIsDragging(false);
    }
  }

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        dragDepth.current = 0;
        setIsDragging(false);
        handleFiles(readDroppedFiles(e.dataTransfer));
      }}
      className={cn(
        "border border-dashed px-5 py-8 text-center transition-colors",
        isDragging
          ? "border-[var(--pd-teal)] bg-[#E1F5EE]/40 ring-1 ring-[var(--pd-teal)]/30"
          : "border-[var(--pd-border)] bg-[var(--pd-surface)] hover:border-[var(--pd-teal)]/50"
      )}
    >
      <p className="text-[14px] font-medium text-[var(--pd-navy)]">
        {isDragging ? "Drop the scan here" : "Drop the scan here"}
      </p>
      <p className="text-[12px] text-[var(--pd-slate)] mt-1.5 max-w-md mx-auto leading-relaxed">
        One STL, PLY, or OBJ is required. Photos, PDFs, and CBCT zips can go in this same box — they are optional.
      </p>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mt-4 h-9 px-4 border border-[var(--pd-border)] bg-white text-[13px] text-[var(--pd-navy)] hover:border-[var(--pd-navy)] transition-colors"
      >
        Browse files
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}

export function CaseFileUploadSection({
  requiredKinds,
  recommendedKinds,
  files,
  onAdd,
  onRemove,
  error,
  onError,
}: Props) {
  const recommendedOnly = recommendedKinds.filter((k) => !requiredKinds.includes(k));
  const allowedKinds = [...new Set([...requiredKinds, ...recommendedOnly])];

  const hasScan = files.some((file) => file.kind === "scan");
  const scanRequired = requiredKinds.includes("scan");

  return (
    <div className="mb-6 space-y-3">
      <div>
        <label className={ORDER_LABEL_CLASS}>
          {scanRequired ? "Upload the scan *" : "Photos or files (optional)"}
        </label>
        <p className="text-[12px] text-[var(--pd-slate)] leading-relaxed">
          {scanRequired
            ? "This is the file the lab designs from. Everything else is optional."
            : "Smile photos, a bite note, or a scan if you have one help the setup."}
        </p>
      </div>

      <UnifiedDropZone allowedKinds={allowedKinds} onAdd={onAdd} onError={onError} />

      {scanRequired && !hasScan && (
        <p className="text-[13px] text-[var(--pd-navy)]">Still needed: one scan file (STL, PLY, or OBJ).</p>
      )}

      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((file) => (
            <li
              key={file.id}
              className="flex items-center justify-between gap-3 border border-[var(--pd-border)] bg-white px-3 py-2"
            >
              <span className="min-w-0">
                <span className="block text-[11px] uppercase tracking-wide text-[var(--pd-muted)]">
                  {CASE_FILE_KIND_META[file.kind].label}
                  {file.kind === "scan" && scanRequired ? " · required" : " · optional"}
                </span>
                <span className="block text-[14px] text-[var(--pd-navy)] truncate">{file.fileName}</span>
              </span>
              <button
                type="button"
                onClick={() => onRemove(file.id)}
                className="text-[12px] text-[var(--pd-muted)] hover:text-red-500 shrink-0"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      {recommendedOnly.length > 0 && (
        <p className="text-[12px] text-[var(--pd-muted)] leading-relaxed">
          Optional in the same box: {recommendedOnly.map((kind) => CASE_FILE_KIND_META[kind].label.toLowerCase()).join(", ")}.
        </p>
      )}

      {error && (
        <p className="text-[13px] text-red-700 bg-red-50 border border-red-200 px-3 py-2">{error}</p>
      )}
    </div>
  );
}
