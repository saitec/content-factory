import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { brand } from "./_brand";
import { Chrome, Footer } from "./_components/chrome";
import { Smooth } from "./_components/smooth";
import "./unherd.css";

/**
 * One family for everything, numerals and small labels included: Montserrat, set black and uppercase for
 * headlines. hape.io sets its headlines in Integral CF, which is a paid font; Montserrat Black is the
 * closest free match. With a licence, swapping it in is a change to this line.
 */
const type = Montserrat({ subsets: ["latin"], variable: "--un-type" });

export const metadata: Metadata = {
  title: { absolute: `${brand.name}: a creative agency that never forgets` },
  description: `${brand.name} is a creative agency with an elephant's memory. We make the big, slightly wild stuff people remember.`,
};

/** The elephant site, in the spirit of hape.io: its own type, chrome and three worlds (red, black, white). */
export default function UnherdLayout({ children }: LayoutProps<"/unherd">) {
  return (
    <div className={`un ${type.variable}`} data-theme="red">
      <Smooth />
      <Chrome />
      {children}
      <Footer />
    </div>
  );
}
