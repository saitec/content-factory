import type { Metadata } from "next";
import Image from "next/image";
import { Foot } from "@/components/factory/foot";
import { Climb } from "@/components/factory/climb";
import { Clip } from "@/components/factory/clip";
import { Close } from "@/components/factory/close";
import s from "@/components/factory/factory.module.css";
import { Header } from "@/components/factory/header";
import { Floor } from "@/components/factory/floor";
import { Headline } from "@/components/factory/headline";
import { Hero } from "@/components/factory/hero";
import { byId, campaigns, RATIO, signals } from "@/components/factory/pieces";
import { Stage } from "@/components/factory/stage";
import { Stats } from "@/components/factory/stats";
import { Wall } from "@/components/factory/wall";

export const metadata: Metadata = {
  title: { absolute: "Content Factory: the AI-native content studio" },
  description: "We run your content like a factory. 24/7, on every channel you have, and it learns what the algorithm rewards.",
  robots: { index: false },
};

export default function Page() {
  return (
    <div id="top" className={s.page}>
      <a href="#what" className={s.skip}>
        Skip to the content
      </a>
      <Header />
      <main>
        <Hero />

        <section id="what" className={s.what} aria-labelledby="what-title">
          <Headline
            id="what-title"
            className={s.h1}
            parts={["We", "run", "your", { tag: "content", tone: "coral" }, "like", "a", { tag: "factory.", tone: "yellow" }]}
          />
          <div className={s.whatCopy}>
            <p>It runs 24/7, on every channel you have.</p>
            <p>Many pages. Many formats. New posts every day.</p>
          </div>
        </section>

        <section id="output" aria-labelledby="output-title" className={s.output}>
          <Stage
            name="Five brands on the line"
            slides={campaigns.map((c) => ({
              label: `${c.brand}, ${c.kind}`,
              node: (
                <div className={s.campaign}>
                  <Image src={c.lead} alt={c.alt} fill sizes="100vw" className={s.cover} />
                  <div className={s.set}>
                    {c.set.map((id) => (
                      <div key={id} className={s.setPost} style={{ aspectRatio: RATIO[byId[id].ratio] }}>
                        <Clip piece={byId[id]} sizes="(max-width: 767px) 28vw, 16vw" />
                        <span className={s.format}>{byId[id].format}</span>
                      </div>
                    ))}
                  </div>
                  <p className={s.campaignName}>
                    <b>{c.brand}</b> {c.kind}
                  </p>
                </div>
              ),
            }))}
          />
          <div className={s.outputHead}>
            <Headline id="output-title" parts={[{ tag: "Every format.", tone: "pink" }, { br: true }, { tag: "Every day.", tone: "ink" }]} />
            <p>Reels, posts, carousels, ads, product films, thumbnails and UGC. All of it made here.</p>
          </div>
          <Wall />
        </section>

        <section id="learns" aria-labelledby="learns-title" className={s.dark}>
          <Floor />
          <Stage
            name="What we read"
            seconds={5}
            className={s.signalStage}
            slides={signals.map((x) => ({
              label: x.title,
              node: (
                <div className={s.signal}>
                  <Clip piece={{ ...x, alt: "" }} sizes="100vw" decorative />
                  <div className={s.signalText}>
                    <h3>{x.title}</h3>
                    <p>{x.body}</p>
                  </div>
                </div>
              ),
            }))}
          />
        </section>

        <section className={s.drive} aria-labelledby="drive-title">
          <div className={s.driveText}>
            <Headline
              id="drive-title"
              parts={[{ tag: "We make more", tone: "yellow" }, { br: true }, { tag: "of what works.", tone: "coral" }, { br: true }, { tag: "We stop the rest.", tone: "ink" }]}
            />
            <p>When a post takes off, we make ten more like it. When one falls flat, it goes. So reach climbs, and it keeps climbing.</p>
          </div>
          <Climb />
        </section>

        <section className={s.numbers} aria-labelledby="numbers-title">
          <div className={s.card}>
            <h2 id="numbers-title">What has come off the line.</h2>
            <Stats />
          </div>
        </section>

        <Close />
      </main>
      <Foot />
    </div>
  );
}
