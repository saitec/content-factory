import content from '../content/glass-home.json';

const { label, items } = content.pillars;

/**
 * How we accelerate the agencies, on the dark room once the cards are gone:
 * three pillars, one a screen, each its words on the left and the product it
 * talks about on the right (on a phone, the words above). The track's
 * --gh-pillar says which is up; each comes up from below as the one before
 * goes up and out.
 */
export function Pillars() {
  return (
    <section className="gh-pillars" aria-labelledby="gh-pillars-title">
      <h2 id="gh-pillars-title" className="gh-sr">
        {label}
      </h2>
      {items.map((item, i) => (
        <article key={item.id} className="gh-pillar" style={{ ['--i' as string]: i }}>
          <div className="gh-pillar-text">
            <p className="gh-mono gh-pillar-count" aria-hidden="true">
              {String(i + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')} · {label}
            </p>
            <h3 className="gh-h gh-pillar-title">{item.title}</h3>
            <p className="gh-pillar-body">{item.body}</p>
          </div>
          <figure className="gh-pillar-screen">
            <picture>
              {'phone' in item && item.phone ? (
                <source
                  media="(max-width: 767px)"
                  srcSet={item.phone}
                  width={item.phoneSize?.[0]}
                  height={item.phoneSize?.[1]}
                />
              ) : null}
              <img
                src={item.screen}
                alt={item.alt}
                width={item.size[0]}
                height={item.size[1]}
                loading="lazy"
                decoding="async"
              />
            </picture>
          </figure>
        </article>
      ))}
    </section>
  );
}
