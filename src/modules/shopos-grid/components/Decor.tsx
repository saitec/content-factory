import { mosaic } from "../lib/grid";

const PASTELS = [
  "#e6cdea",
  "#f7cad6",
  "#fbd9c1",
  "#c5e6e0",
  "#f8ecb0",
  "#d9d4f3",
];

/** A static pastel pixel-tile mosaic, like the ones on the Wearhouse sign-in. */
export function Mosaic({
  seed,
  cols,
  rows,
  density = 0.55,
  cell = 14,
  palette = PASTELS,
  className,
}: {
  seed: number;
  cols: number;
  rows: number;
  density?: number;
  cell?: number;
  palette?: string[];
  className?: string;
}) {
  const cells = mosaic(seed, cols, rows, palette, density);
  return (
    <svg
      className={`sg-mosaic ${className ?? ""}`}
      width={cols * cell}
      height={rows * cell}
      viewBox={`0 0 ${cols} ${rows}`}
      aria-hidden
    >
      {cells.map((c, i) =>
        c ? (
          <rect
            key={i}
            x={i % cols}
            y={Math.floor(i / cols)}
            width={1}
            height={1}
            fill={c}
          />
        ) : null,
      )}
    </svg>
  );
}

/** The thin “+” marks where the ruled lines cross. */
export function Crosses() {
  return (
    <>
      {(["tl", "tr", "bl", "br"] as const).map((p) => (
        <svg
          key={p}
          className={`sg-x sg-x-${p}`}
          viewBox="0 0 11 11"
          aria-hidden
        >
          <path d="M5.5 0v11M0 5.5h11" />
        </svg>
      ))}
    </>
  );
}
