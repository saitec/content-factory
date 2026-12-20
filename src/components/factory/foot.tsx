import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ShopOSEgg } from "@/components/site/shopos-egg";
import s from "./factory.module.css";

export function Foot() {
  return (
    <footer className={s.foot}>
      <div className={s.footBar}>
        <Logo className={s.logo} />
        <ul>
          <li>
            <a href="#top">Back to the top</a>
          </li>
          <li>
            <Link href="/v2/talk">Talk to us</Link>
          </li>
          <li>© 2026 Content Factory</li>
        </ul>
        {/* The ShopOS easter egg: one last small post. Its line floats above the bar, so it takes no room while it is shut. */}
        <ShopOSEgg lead="Made on the night shift." className={s.egg} trigger={<span aria-hidden="true" className={s.eggPost} />} />
      </div>
    </footer>
  );
}
