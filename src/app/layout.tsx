import type { Metadata } from "next";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { metadataBase: new URL(process.env.APP_URL ?? "https://theinfomix.com"), title: { default: "TheInfoMix | Information, with context", template: "%s | TheInfoMix" }, description: "International news, guides, technology, travel, and practical context.", openGraph: { type: "website", siteName: "TheInfoMix" }, twitter: { card: "summary_large_image" } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SiteHeader />{children}<SiteFooter /></body></html>;
}
