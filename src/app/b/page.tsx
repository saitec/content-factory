import type { Metadata } from "next";
import { Pack } from "@/components/pack/pack";

export const metadata: Metadata = {
  title: { absolute: "Content Factory: a factory for every phone" },
  description: "You made one post. We make the next hundred: posts made, put out and watched for your brand.",
  robots: { index: false },
};

export default function VersionB() {
  return <Pack />;
}
