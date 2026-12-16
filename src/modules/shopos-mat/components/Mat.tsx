/** The blue cutting mat behind everything, with its ruler numbers, and the black frame round the screen. */
export function Mat() {
  const across = Array.from({ length: 48 }, (_, i) => i + 1);
  const down = Array.from({ length: 30 }, (_, i) => i + 1);
  return (
    <>
      <div className="mh-mat" aria-hidden="true">
        <div className="mh-ruler mh-ruler-x">
          {across.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
        <div className="mh-ruler mh-ruler-y">
          {down.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      </div>
      <div className="mh-frame" aria-hidden="true" />
    </>
  );
}
