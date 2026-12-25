import Link from "next/link";
import { siteConfig } from "@/config/site";
import s from "./version-switch.module.css";

/** Flips between the two homepages while they're being compared. */
export function VersionSwitch({ on }: { on: "a" | "b" }) {
  if (!siteConfig.compare) return null;
  return (
    <nav className={s.switch} data-on={on} aria-label="Compare versions">
      <Link href="/" aria-current={on === "a" ? "page" : undefined} aria-label="Version A">
        A
      </Link>
      <Link href="/b" aria-current={on === "b" ? "page" : undefined} aria-label="Version B">
        B
      </Link>
    </nav>
  );
}
