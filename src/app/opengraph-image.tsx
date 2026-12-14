import { ImageResponse } from "next/og";
import { FULL_DENTURE_PRICE_PER_ARCH } from "@/lib/products/arch-pricing";

export const alt = "PrintDenture: printed full dentures in 2 visits with the JB Tray";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NAVY = "#0B2545";
const TEAL = "#0F6E56";

export default function OpengraphImage() {
  const chips = [
    `$${FULL_DENTURE_PRICE_PER_ARCH} per arch`,
    "Printed try-in included",
    "2 visits",
    "First case 50% off",
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#F7FAF9",
          color: NAVY,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, fontWeight: 700, color: TEAL, letterSpacing: 1 }}>
          PRINTDENTURE
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 68, fontWeight: 700, lineHeight: 1.08, letterSpacing: -2 }}>
            Impression and bite in one tray.
          </div>
          <div style={{ display: "flex", fontSize: 68, fontWeight: 700, lineHeight: 1.08, letterSpacing: -2, color: TEAL }}>
            No wax rim. Two visits.
          </div>
        </div>
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
          {chips.map((chip) => (
            <div
              key={chip}
              style={{
                display: "flex",
                padding: "14px 24px",
                fontSize: 28,
                fontWeight: 600,
                border: `2px solid ${NAVY}`,
                background: "white",
              }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
