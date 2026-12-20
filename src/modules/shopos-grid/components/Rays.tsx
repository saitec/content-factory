/**
 * God rays: two sheets of slanted stripes over slanted colour, drifting against each other, fading
 * out from the top right corner. By day they are pale on paper; `night` makes them beams in the dark.
 */
export function Rays({ night = false, className = "" }: { night?: boolean; className?: string }) {
  return (
    <span className={`sgr ${className}`} data-night={night ? "" : undefined} aria-hidden>
      <i />
      <i />
    </span>
  );
}
