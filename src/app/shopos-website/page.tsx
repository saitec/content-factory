import type { Metadata } from 'next';

import { FolioHome, folioContent } from '@/modules/shopos-folio';

import { SmoothScroll } from './smooth-scroll';

export const metadata: Metadata = {
  title: { absolute: folioContent.meta.title },
  // A preview of the ShopOS home; shopos.ai is the page to index.
  robots: { index: false, follow: false },
};

export default function ShoposWebsitePage() {
  return (
    <SmoothScroll>
      <FolioHome />
    </SmoothScroll>
  );
}
