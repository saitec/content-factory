import type { Metadata } from "next";
import Image from "next/image";
import { Foot } from "@/components/factory/foot";
import { TalkButton } from "@/components/factory/button";
import { Clip } from "@/components/factory/clip";
import { Close } from "@/components/factory/close";
import s from "@/components/factory/factory.module.css";
import { Header } from "@/components/factory/header";
import { Feed } from "@/components/factory/feed";
import { Floor } from "@/components/factory/floor";
import { FloorBack, FloorFront } from "@/components/factory/floor-art";
import { Headline } from "@/components/factory/headline";
import { Hero } from "@/components/factory/hero";
import { TALL, WIDE } from "@/components/factory/line";
import { LineBack, LineFront } from "@/components/factory/line-art";
import { byId, campaigns, RATIO, signals } from "@/components/factory/pieces";
import { Rail } from "@/components/factory/rail";
import { Stacks } from "@/components/factory/stacks";
import { Stage } from "@/components/factory/stage";
import { Stats } from "@/components/factory/stats";

export const metadata: Metadata = {
  title: { absolute: "Content Factory: the AI-native content studio" },
  description: "We run your content like a factory. 24/7, on every channel you have, and it learns what the algorithm rewards.",
  robots: { index: false },
};

const FORMATS = ["Reels", "Posts", "Carousels", "Ads", "Product films", "Thumbnails", "UGC"];

export default function Page() {
  return (
    <div id="top" className={s.page}>
      <a href="#what" className={s.skip}>
        Skip to the content
      </a>
      <Header />
      <main>
        <Hero wideBack={<LineBack line={WIDE} />} wideFront={<LineFront line={WIDE} />} tallBack={<LineBack line={TALL} />} tallFront={<LineFront line={TALL} />} />

        <section id="what" className={s.what} aria-labelledby="what-title">
          <Headline
            id="what-title"
            className={s.h1}
            parts={[{ tag: "We run", tone: "ink" }, "your", { tag: "content", tone: "lime" }, { br: true }, "like", "a", { tag: "factory", tone: "pale" }]}
          />
          <div className={s.whatCopy}>
            <p>It runs 24/7, on every channel you have.</p>
            <p>Many pages. Many formats. New posts every day.</p>
          </div>
        </section>

        <section id="output" aria-labelledby="output-title">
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
          <div className={s.split}>
            <div>
              <Headline id="output-title" parts={[{ tag: "Every format", tone: "ink" }, { br: true }, { dot: "pale" }, { tag: "every day", tone: "lime" }]} />
              <div className={s.splitCopy}>
                <p>
                  <strong>Reels, posts, carousels, ads,</strong> product films, thumbnails and UGC. All of it made here.
                </p>
                <p>Food, beauty, fashion, home or tech. Each brand gets its own line, and the line does not stop.</p>
              </div>
            </div>
            <Feed />
          </div>
        </section>

        <section id="learns" aria-labelledby="learns-title">
          <Floor back={<FloorBack />} front={<FloorFront />} />
          <Stage
            name="What we read"
            seconds={5}
            slides={signals.map((x) => ({
              label: x.title,
              node: (
                <div className={s.campaign}>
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

        <section className={`${s.split} ${s.drive}`} aria-labelledby="drive-title">
          <div>
            <Headline
              id="drive-title"
              parts={[{ dot: "lime" }, { tag: "We make more", tone: "lime" }, { br: true }, { tag: "of what works", tone: "ink" }, { br: true }, { tag: "We stop the rest", tone: "pale" }]}
            />
            <div className={s.splitCopy}>
              <p>
                <strong>When a post takes off,</strong> we make ten more like it. When one falls flat, it goes.
              </p>
              <p>So reach climbs, and it keeps climbing.</p>
            </div>
          </div>
          <Stacks />
        </section>

        <section className={s.numbers} aria-labelledby="numbers-title">
          <Headline id="numbers-title" className={`${s.h1} ${s.centred}`} parts={[{ tag: "What has come", tone: "lime" }, { br: true }, "off", { tag: "the line", tone: "pale" }]} />
          <div className={s.card}>
            <p className={s.cardLead}>A completely AI-native studio for helping brands dial up content.</p>
            <div>
              <Stats />
              <ul className={s.chips} aria-label="What we make">
                {FORMATS.map((x) => (
                  <li key={x} className={s.chip}>
                    {x}
                  </li>
                ))}
              </ul>
              <TalkButton />
            </div>
          </div>
        </section>

        <section className={s.fresh} aria-labelledby="fresh-title">
          <Headline id="fresh-title" parts={[{ tag: "Fresh", tone: "lime" }, "off", "the", "line"]} />
          <Rail />
        </section>

        <Close />
      </main>
      <Foot />
    </div>
  );
}
