import type { Metadata } from "next";

import { sides, together } from "@/modules/shopos-squares/content";
import { WorkWithUs } from "@/modules/shopos-squares/work-with-us";

export const metadata: Metadata = {
  title: { absolute: `${together.label} · ShopOS` },
  description: sides[0].text.replaceAll("*", ""),
};

export default function Page() {
  return <WorkWithUs />;
}
