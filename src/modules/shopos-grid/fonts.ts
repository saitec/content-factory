import { Instrument_Sans } from "next/font/google";

/**
 * One family for the whole site: Instrument Sans, a little narrow and sharply drawn. Headlines are
 * its semibold set tight; everything else its regular and medium.
 */
export const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--sg-font",
});
