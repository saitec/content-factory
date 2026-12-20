import type { Metadata } from "next";
import { Foot } from "@/components/factory/foot";
import s from "@/components/factory/factory.module.css";
import { Header } from "@/components/factory/header";
import { Headline } from "@/components/factory/headline";
import { TalkArt } from "@/components/factory/talk-art";
import { TalkForm } from "@/components/factory/talk-form";

export const metadata: Metadata = {
  title: { absolute: "Talk to us: Content Factory" },
  description: "A 20-minute call. You see a week of output before you sign anything.",
  robots: { index: false },
};

export default function Page() {
  return (
    <div id="top" className={s.page}>
      <a href="#talk" className={s.skip}>
        Skip to the form
      </a>
      <Header />
      <main id="talk" className={s.talk}>
        <div className={s.talkText}>
          <Headline as="h1" className={s.h1} parts={["Start", "your", { tag: "factory", tone: "lime" }]} />
          <p>A 20-minute call. You see a week of output before you sign anything.</p>
          <ol className={s.talkSteps}>
            <li>We look at what you post now.</li>
            <li>We pick the formats.</li>
            <li>You see the week. If it isn’t good, you walk away.</li>
          </ol>
          <TalkArt />
        </div>
        <TalkForm />
      </main>
      <Foot />
    </div>
  );
}
