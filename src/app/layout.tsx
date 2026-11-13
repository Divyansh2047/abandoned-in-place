import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const displayFont = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const labelFont = IBM_Plex_Mono({
  variable: "--font-label",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Abandoned in Place — Stories of NASA's Discarded Equipment",
  description:
    "An interactive storytelling archive of the equipment NASA left behind: on the Moon, in orbit, in museums, and beyond the stars. NASA Space Apps Challenge 2026.",
  keywords: [
    "NASA",
    "Space Apps Challenge 2026",
    "discarded equipment",
    "space debris",
    "storytelling",
    "Apollo",
    "space heritage",
  ],
  authors: [{ name: "Team Abandoned in Place — NASA Space Apps 2026" }],
  openGraph: {
    title: "Abandoned in Place — Stories of NASA's Discarded Equipment",
    description:
      "A museum of everything NASA left behind: lunar landers, lost gloves, tool bags, falling stations, and messages to the stars.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Abandoned in Place — NASA's Discarded Equipment",
    description:
      "A museum of everything NASA left behind — told through real NASA imagery and data.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${displayFont.variable} ${labelFont.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
