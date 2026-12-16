import Link from 'next/link';

import { matFontVariables } from '../lib/fonts';
import { Contact } from './Contact';
import { Dock } from './Dock';
import { Hero } from './Hero';
import { Mat } from './Mat';
import { Story } from './Story';
import { Studios } from './Studios';
import { Warehouse } from './Warehouse';
import '../mat.css';

/** The ShopOS home on a blue cutting mat: hello, about, the studios, the Warehouse and how to reach us. */
export function MatHome() {
  return (
    <div className={`mh ${matFontVariables}`}>
      <Mat />
      <Link href="/shopos-website" className="mh-logo" aria-label="ShopOS home">
        <span className="mh-wordmark" />
      </Link>
      <main>
        <Hero />
        <Story />
        <Studios />
        <Warehouse />
        <Contact />
      </main>
      <Dock />
    </div>
  );
}
