import type { Metadata } from 'next';

import { About, gridContent } from '@/modules/shopos-grid';

export const metadata: Metadata = {
  title: { absolute: gridContent.about.meta },
  // A preview of the ShopOS site; shopos.ai is the page to index.
  robots: { index: false, follow: false },
};

export default function ShoposAboutPage() {
  return <About />;
}
