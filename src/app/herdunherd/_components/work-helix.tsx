"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { DitherHelixCarousel } from "@/components/ui/dither-helix-carousel";
import { featured, thumbOf } from "../_content/projects";
import { BASE } from "./paths";
import { Chips } from "./reveal";

const items = featured.map((p) => ({ image: thumbOf(p), title: `${p.client}: ${p.title}`, logo: p.client }));

/**
 * The featured work as a helix that breaks into pink grain as it turns away. Each client's name is
 * lettered onto its own card, so nothing sits under the helix. The page scroll turns it (the section
 * pins while it does), and clicking the card at the front opens that case study.
 */
export function WorkHelix() {
  const root = useRef<HTMLElement>(null);
  const drive = useRef<number | null>(0);
  const router = useRouter();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onScroll = () => {
      const box = el.getBoundingClientRect();
      const run = Math.max(1, box.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -box.top / run));
      drive.current = p * (items.length - 1);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={root} className="work-helix" aria-labelledby="hu-work">
      <div className="wh-stage">
        <DitherHelixCarousel
          items={items}
          caption={false}
          drive={drive}
          accent="rgb(232 62 156)"
          cardRatio={1.6}
          cell={6}
          onOpen={(i) => router.push(`${BASE}/work/${featured[i]!.slug}`)}
          className="wh-helix"
        />
        <div className="wh-head">
          <p className="kicker mono">Selected work</p>
          <Chips
            as="h2"
            id="hu-work"
            size="lg"
            label="The one, every time."
            words={["The", "one,", { t: "every", tone: "pink" }, { t: "time.", tone: "pink" }]}
          />
        </div>
        <Link href={`${BASE}/work`} className="wh-all talk-link mono">
          All work →
        </Link>
      </div>
    </section>
  );
}
