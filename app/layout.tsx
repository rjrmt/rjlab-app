import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"

import { PwaRegister } from "@/components/pwa-register"

import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: "RJ Lab Command Center",
    template: "%s · RJ Lab",
  },
  description: "Public telemetry for RJ Lab in Fort Lauderdale, and the private command center for the bedroom Surface.",
  applicationName: "RJ Lab Command Center",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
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
    title: "RJ Lab Command Center",
    description: "Fort Lauderdale telemetry, weather, and the lab arcade.",
    url: "https://rjlab.app",
    siteName: "RJ Lab",
    type: "website",
  },
}

export const viewport: Viewport = {
  themeColor: "#07090f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}>
      <body className="min-h-dvh bg-background text-foreground">
        {children}
        <PwaRegister />
      </body>
    </html>
  )
}
