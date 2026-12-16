import type { Metadata } from "next";
import { Archivo, Geist_Mono, Inter } from "next/font/google";
import { brand } from "./_brand";
import "./unherd.css";

/** Archivo stretched wide and heavy for the headlines, Inter for copy, Geist Mono for the small labels. */
const head = Archivo({ subsets: ["latin"], axes: ["wdth"], weight: "variable", variable: "--un-head" });
const body = Inter({ subsets: ["latin"], variable: "--un-body" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--un-mono" });

export const metadata: Metadata = {
  title: { absolute: `${brand.name}: coming soon` },
  description: `${brand.name} is a creative studio for brands that refuse to blend in. Coming soon, by invite only.`,
};

/** The elephant site: one page in the spirit of hape.io, with its own type and chrome. */
export default function UnherdLayout({ children }: LayoutProps<"/unherd">) {
  return <div className={`un ${head.variable} ${body.variable} ${mono.variable}`}>{children}</div>;
}
