import type { Metadata } from 'next';

import { MatHome, matContent } from '@/modules/shopos-mat';

import { SmoothScroll } from './smooth-scroll';

export const metadata: Metadata = {
  title: { absolute: matContent.meta.title },
  // A preview of the ShopOS home; shopos.ai is the page to index.
  robots: { index: false, follow: false },
};

export default function ShoposWebsitePage() {
  return (
    <SmoothScroll>
      <MatHome />
    </SmoothScroll>
  );
}
