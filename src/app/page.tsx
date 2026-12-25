import type { Metadata } from "next";
import { Logo } from "@/components/brand/logo";
import { titleFont } from "@/components/factory/title-font";
import { BookForm } from "@/components/site/book-form";
import { Footer } from "@/components/site/footer";
import { Stage } from "@/components/world/stage";
import s from "@/components/world/world.module.css";

export const metadata: Metadata = {
  title: { absolute: "Content Factory: we run your content like a factory" },
  description: "You bring the brand. We make the posts, put them out, read what works and make more of it. Day and night, on every channel you have.",
};

const FOOT = [
  { label: "Walk the floor", href: "/#gate" },
  { label: "How it learns", href: "/#reader" },
  { label: "Book a call", href: "/book" },
];

export default function Home() {
  return (
    <div className={s.page} style={{ "--title": titleFont.style.fontFamily } as React.CSSProperties}>
      <a href="#book" className={s.skip}>
        Skip the tour
      </a>
      <div className={s.sheet}>
        <header className={s.header}>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a jump to the top of this page, not a page change */}
          <a href="/#gate" className={s.mark} aria-label="Content Factory, back to the gate">
            <Logo title="" />
          </a>
          <a href="#book" className={s.call}>
            Book a call
          </a>
        </header>
        <main>
          <Stage />
          <section id="book" className={s.book} aria-labelledby="book-title">
            <div className={s.bookIn}>
              <div>
                <h2 id="book-title" className={s.title}>
                  <span>Bring the brand.</span>
                  <span>We’ll start the belt.</span>
                </h2>
                <p className={s.body}>A 20-minute call. You see a week of output before you sign anything.</p>
              </div>
              <BookForm />
            </div>
          </section>
        </main>
      </div>
      <Footer links={FOOT} />
    </div>
  );
}
