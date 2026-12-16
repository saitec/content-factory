import { Hanken_Grotesk, IBM_Plex_Mono, Newsreader } from 'next/font/google';

/** A light serif for the lines on the wall, a plain grotesk for the rest, and a mono for the sampler's counter. */
export const wSerif = Newsreader({ subsets: ['latin'], weight: ['300', '400'], style: ['normal', 'italic'], variable: '--font-w-serif', display: 'swap' });
export const wSans = Hanken_Grotesk({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-w-sans', display: 'swap' });
export const wMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400'], variable: '--font-w-mono', display: 'swap' });

export const wallFontVariables = [wSerif, wSans, wMono].map((f) => f.variable).join(' ');
