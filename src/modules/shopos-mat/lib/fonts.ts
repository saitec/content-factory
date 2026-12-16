import { Geist_Pixel, Nanum_Pen_Script, Nunito } from 'next/font/google';

/**
 * The three faces, as on the reference: a rounded sans for everything said
 * (SF Rounded on Apple devices through `ui-rounded`, Nunito elsewhere), a
 * pixel face for labels and the nav, and a pen for notes in the margin.
 */
export const matRound = Nunito({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-mat-round', display: 'swap' });
export const matPixel = Geist_Pixel({ subsets: ['latin'], weight: '400', variable: '--font-mat-pixel', display: 'swap' });
export const matPen = Nanum_Pen_Script({ subsets: ['latin'], weight: '400', variable: '--font-mat-pen', display: 'swap' });

export const matFontVariables = [matRound, matPixel, matPen].map((f) => f.variable).join(' ');
