import { useEffect, type RefObject } from "react";

/** Marks each of these with data-on once it has come into view: what is written, stuck on or picked out waits for that. */
export function useSeen(root: RefObject<HTMLElement | null>, selector: string, moving: boolean, margin = "-18%") {
  useEffect(() => {
    if (!moving) return;
    const watch = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          (target as HTMLElement).dataset.on = "yes";
          watch.unobserve(target);
        }
      },
      { rootMargin: `0px 0px ${margin} 0px` },
    );
    for (const one of root.current!.querySelectorAll(selector)) watch.observe(one);
    return () => watch.disconnect();
  }, [root, selector, moving, margin]);
}
