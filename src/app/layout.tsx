import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://the-hot-seat-eight.vercel.app"),
  title: "The Hot Seat — Grounded PM & AI PM Interview Gauntlet",
  description:
    "Step into the interview chair. Make high-stakes PM & AI PM calls under pressure, survive real-time VP pushback, and unlock timestamped YouTube receipts from The Growth Podcast.",
  openGraph: {
    type: "website",
    url: "/",
    title: "The Hot Seat — Grounded PM & AI PM Interview Gauntlet",
    description:
      "Time-gated PM & AI PM simulator with sealed hiring rubrics, live VP pushback, seniority signals, and timestamped Growth Podcast receipts.",
    images: [
      {
        url: "/assets/og-cover.png",
        width: 1200,
        height: 630,
        alt: "The Hot Seat — Step into the chair. Survive the pushback.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Hot Seat — Grounded PM & AI PM Interview Gauntlet",
    description:
      "90s product calls, 45s VP interruptions, sealed rubrics, and timestamped YouTube receipts from The Growth Podcast.",
    images: ["/assets/og-cover.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
