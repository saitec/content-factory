import type { Metadata } from "next";

import { Contact } from "@/modules/shopos-squares/contact";
import { contact } from "@/modules/shopos-squares/content";

export const metadata: Metadata = {
  title: { absolute: `${contact.title} · ShopOS` },
  description: contact.text.replaceAll("*", ""),
};

export default function Page() {
  return <Contact />;
}
