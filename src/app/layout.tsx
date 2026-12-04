import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Hot Seat — Grounded PM & AI PM Interview Gauntlet",
  description:
    "Step into high-stakes PM & AI PM interview and executive-review rooms. Face real-time VP pushback, get graded against timestamped hiring-manager rubrics from The Growth Podcast, and watch the exact YouTube receipt.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
