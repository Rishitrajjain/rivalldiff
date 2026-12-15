import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RivalDiff — Zero-Noise Competitor Pricing & Positioning Monitor",
  description:
    "Track competitor pricing tiers, packaging moves, and headline shifts without noisy pixel alerts. Built for B2B SaaS founders and marketing agencies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
        {children}
      </body>
    </html>
  );
}
