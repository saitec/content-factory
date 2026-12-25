import type { Metadata } from "next";
import { Logo } from "@/components/brand/logo";
import { titleFont } from "@/components/factory/title-font";
import { WhatsAppMark, whatsapp } from "@/components/site/whatsapp";
import { Footer } from "@/components/site/footer";
import { Stage } from "@/components/world/stage";
import { VersionSwitch } from "@/components/site/version-switch";
import s from "@/components/world/world.module.css";

export const metadata: Metadata = {
  title: { absolute: "Content Factory: we run your content like a factory" },
  description: "You bring the brand. We make the posts, put them out, read what works and make more of it. Day and night, on every channel you have.",
};

const FOOT = [
  { label: "Walk the floor", href: "/#gate" },
  { label: "How it learns", href: "/#reader" },
  { label: "Book a call", href: "/#book" },
];

export default function Home() {
  return (
    <div className={s.page} style={{ "--title": titleFont.style.fontFamily } as React.CSSProperties}>
      <a href="#book" className={s.skip}>
        Skip the tour
      </a>
      <div className={s.sheet}>
        <div className={s.top}>
          <header className={s.header}>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a jump to the top of this page, not a page change */}
            <a href="/#gate" className={s.mark} aria-label="Content Factory, back to the gate">
              <Logo title="" />
            </a>
            <div className={s.tools}>
              <VersionSwitch on="a" />
              <a href={whatsapp("Hi! I’d like to know more about Content Factory.")} target="_blank" rel="noopener" className={s.wa} aria-label="Chat on WhatsApp">
                <WhatsAppMark />
              </a>
              <a href="#book" className={s.call}>
                Book a call
              </a>
            </div>
          </header>
        </div>
        <main>
          <Stage />
        </main>
      </div>
      <Footer links={FOOT} snap={false} />
    </div>
  );
}
