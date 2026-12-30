import type { Metadata } from "next";

import { InnerPage } from "@/modules/shopos-squares/inner-page";
import { aboutPage } from "@/modules/shopos-squares/pages";

export const metadata: Metadata = { title: { absolute: "About · ShopOS" }, description: aboutPage.text };

export default function Page() {
  return <InnerPage sheet={aboutPage} />;
}
