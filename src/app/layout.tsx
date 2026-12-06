import "@mantine/core/styles.css";
import "./globals.css";

import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import type { Metadata } from "next";
import { Open_Sans, Poppins } from "next/font/google";
import { Providers } from "./providers";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Wedding Planner — Nikah tetap chill, semua ke-track",
  description:
    "Checklist, budget, vendor, tamu, sampai barang bawaan hari H. Semua di satu tempat, enak dibuka di HP.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" {...mantineHtmlProps} className={`${poppins.variable} ${openSans.variable} h-full antialiased`}>
      <head>
        <ColorSchemeScript defaultColorScheme="light" />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
