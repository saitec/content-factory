import { Fredoka, Manrope } from "next/font/google";

/** Headlines are Fredoka, round like the felt logos; everything else is Manrope. */
const head = Fredoka({ subsets: ["latin"], variable: "--sg-head" });
const sans = Manrope({ subsets: ["latin"], variable: "--sg-font" });

/** The classes that make both faces known to a page. */
export const fonts = `${head.variable} ${sans.variable}`;
