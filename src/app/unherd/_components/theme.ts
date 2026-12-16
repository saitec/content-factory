/**
 * The three worlds the site can be in. The bar at the foot of the page steps through them, as on hape.io.
 * The world is an attribute on the site's root (.un), which the stylesheet reads; the film and the lights
 * hear about a change through the event.
 */
export const THEMES = ["red", "black", "white"] as const;
export type Theme = (typeof THEMES)[number];
export const THEME_EVENT = "unherd:theme";

export const readTheme = (): Theme => (document.querySelector<HTMLElement>(".un")?.dataset.theme as Theme) || "red";

export function setTheme(theme: Theme) {
  const root = document.querySelector<HTMLElement>(".un");
  if (root) root.dataset.theme = theme;
  window.dispatchEvent(new CustomEvent<Theme>(THEME_EVENT, { detail: theme }));
}
