import type { Metadata } from "next";

import { Contact } from "@/modules/shopos-squares/contact";
import { letter } from "@/modules/shopos-squares/contact-content";
import { contact } from "@/modules/shopos-squares/content";

export const metadata: Metadata = {
  title: { absolute: `${contact.title} · ShopOS` },
  description: letter.text.replaceAll("*", ""),
};

export default function Page() {
  return <Contact />;
}
