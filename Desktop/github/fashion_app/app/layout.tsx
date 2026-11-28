import type { Metadata, Viewport } from "next";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import InstallPrompt from "@/components/InstallPrompt";
import OnboardingModal from "@/components/OnboardingModal";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import ServiceWorkerRegistrar from "@/components/ServiceWorkerRegistrar";
import JsonLd from "@/components/JsonLd";
import ExitIntentModal from "@/components/ExitIntentModal";

export const metadata: Metadata = {
  title: { default: "STYLSCORE — AIファッション採点", template: "%s — STYLSCORE" },
  description: "写真1枚でAIがコーデを100点満点で採点。バランス・色彩・トレンド・着こなし・TPOの5軸でプロ目線のスタイルアドバイスとブランド提案。無料で今すぐ試せる。",
  keywords: ["ファッション採点", "AIスタイリスト", "コーデ診断", "スタイルスコア", "ファッション分析", "コーディネート採点", "AI fashion", "OOTD"],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "STYLSCORE",
  },
  openGraph: {
    title: "STYLSCORE — AIファッション採点",
    description: "写真1枚でコーデ診断。AIがスタイルを100点満点でスコアリング。無料で今すぐ試せる。",
    type: "website",
    siteName: "STYLSCORE",
    locale: "ja_JP",
  },
  twitter: {
    card: "summary_large_image",
    title: "STYLSCORE — AIファッション採点",
    description: "写真1枚でコーデ診断。AIがスタイルを100点満点でスコアリング。",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <JsonLd />
      </head>
      <body>
        <GoogleAnalytics />
        {children}
        <BottomNav />
        <InstallPrompt />
        <OnboardingModal />
        <ServiceWorkerRegistrar />
        <ExitIntentModal />
      </body>
    </html>
  );
}
