import type { Metadata } from "next";
import { Mona_Sans, Newsreader, Outfit } from "next/font/google";

import { hero, meta } from "@/modules/shopos-squares/content";

const sans = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-squares" });
const serif = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-squares-serif" });
const text = Outfit({ subsets: ["latin"], variable: "--font-squares-text" });

export const metadata: Metadata = {
  title: { absolute: meta.title },
  description: hero.text.replaceAll("*", ""),
  // A design trial, not the live ShopOS site.
  robots: { index: false, follow: false },
};

export default function ShopOSSquaresLayout({ children }: LayoutProps<"/shopos-squares">) {
  return (
    <div id="top" className={`${sans.variable} ${serif.variable} ${text.variable}`}>
      {children}
    </div>
  );
}
