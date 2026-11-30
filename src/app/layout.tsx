import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const display = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ice Cream Safa — آيس كريم صفا | Makkah",
  icons: { icon: "/safa-logo.jpg", apple: "/safa-logo.jpg" },
  description:
    "Ice Cream Safa in Al Nuzha, Makkah — soft-serve cones, chocolate cones, plates, cups, sharing boxes, mini cups, fresh juice and a special menu. Everything 10 SAR. Order on WhatsApp.",
  keywords: ["ice cream", "Makkah", "Al Nuzha", "آيس كريم صفا", "soft serve", "Ice Cream Safa"],
  openGraph: {
    title: "Ice Cream Safa — آيس كريم صفا | Makkah",
    description:
      "Soft-serve cones, colourful cups, sharing boxes & fresh juice — everything 10 SAR. Order on WhatsApp.",
    images: ["/photos/box-neon-shop.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
