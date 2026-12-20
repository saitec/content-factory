import Link from "next/link";
import s from "./factory.module.css";

/** The one call to action. On hover three round layers sweep through it, one behind the other. */
export function TalkButton({ className = "", children = "Talk to us" }: { className?: string; children?: string }) {
  return (
    <Link href="/v2/talk" className={`${s.button} ${className}`}>
      <span className={s.fan} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className={s.buttonText}>{children}</span>
    </Link>
  );
}
