import type { Metadata } from "next";
import { FontPicker } from "./_components/font-picker";
import { AutoReveal } from "./_components/reveal";
import { fontVariables } from "./_components/fonts";
import { SiteFooter } from "./_components/site-footer";
import { SiteHeader } from "./_components/site-header";
import { SmoothScroll } from "./_components/smooth-scroll";
import { TransitionMask } from "./_components/transition-mask";
import "./herdunherd.css";

/** herdunherd is a second site inside this app, with its own type, header and footer (fonts in _components/fonts.ts). */
export const metadata: Metadata = {
  title: { absolute: "herdunherd", template: "%s | herdunherd" },
  description:
    "herdunherd is a creative studio for a post-slop world: brand films, production, hybrid shoots and mixed media that don't look like anyone else's.",
};

export default function HerdunherdLayout({ children }: LayoutProps<"/herdunherd">) {
  return (
    <div className={`hu ${fontVariables}`}>
      <noscript>
        <style>{`.hu .tmask{display:none}`}</style>
      </noscript>
      <FontPicker />
      <SmoothScroll />
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <AutoReveal />
      <TransitionMask />
    </div>
  );
}
