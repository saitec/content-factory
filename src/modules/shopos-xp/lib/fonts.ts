import { Hanken_Grotesk, Newsreader } from 'next/font/google';

/**
 * Stand-ins for the reference's two faces: Newsreader's thin cuts for Canela Text,
 * Hanken Grotesk for Roobert.
 */
export const xpSerif = Newsreader({
  subsets: ['latin'],
  weight: ['200', '300', '400'],
  style: ['normal', 'italic'],
  variable: '--font-xp-serif',
  display: 'swap',
});
export const xpSans = Hanken_Grotesk({ subsets: ['latin'], weight: ['300', '400', '500'], variable: '--font-xp-sans', display: 'swap' });

export const xpFontVariables = [xpSerif.variable, xpSans.variable].join(' ');
