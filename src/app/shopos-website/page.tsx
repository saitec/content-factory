import type { Metadata } from 'next';

import { WallHome, wallContent } from '@/modules/shopos-wall';

import { SmoothScroll } from './smooth-scroll';

export const metadata: Metadata = {
  title: { absolute: wallContent.meta.title },
  // A preview of the ShopOS home; shopos.ai is the page to index.
  robots: { index: false, follow: false },
};

export default function ShoposWebsitePage() {
  return (
    <SmoothScroll>
      <WallHome />
    </SmoothScroll>
  );
}
