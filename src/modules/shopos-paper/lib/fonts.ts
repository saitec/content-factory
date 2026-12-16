import { Crimson_Pro, Inter } from 'next/font/google';

/**
 * Two faces, as Little Plains uses two (Jjannon Display and Söhne): a light
 * old-style serif for everything said, and a light grotesk for small things.
 * Crimson Pro and Inter are the free stand-ins. Both SIL OFL.
 */
export const spSerif = Crimson_Pro({
  subsets: ['latin'],
  weight: ['300', '400'],
  style: ['normal', 'italic'],
  variable: '--font-sp-serif',
  display: 'swap',
});

export const spSans = Inter({
  subsets: ['latin'],
  weight: ['300', '400'],
  variable: '--font-sp-sans',
  display: 'swap',
});

export const spFontVariables = [spSerif, spSans].map((f) => f.variable).join(' ');
