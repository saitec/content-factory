import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { sides } from "@/modules/shopos-squares/content";
import { ForAgencies } from "@/modules/shopos-squares/for-agencies";
import { ForBrands } from "@/modules/shopos-squares/for-brands";

// Both are prerendered, so a blocking navigation serves a static page.
export const instant = false;

export function generateStaticParams() {
  return sides.map(({ id }) => ({ side: id }));
}

export async function generateMetadata({ params }: PageProps<"/shopos-squares/work-with-us/[side]">): Promise<Metadata> {
  const { side } = await params;
  const found = sides.find(({ id }) => id === side);
  return found ? { title: { absolute: `${found.label} · ShopOS` }, description: found.text.replaceAll("*", "") } : {};
}

export default async function Page({ params }: PageProps<"/shopos-squares/work-with-us/[side]">) {
  const { side } = await params;
  const found = sides.find(({ id }) => id === side);
  if (!found) notFound();
  return found.id === "brands" ? <ForBrands /> : <ForAgencies />;
}
