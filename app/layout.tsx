import type { Metadata, Viewport } from "next"

import { PwaRegister } from "@/components/pwa-register"

import "./globals.css"

export const metadata: Metadata = {
  title: {
    default: "RJ Ramautar",
    template: "%s · RJ Ramautar",
  },
  description:
    "RJ Ramautar, IT project manager in Fort Lauderdale. Laly Agency, Fort Lauderdale High School, and a private desk behind the lock.",
  applicationName: "RJ Lab Command Center",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "RJ Lab",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    title: "RJ Ramautar",
    description: "Fort Lauderdale. Laly Agency, Fort Lauderdale High School, and the private desk.",
    url: "https://rjlab.app",
    siteName: "RJ Ramautar",
    type: "website",
  },
}

export const viewport: Viewport = {
  themeColor: "#f5f5f7",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-dvh bg-background text-foreground">
        {children}
        <PwaRegister />
      </body>
    </html>
  )
}
