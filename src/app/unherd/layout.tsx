import type { Metadata } from "next";
import { Anybody } from "next/font/google";
import { brand } from "./_brand";
import { Chrome } from "./_components/chrome";
import { Smooth } from "./_components/smooth";
import "./unherd.css";

/**
 * Two families. Headlines, the manifesto and the menu are Anybody, set wide (its width axis; the stylesheet
 * asks for 126%); hape.io sets its headlines in Integral CF, which is a paid font, and this is the free wide
 * one picked from five tried. Buttons, the form, the footer and other small text are Geist, which the root
 * layout already loads (--font-geist-sans): the wide face is hard to read small.
 */
const type = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--un-type" });

export const metadata: Metadata = {
  title: { absolute: `${brand.name}: a creative agency that never forgets` },
  description: `${brand.name} is a creative agency with an elephant's memory. We make the big, slightly wild stuff people remember.`,
};

/** The elephant site, in the spirit of hape.io: its own type and chrome round every page. */
export default function UnherdLayout({ children }: LayoutProps<"/unherd">) {
  return (
    <div className={`un ${type.variable}`}>
      <Smooth />
      <Chrome />
      {children}
    </div>
  );
}
