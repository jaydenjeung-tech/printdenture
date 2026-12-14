/**
 * Practices without a scanner can mail the physical impression or model.
 * The order notes carry this line so the lab, admin email, and dashboard can see it.
 */
export const MAIL_IN_RECORDS_NOTE =
  "Records by mail: the practice is shipping the physical impression/model to the lab (UPS label from the portal).";

export function isMailInRecordsOrder(notes: string | null | undefined): boolean {
  return typeof notes === "string" && notes.includes("Records by mail:");
}

export const MAIL_IN_LABEL_PATH = "/shipping-label";
