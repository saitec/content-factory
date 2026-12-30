import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { caseStudy, slugs } from "@/modules/shopos-squares/cases";
import { InnerPage } from "@/modules/shopos-squares/inner-page";

// Every slug is prerendered, so a blocking navigation serves a static page.
export const instant = false;

export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/shopos-squares/work/[slug]">): Promise<Metadata> {
  const found = caseStudy((await params).slug);
  return found ? { title: { absolute: `${found.called} · ShopOS` }, description: found.text } : {};
}

export default async function Page({ params }: PageProps<"/shopos-squares/work/[slug]">) {
  const { slug } = await params;
  const found = caseStudy(slug);
  if (!found) notFound();
  return <InnerPage key={slug} sheet={found} />;
}
