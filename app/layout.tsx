import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Crumb & Coin — Restaurant Loyalty",
  description: "A cozy loyalty program for restaurants. Scan, earn, enjoy.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen grainy-bg">{children}</body>
    </html>
  );
}
