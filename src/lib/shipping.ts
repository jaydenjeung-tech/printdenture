/** Label used across marketing, checkout, and order summary. */
export const SHIPPING_CARRIER = "UPS";
export const SHIPPING_SERVICE = "2nd Day Air";
export const SHIPPING_FLAT_RATE = 12;
export const SHIPPING_LABEL = `${SHIPPING_CARRIER} ${SHIPPING_SERVICE}`;

/** Inbound case labels ship to the lab. The lab UPS account is billed. */
export const LAB_SHIP_TO = {
  name: "PrintDenture",
  attention: "Receiving",
  phone: "8773884362",
  address: "1097 N Batavia St",
  city: "Orange",
  state: "CA",
  zip: "92867",
} as const;
