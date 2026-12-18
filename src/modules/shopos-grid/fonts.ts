import { Inter_Tight, Rubik } from "next/font/google";

/** All normal text, from the small notes to the manifesto: Inter Tight, as emblematica.agency sets it. */
export const sans = Inter_Tight({ subsets: ["latin"], variable: "--sg-font" });

/**
 * Every headline, at its heaviest: Rubik, chosen from free stand-ins for Cobbler (which is
 * paid-only).
 */
export const display = Rubik({
  subsets: ["latin"],
  variable: "--sg-display",
});
