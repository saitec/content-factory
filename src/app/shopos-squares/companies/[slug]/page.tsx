import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CompanyPage } from "@/modules/shopos-squares/company-page";
import { companyPage, companySlugs } from "@/modules/shopos-squares/company-pages";

// Every slug is prerendered, so a blocking navigation serves a static page.
export const instant = false;

export function generateStaticParams() {
  return companySlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/shopos-squares/companies/[slug]">): Promise<Metadata> {
  const found = companyPage((await params).slug);
  return found ? { title: { absolute: `${found.company.title} · ShopOS` }, description: found.company.does } : {};
}

export default async function Page({ params }: PageProps<"/shopos-squares/companies/[slug]">) {
  const { slug } = await params;
  const found = companyPage(slug);
  if (!found) notFound();
  return <CompanyPage key={slug} page={found} />;
}
