import { Courier_Prime, Inter, Nanum_Pen_Script, Newsreader } from 'next/font/google';

/** Four faces, each with one job: serif lines, clean text, typewriter labels and a pen in blue ink. */
export const fSerif = Newsreader({ subsets: ['latin'], weight: ['400', '500'], style: ['normal', 'italic'], variable: '--font-f-serif', display: 'swap' });
export const fSans = Inter({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-f-sans', display: 'swap' });
export const fMono = Courier_Prime({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-f-mono', display: 'swap' });
export const fPen = Nanum_Pen_Script({ subsets: ['latin'], weight: '400', variable: '--font-f-pen', display: 'swap' });

export const folioFontVariables = [fSerif, fSans, fMono, fPen].map((f) => f.variable).join(' ');
