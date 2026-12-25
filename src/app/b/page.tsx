import type { Metadata, Viewport } from "next";
import { Pack } from "@/components/pack/pack";

export const metadata: Metadata = {
  title: { absolute: "Content Factory: a factory for every phone" },
  description: "You made one post. We make the next hundred: posts made, put out and watched for your brand.",
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#0d0b09" };

export default function VersionB() {
  return <Pack />;
}
