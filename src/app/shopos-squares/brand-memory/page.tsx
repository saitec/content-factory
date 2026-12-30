import type { Metadata } from "next";

import { MemoryPage } from "@/modules/shopos-squares/memory-page";
import { start } from "@/modules/shopos-squares/memory-sections";

export const metadata: Metadata = { title: { absolute: "Brand Memory™ · ShopOS" }, description: start.text };

export default function Page() {
  return <MemoryPage />;
}
