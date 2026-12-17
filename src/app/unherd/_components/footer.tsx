import { brand } from "../_brand";

/** The whole footer: one small line, on the manifesto and contact pages only. The home page has none. */
export function Footer() {
  return (
    <footer className="foot">
      <span>© 2026 {brand.name}</span>
      <span>Part of ShopOS AI Labs</span>
    </footer>
  );
}
