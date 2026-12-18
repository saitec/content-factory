"use client";

import { useState, type ReactNode } from "react";

/**
 * The ShopOS Easter egg, shared by every studio site's footer. A small object from the site's own
 * world (the trigger) sits quietly in the footer; hovering, focusing or tapping it lets one line
 * out: the site's own quip, then "Part of shopOS AI Labs", linked to shopos.ai.
 *
 * Everything is drawn in currentColor, so it takes the footer's text colour on any ground.
 * Each site passes its own `trigger` and `lead`; the credit line and the link stay the same.
 */
export function ShopOSEgg({ lead, trigger, className = "" }: { lead?: string; trigger?: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <span data-open={open} className={`group/egg inline-flex max-w-full flex-wrap items-center justify-end gap-x-3 gap-y-1 ${className}`}>
      <span className="translate-x-2 opacity-0 transition duration-300 ease-out group-hover/egg:translate-x-0 group-hover/egg:opacity-100 group-focus-within/egg:translate-x-0 group-focus-within/egg:opacity-100 group-data-[open=true]/egg:translate-x-0 group-data-[open=true]/egg:opacity-100 motion-reduce:translate-x-0 motion-reduce:transition-none">
        {lead ? <span>{lead} </span> : null}
        <a href="https://shopos.ai" aria-label="Part of ShopOS AI Labs" className="whitespace-nowrap underline underline-offset-4">
          Part of{" "}
          <span
            aria-hidden="true"
            className="inline-block h-[0.82em] translate-y-[0.1em] aspect-[1116/261] bg-current [mask:url(/brand/shopos-wordmark-ink.svg)_center/contain_no-repeat]"
          />{" "}
          AI Labs
        </a>
      </span>
      <button
        type="button"
        aria-expanded={open}
        aria-label="Who is behind this site?"
        onClick={() => setOpen((o) => !o)}
        className="cursor-pointer rounded-full p-1"
      >
        {trigger ?? <span aria-hidden="true" className="block size-2.5 rounded-full bg-current opacity-50" />}
      </button>
    </span>
  );
}
