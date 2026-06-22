import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dev-Visualizer — Developer Intelligence Platform",
  description:
    "Enterprise-grade GitHub analytics: global rankings, commit history, repo impact scores, and AI-powered career insights.",
  keywords: ["github analytics", "developer dashboard", "code metrics", "open source intelligence"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased" style={{ background: "var(--bg-base)", minHeight: "100vh" }}>
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
