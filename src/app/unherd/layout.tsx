import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist_Mono, Instrument_Serif, Inter } from "next/font/google";
import { brand } from "./_brand";
import "./unherd.css";

/**
 * Bricolage Grotesque for the wordmark and headlines (heavy, at its display optical size), Instrument Serif
 * italic for the odd word set apart, Inter for copy, Geist Mono for the small labels.
 */
const head = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz", "wdth"], variable: "--un-head" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["italic"], variable: "--un-serif" });
const body = Inter({ subsets: ["latin"], variable: "--un-body" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--un-mono" });

export const metadata: Metadata = {
  title: { absolute: `${brand.name}: a creative agency that never forgets` },
  description: `${brand.name} is a creative agency with an elephant's memory. We make the big, slightly wild stuff people remember. By invite only.`,
};

/** The elephant site: one page in the spirit of hape.io, with its own type and chrome. */
export default function UnherdLayout({ children }: LayoutProps<"/unherd">) {
  return <div className={`un ${head.variable} ${serif.variable} ${body.variable} ${mono.variable}`}>{children}</div>;
}
