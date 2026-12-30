import css from "./squares.module.css";

/** The arrow on a link that is a card. */
export const Onward = () => (
  <svg className={css.onward} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M9 20.4C15 19.6 23 19.7 30.6 20M22.4 11.2C24.8 14.6 27.6 17.6 31 20 27.4 22.2 24.4 25.2 22 29" />
  </svg>
);
