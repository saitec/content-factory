import type { Metadata } from 'next';

import { PaperHome, paperContent } from '@/modules/shopos-paper';

import { SmoothScroll } from './smooth-scroll';

export const metadata: Metadata = {
  title: { absolute: paperContent.meta.title },
  // A preview of the ShopOS home; shopos.ai is the page to index.
  robots: { index: false, follow: false },
};

export default function ShoposWebsitePage() {
  return (
    <SmoothScroll>
      <PaperHome />
    </SmoothScroll>
  );
}
