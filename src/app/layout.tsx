import type React from "react"
import type { Metadata } from "next"
import { DM_Sans } from "next/font/google"
import "@/styles/globals.css"

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dm-sans",
})

export const metadata: Metadata = {
  title: "STIE - Société Tunisienne d’Impression & d’Emballage",
  description:
    "Services professionnels d’impression et d’emballage en Tunisie. Des solutions de qualité pour tous vos besoins d’impression et d’emballage.",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className={`${dmSans.variable} antialiased`}>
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
  )
}
