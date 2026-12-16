import { brand } from "../_brand";

/** The whole footer: one small line. On the home page it sits at the foot of the film's last screen. */
export function Footer({ className = "" }: { className?: string }) {
  return (
    <footer className={`foot ${className}`}>
      <span>© 2026 {brand.name}</span>
      <span>Part of ShopOS AI Labs</span>
    </footer>
  );
}
