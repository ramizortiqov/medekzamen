import type { Metadata, Viewport } from "next";
import "./globals.css";
import Script from "next/script";
import SwRegister from "@/components/SwRegister";

export const metadata: Metadata = {
  title: { default: "MedEkzamen", template: "%s · MedEkzamen" },
  description: "Экзамены, лекции, практика и видео для студентов-медиков",
  applicationName: "MedEkzamen",
  appleWebApp: { capable: true, title: "MedEkzamen", statusBarStyle: "black-translucent" },
  icons: { icon: "/icon-192.png", apple: "/apple-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f6fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0f1a" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        {children}
        <SwRegister />
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
