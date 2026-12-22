import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { BottomNav } from "@/components/bottom-nav";
import { PwaRegister } from "@/components/pwa";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TrouveTaprod",
  description: "Découvre, écoute et achète des instrumentales directement auprès des beatmakers.",
  applicationName: "TrouveTaprod",
  appleWebApp: { capable: true, title: "TrouveTaprod", statusBarStyle: "black-translucent" },
  icons: {
    icon: [{ url: "/icons/favicon.svg", type: "image/svg+xml" }, { url: "/favicon.ico", sizes: "any" }, { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = { themeColor: "#0b0614", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-fx="full" className={`${inter.variable} dark antialiased`}>
      <body className="bg-background text-foreground">
        <main className="mx-auto min-h-dvh w-full max-w-md pb-[calc(3.5rem+env(safe-area-inset-bottom))]">{children}</main>
        <BottomNav />
        <PwaRegister />
      </body>
    </html>
  );
}
