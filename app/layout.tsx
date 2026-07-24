import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "https";
  const origin = host ? protocol + "://" + host : "http://localhost:3000";
  return {
    title: "Service Operations Platform | P&P Technology Studio",
    description: "A focused command center for service requests, work orders, ownership, SLAs, and client outcomes.",
    icons: { icon: "/favicon.png", shortcut: "/favicon.png" },
    openGraph: {
      title: "Service Operations Platform | P&P Technology Studio",
      description: "A functional operations-management demonstration using clearly labeled sample data.",
      type: "website",
      images: [{ url: origin + "/og.png", width: 1744, height: 908, alt: "Service Operations Platform dashboard preview" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Service Operations Platform | P&P Technology Studio",
      description: "A functional operations-management demonstration using clearly labeled sample data.",
      images: [origin + "/og.png"],
    },
  };
}

export const viewport: Viewport = { themeColor: "#07111f", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={geistSans.variable + " " + geistMono.variable}>{children}</body></html>;
}
