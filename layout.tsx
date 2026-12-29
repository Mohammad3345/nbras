import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "نبراس | منصتك الذكية للبكالوريا المصرية والثانوية العامة",
    template: "%s | نبراس",
  },
  description:
    "نبراس: كتب وزارة التربية والتعليم، محاضرات مجانية مصنفة حسب المادة والمدرس، مساعد ذكاء اصطناعي للتلخيص وإنشاء الامتحانات، لطلاب تانية بكالوريا وتالتة ثانوي.",
  applicationName: "نبراس",
  keywords: ["نبراس", "البكالوريا المصرية", "تالتة ثانوي", "تانية بكالوريا", "كتب الوزارة", "محاضرات مجانية", "مساعد ذكي"],
  alternates: { canonical: "/" },
  openGraph: {
    title: "نبراس — منارتك نحو التفوّق",
    description: "منصة تعليمية مجانية لطلاب الثانوية المصرية مع مساعد ذكي.",
    locale: "ar_EG",
    type: "website",
    siteName: "نبراس",
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#1e1b6b",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen antialiased">
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
