import { Orbitron } from "next/font/google";

/**
 * The headline face, always at its heaviest: titles and numbers. Everything you read, and every button, is Outfit.
 *
 * Comesa is the font we want here, but the copy on befonts.com is for personal use only. Once its
 * web licence is bought (timelesstype.co), put the file next to this one and swap these lines for:
 *   import localFont from "next/font/local";
 *   export const titleFont = localFont({ src: "./comesa.woff2", weight: "900", variable: "--font-title" });
 */
export const titleFont = Orbitron({ weight: "900", variable: "--font-title", subsets: ["latin"] });
