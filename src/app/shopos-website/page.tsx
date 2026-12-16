import type { Metadata } from 'next';

import { XpHome, xpContent } from '@/modules/shopos-xp';

import { SmoothScroll } from './smooth-scroll';

export const metadata: Metadata = {
  title: { absolute: xpContent.meta.title },
  // A preview of the ShopOS home; shopos.ai is the page to index.
  robots: { index: false, follow: false },
};

export default function ShoposWebsitePage() {
  return (
    <SmoothScroll>
      <XpHome />
    </SmoothScroll>
  );
}
