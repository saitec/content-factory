import type { Metadata } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import "./lunches.css";

/** Inter for text, Inter Tight for the big lines: the same pairing as the reference. */
const sans = Inter({ subsets: ["latin"], weight: ["400", "500"], variable: "--fl-sans" });
const tight = Inter_Tight({ subsets: ["latin"], weight: ["500"], variable: "--fl-tight" });

export const metadata: Metadata = {
  title: { absolute: "4Lunches | Good work starts with better questions" },
  description:
    "4Lunches runs your research from brief to boardroom. Agents do the legwork. People answer in their own voice. Researchers check the work before you see it.",
};

export default function FourLunchesLayout({ children }: LayoutProps<"/4lunches">) {
  return <div className={`fl ${sans.variable} ${tight.variable}`}>{children}</div>;
}
