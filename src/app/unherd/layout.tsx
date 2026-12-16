import type { Metadata } from "next";
import { Anybody, Encode_Sans_Expanded, Lexend_Giga, Mona_Sans, Unbounded } from "next/font/google";
import { brand } from "./_brand";
import { Chrome } from "./_components/chrome";
import { Smooth } from "./_components/smooth";
import "./unherd.css";

/**
 * One family for everything, numerals and small labels included. hape.io sets its headlines in Integral CF,
 * which is a paid font, so a free wide one stands in.
 *
 * TEMPORARY: five wide families are on trial (see the picker in chrome.tsx; data-type on .un chooses one, the
 * stylesheet maps it to --f). Unbounded is the one liked so far; the others are as wide but more even in
 * their letter shapes. Once one is picked the rest go.
 */
const unbounded = Unbounded({ subsets: ["latin"], variable: "--un-type" });
const mona = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--un-type-2", preload: false });
const lexend = Lexend_Giga({ subsets: ["latin"], variable: "--un-type-3", preload: false });
const encode = Encode_Sans_Expanded({ subsets: ["latin"], weight: ["500", "600", "700", "800", "900"], variable: "--un-type-4", preload: false });
const anybody = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--un-type-5", preload: false });
const types = [unbounded, mona, lexend, encode, anybody].map((t) => t.variable).join(" ");

export const metadata: Metadata = {
  title: { absolute: `${brand.name}: a creative agency that never forgets` },
  description: `${brand.name} is a creative agency with an elephant's memory. We make the big, slightly wild stuff people remember.`,
};

/** The elephant site, in the spirit of hape.io: its own type and chrome round every page. */
export default function UnherdLayout({ children }: LayoutProps<"/unherd">) {
  return (
    <div className={`un ${types}`} data-type="unbounded">
      <Smooth />
      <Chrome />
      {children}
    </div>
  );
}
