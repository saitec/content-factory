import { Instrument_Serif, Manrope } from "next/font/google";

/** The face of the ShopOS site, after the Wearhouse sign-in. */
export const manrope = Manrope({ subsets: ["latin"], variable: "--sg-font" });

/** Only for the story's Roman numerals, so I, II, III read as numerals and not bars. */
export const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--sg-serif",
});
