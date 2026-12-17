import { Manrope, Tinos } from "next/font/google";

/** The face of the ShopOS site, after the Wearhouse sign-in. */
export const manrope = Manrope({ subsets: ["latin"], variable: "--sg-font" });

/**
 * A plain Times, after Immersive Garden's PSTimes: the hero headline and the story's Roman
 * numerals. Small text beside it is Helvetica Neue from the system (--sans in grid.css).
 */
export const serif = Tinos({
  subsets: ["latin"],
  weight: "400",
  variable: "--sg-serif",
});
