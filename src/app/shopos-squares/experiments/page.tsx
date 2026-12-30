import type { Metadata } from "next";

import { opening } from "@/modules/shopos-squares/experiments-list";
import { ExperimentsPage } from "@/modules/shopos-squares/experiments-page";

export const metadata: Metadata = {
  title: { absolute: "Experiments · ShopOS" },
  description: opening.text,
};

export default function Page() {
  return <ExperimentsPage />;
}
