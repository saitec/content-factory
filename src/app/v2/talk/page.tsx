import type { Metadata } from "next";
import { Foot } from "@/components/factory/foot";
import s from "@/components/factory/factory.module.css";
import { Header } from "@/components/factory/header";
import { Headline } from "@/components/factory/headline";
import { TalkForm } from "@/components/factory/talk-form";

export const metadata: Metadata = {
  title: { absolute: "Talk to us: Content Factory" },
  description: "Twenty minutes. You see a week of output before you sign anything.",
  robots: { index: false },
};

export default function Page() {
  return (
    <div id="top" className={s.page}>
      <Header />
      <main className={s.talk}>
        <div className={s.talkText}>
          <Headline as="h1" className={s.h1} parts={["Start", "your", { tag: "factory.", tone: "coral" }]} />
          <p>Twenty minutes. You see a week of output before you sign anything.</p>
        </div>
        <TalkForm />
      </main>
      <Foot />
    </div>
  );
}
