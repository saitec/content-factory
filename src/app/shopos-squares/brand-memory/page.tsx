import type { Metadata } from "next";

import { InnerPage } from "@/modules/shopos-squares/inner-page";
import { memoryPage } from "@/modules/shopos-squares/pages";

export const metadata: Metadata = { title: { absolute: "Brand Memory™ · ShopOS" }, description: memoryPage.text };

export default function Page() {
  return <InnerPage sheet={memoryPage} />;
}
