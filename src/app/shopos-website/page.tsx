import type { Metadata } from 'next';

import { GridHome, gridContent } from '@/modules/shopos-grid';

import { SmoothScroll } from './smooth-scroll';

export const metadata: Metadata = {
  title: { absolute: gridContent.meta.title },
  // A preview of the ShopOS home; shopos.ai is the page to index.
  robots: { index: false, follow: false },
};

export default function ShoposWebsitePage() {
  return (
    <SmoothScroll>
      <GridHome />
    </SmoothScroll>
  );
}
