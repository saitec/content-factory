import type { Metadata, Viewport } from "next";
import { Pack } from "@/components/pack/pack";

export const metadata: Metadata = {
  title: { absolute: "Content Factory: content is a compute problem" },
  description: "We pick your niche, build a network of pages around your brand and run it like an RL lab, so more people get curious about you.",
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#0d0b09" };

export default function VersionB() {
  return <Pack />;
}
