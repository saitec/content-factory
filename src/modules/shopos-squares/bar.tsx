import Link from "next/link";
import type { CSSProperties } from "react";

import type { Onwards } from "./content";
import { Onward } from "./onward";
import css from "./squares.module.css";

/** Every way on is one of these: a black block, one square high and `wide` squares long, on a phone `phone`. If that is not given, as long as what it says. */
export const Bar = ({ link: { label, href }, wide = Math.ceil(1.35 + 0.155 * label.length), phone = Math.min(8, Math.ceil(1.5 + 0.185 * label.length)) }: { link: Onwards; wide?: number; phone?: number }) => (
  <Link className={css.bar} href={href} style={{ "--wide": wide, "--narrow": phone } as CSSProperties}>
    {label}
    <Onward />
  </Link>
);
