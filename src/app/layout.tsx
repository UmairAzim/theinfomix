import type { Metadata } from "next";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { metadataBase: new URL(process.env.APP_URL ?? "https://www.theinfomix.com"), title: { default: "TheInfoMix | Information, with context", template: "%s | TheInfoMix" }, description: "International news, guides, technology, travel, and practical context.", icons: { icon: "/icon.svg", shortcut: "/icon.svg", apple: "/icon.svg" }, manifest: "/manifest.webmanifest", openGraph: { type: "website", siteName: "TheInfoMix" }, twitter: { card: "summary_large_image" } };
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locales = await prisma.locale.findMany({ select: { code: true, name: true }, orderBy: { code: "asc" } }).catch(() => [{ code: "en", name: "English" }]);
  return <html lang="en"><body><SiteHeader locales={locales} />{children}<SiteFooter /></body></html>;
}
