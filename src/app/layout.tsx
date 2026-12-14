import type { Metadata } from "next";
import { DESIGN_REVISION_PRICE } from "@/lib/products/denture-design";
import { SHIPPING_FLAT_RATE } from "@/lib/shipping";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PrintDenture — Try-in on visit 2",
  description:
    `Chairside records, then a printed try-in. The design and one revision are included. Another revision is $${DESIGN_REVISION_PRICE} plus $${SHIPPING_FLAT_RATE} one-way shipping, and a third visit.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[var(--pd-bg)] text-[var(--pd-navy)] font-sans">
        {children}
      </body>
    </html>
  );
}
