import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./auth.css";
import { LegacyAuthStorageCleanup } from "@/components/auth/LegacyAuthStorageCleanup";
import { NotificationProvider } from "@/components/ui/Notifications";

const openSauce = localFont({
  display: "swap",
  src: [
    {
      path: "../public/fonts/OpenSauceTwo-Regular.ttf",
      style: "normal",
      weight: "400",
    },
    {
      path: "../public/fonts/OpenSauceTwo-Medium.ttf",
      style: "normal",
      weight: "500",
    },
    {
      path: "../public/fonts/OpenSauceTwo-SemiBold.ttf",
      style: "normal",
      weight: "600",
    },
    {
      path: "../public/fonts/OpenSauceTwo-Bold.ttf",
      style: "normal",
      weight: "700",
    },
    {
      path: "../public/fonts/OpenSauceTwo-Italic.ttf",
      style: "italic",
      weight: "400",
    },
    {
      path: "../public/fonts/OpenSauceTwo-MediumItalic.ttf",
      style: "italic",
      weight: "500",
    },
  ],
  variable: "--font-open-sauce",
});

const openSauceSans = localFont({
  display: "swap",
  src: [
    { path: "../public/marketing-landing/fonts/oss-600.woff2", weight: "600" },
    { path: "../public/marketing-landing/fonts/oss-700.woff2", weight: "700" },
  ],
  variable: "--font-open-sauce-sans",
});

export const metadata: Metadata = {
  title: "SPnovate",
  description: "SPnovate sign-up experience",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${openSauce.variable} ${openSauceSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-brand-surface text-brand-ink">
        <NotificationProvider>
          <LegacyAuthStorageCleanup />
          {children}
        </NotificationProvider>
      </body>
    </html>
  );
}

