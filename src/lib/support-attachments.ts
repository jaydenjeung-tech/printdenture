export type SupportAttachment = {
  path: string;
  fileName: string;
};

export const SUPPORT_ATTACHMENT_ACCEPT = ".jpg,.jpeg,.png,.webp,.heic,.heif,.pdf,.stl,.ply,.obj,.zip";
export const SUPPORT_ATTACHMENT_MAX_FILES = 5;
const MAX_BYTES = 25 * 1024 * 1024;

const ALLOWED = new Set(
  SUPPORT_ATTACHMENT_ACCEPT.split(",").map((ext) => ext.trim().replace(/^\./, ""))
);

export function supportAttachmentError(file: File): string | null {
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (!ext || !ALLOWED.has(ext)) {
    return `"${file.name}" must be a photo, PDF, scan, or ZIP.`;
  }
  if (file.size > MAX_BYTES) {
    return `"${file.name}" must be under 25MB.`;
  }
  return null;
}

const FILE_MARKER = /\[\[pd-files:(\[[\s\S]*?\])\]\]\s*$/;

export function embedSupportFiles(text: string, files: SupportAttachment[]): string {
  if (files.length === 0) return text;
  return `${text}\n\n[[pd-files:${JSON.stringify(files)}]]`;
}

export function readSupportMessage(message: string, column: unknown): { text: string; files: SupportAttachment[] } {
  const match = message.match(FILE_MARKER);
  let fromBody: SupportAttachment[] = [];
  if (match) {
    try {
      fromBody = parseSupportAttachments(JSON.parse(match[1]));
    } catch {
      fromBody = [];
    }
  }
  const text = (match ? message.slice(0, match.index) : message).trim();
  const fromColumn = parseSupportAttachments(column);
  return { text, files: fromColumn.length > 0 ? fromColumn : fromBody };
}

export function parseSupportAttachments(value: unknown): SupportAttachment[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((row) => {
    if (!row || typeof row !== "object") return [];
    const item = row as Record<string, unknown>;
    if (typeof item.path !== "string" || typeof item.fileName !== "string") return [];
    if (!item.path || item.path.includes("..") || item.path.startsWith("/")) return [];
    return [{ path: item.path, fileName: item.fileName }];
  });
}
