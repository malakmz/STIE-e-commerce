import type React from "react";
import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "@/styles/globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dm-sans",
});

export const metadata: Metadata = {
  title: "STIE - Société Tunisienne d'Impression & d'Emballage",
  description:
    "Professional printing and packaging services in Tunisia. Quality solutions for all your printing and packaging needs.",
  generator: "v0.app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dmSans.variable} antialiased`}>
      <head>
        <style>{`
html {
  font-family: ${dmSans.style.fontFamily};
  --font-sans: var(--font-dm-sans);
}
        `}</style>
      </head>
      <body className="font-sans">{children}</body>
    </html>
  );
}
