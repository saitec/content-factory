import type { Metadata } from "next";

import { allWork } from "@/modules/shopos-squares/all-work";
import { WorkPage } from "@/modules/shopos-squares/work-page";

export const metadata: Metadata = { title: { absolute: "Work · ShopOS" }, description: allWork.text };

export default function Page() {
  return <WorkPage />;
}
