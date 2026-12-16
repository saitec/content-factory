import { Kalam, Newsreader } from 'next/font/google';
import localFont from 'next/font/local';

/** Newsreader says everything; a book serif keeps the page human. SIL OFL. */
export const spSerif = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  variable: '--font-sp-serif',
  display: 'swap',
});

/** Kalam (Indian Type Foundry) for the notes scribbled beside the doodles. SIL OFL. */
export const spHand = Kalam({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-sp-hand',
  display: 'swap',
});

/** Instrument Sans for small labels: the nav and the studio lines. SIL OFL. */
export const spSans = localFont({
  src: '../../glass-home/fonts/InstrumentSans-latin.woff2',
  variable: '--font-sp-sans',
  display: 'swap',
  weight: '400 700',
});

export const spFontVariables = [spSerif, spHand, spSans].map((f) => f.variable).join(' ');
