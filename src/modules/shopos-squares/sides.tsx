import Link from "next/link";

import { sides } from "./content";
import css from "./squares.module.css";

/** On top of the page for brands and the one for agencies: from either to the other. */
export const Sides = ({ at }: { at: (typeof sides)[number]["id"] }) => (
  <nav className={css.sides} aria-label="Who are you?" data-at={at}>
    {sides.map(({ id, label, href }) => (
      <Link key={id} href={href} aria-current={id === at ? "page" : undefined}>
        {label}
      </Link>
    ))}
  </nav>
);
