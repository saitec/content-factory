import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

import { Bar } from "./bar";
import type { Tone } from "./marked";
import { Marked } from "./marked";
import own from "./memory-page.module.css";
import { bounds, brief, files, talk } from "./memory-sections";
import { NotePicture } from "./notes";
import css from "./squares.module.css";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Starts and lands softly. */
const ease = (t: number) => t * t * (3 - 2 * t);
const WALL = "/images/shopos-squares/wall";

/** Its squares of the sheet, wide and on a phone: from the left, from the top, how many across and how many down. */
export const spot = (at: readonly number[], phone: readonly number[]) => Object.fromEntries(["x", "y", "c", "r"].flatMap((name, i) => [[`--w${name}`, at[i]], [`--p${name}`, phone[i]]])) as CSSProperties;

/** Printed in dots, on its colour. */
export const Print = ({ src, ground, alt = "", className = "", style }: { src: string; ground: string; alt?: string; className?: string; style?: CSSProperties }) => (
  <span className={`${own.print} ${className}`} style={{ ...style, background: ground }}>
    {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
    <img src={src} alt={alt} loading="lazy" decoding="async" />
  </span>
);

/** By hand. */
export const Tick = () => (
  <svg className={own.tick} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M2.6 10.9C4.2 12.4 5.7 14.3 7 16.7 9.3 11.6 13 6.4 18.4 2.4" pathLength={1} />
  </svg>
);

/** A title and its text in one room on whole squares. `lines`: how many the title takes, on a phone `narrow`; `more`: the text needs a square more there. */
export const Say = ({ says: { title, text, tone }, as: Title = "h2", at, phone, lines = 1, narrow = lines, middle, more }: { says: { title: string; text: string; tone: Tone }; as?: "h1" | "h2"; at: readonly [number, number, number]; phone: readonly [number, number]; lines?: number; narrow?: number; middle?: boolean; more?: boolean }) => (
  <div className={`${css.room} ${own.say}`} data-middle={middle ? "" : undefined} data-more={more ? "" : undefined} style={{ ...spot([...at, 0], [...phone, 8, 0]), "--lines": lines, "--narrow": narrow } as CSSProperties}>
    <Title>
      <Marked text={title} tone={tone} />
    </Title>
    <p>
      <Marked text={text} tone={tone} />
    </p>
  </div>
);

/** While it is on screen, says how far the scroll has got through it, from 0 to 1, a beat behind. */
function useAlong(root: RefObject<HTMLElement | null>, moving: boolean, show: (along: number) => void) {
  const latest = useRef(show);
  useEffect(() => {
    latest.current = show;
  });
  useEffect(() => {
    if (!moving) return;
    const el = root.current!;
    let raf = 0;
    let last = 0;
    let near = -1;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const delta = Math.min(0.1, (now - last) / 1000);
      last = now;
      const { top, height } = el.getBoundingClientRect();
      const want = clamp(-top / (height - (el.firstElementChild as HTMLElement).offsetHeight));
      const next = near < 0 || Math.abs(want - near) > 0.7 ? want : near + (want - near) * (1 - Math.exp(-delta * 9));
      if (next === near) return;
      near = Math.abs(want - next) < 0.0004 ? want : next;
      latest.current(near);
    };
    const seen = new IntersectionObserver(([{ isIntersecting }]) => {
      cancelAnimationFrame(raf);
      last = performance.now();
      if (isIntersecting) raf = requestAnimationFrame(frame);
    });
    seen.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
    };
  }, [root, moving]);
}

const heaped = (heap: readonly number[], phone: readonly number[], n: number) => Object.fromEntries([...["hx", "hy", "turn"].flatMap((name, i) => [[`--w${name}`, heap[i]], [`--p${name}`, phone[i]]]), ["--n", n]]) as CSSProperties;

/**
 * The heap of files. As the page goes by, those of the brand book line up on the left and those of the library on the
 * right, what belongs to nothing drops, and then a line runs between each two, with the reason on it. The words over it
 * never move. How far each of them is on its way is --go, from 0 to 1 (memory-page.module.css).
 */
export function Files({ says, moving }: { says: { title: string; text: string; tone: Tone }; moving: boolean }) {
  const root = useRef<HTMLElement>(null);
  useAlong(root, moving, (along) => {
    for (const el of root.current!.querySelectorAll<HTMLElement>("[data-from]")) {
      const from = Number(el.dataset.from);
      el.style.setProperty("--go", ease(clamp((along - from) / 0.26)).toFixed(4));
    }
  });
  return (
    <section ref={root} className={own.files} data-still={moving ? undefined : ""}>
      <div className={own.pin}>
        <div className={css.sheet}>
          <Say says={says} at={[1, 1, 14]} phone={[0, 1]} narrow={2} middle more />
          <ul className={own.pairs}>
            {files.pairs.map(({ left, why, right, colour, heap, phone }, i) => (
              <li key={left} style={{ "--row": i, "--colour": colour } as CSSProperties}>
                <span className={own.file} style={heaped(heap[0], phone[0], i)} data-from={0.12 + i * 0.05}>
                  {left}
                </span>
                <span className={own.why} data-from={0.54 + i * 0.06}>
                  <i />
                  <b>{why}</b>
                </span>
                <span className={own.file} data-right="" style={heaped(heap[1], phone[1], i)} data-from={0.16 + i * 0.05}>
                  {right}
                </span>
              </li>
            ))}
          </ul>
          <div aria-hidden>
            {files.rest.map(({ name, heap, phone }, i) => (
              <span key={name} className={`${own.file} ${own.drops}`} style={heaped(heap, phone, i)} data-from={0.08 + i * 0.07}>
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Strips of masking tape round a field of ten squares by eight, or on a phone eight by nine, with a gap to go through. */
const EDGE = ["top", "foot", "left", "right"].flatMap((side) => Array.from({ length: 6 }, (_, i) => ({ side, i })));

/** What may be used is inside the tape. A card goes over it, and back, on a click. */
export function Bounds({ moving }: { moving: boolean }) {
  const [shared, setShared] = useState<readonly boolean[]>(bounds.cards.map((card) => card.shared));
  return (
    <section className={`${css.sheet} ${own.bounds}`} data-still={moving ? undefined : ""}>
      <Say says={bounds} at={[0, 0, 6]} phone={[0, 0]} lines={2} narrow={2} more />
      <div className={own.field} aria-hidden>
        {EDGE.map(({ side, i }) => (
          // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
          <img key={side + i} data-side={side} style={{ "--i": i } as CSSProperties} src={`${WALL}/strip-${(i % 2) + 1}.webp`} alt="" loading="lazy" decoding="async" />
        ))}
      </div>
      <div aria-hidden>
        {bounds.cards.map(({ name }, i) => !shared[i] && <span key={name} className={own.free} style={{ "--i": i } as CSSProperties} />)}
      </div>
      <p className={own.agreed}>{bounds.inside}</p>
      <ul className={own.cards}>
        {bounds.cards.map(({ name, src, ground }, i) => (
          <li key={name} data-in={shared[i] ? "" : undefined} style={{ "--i": i } as CSSProperties}>
            <button type="button" aria-pressed={shared[i]} aria-label={`${name}: ${shared[i] ? "may be used" : "stays with you"}`} onClick={() => setShared(shared.map((was, k) => (k === i ? !was : was)))}>
              <Print src={src} ground={ground} />
              <b>{name}</b>
            </button>
          </li>
        ))}
      </ul>
      <p className={own.hint}>{bounds.hint}</p>
      <div className={own.boundsLink}>
        <Bar link={talk} />
      </div>
    </section>
  );
}

const Rows = ({ learnt }: { learnt?: boolean }) => (
  <dl>
    {brief.rows.map(({ label, text, from }, i) => (
      <div key={label} style={{ "--i": i } as CSSProperties}>
        <dt>{label}</dt>
        <dd>
          <mark>{text}</mark>
          {!learnt && <small>{from}</small>}
        </dd>
      </div>
    ))}
    {learnt && (
      <div data-new="" style={{ "--i": 4 } as CSSProperties}>
        <dt>{brief.next.label}</dt>
        <dd>
          <mark>{brief.next.learnt}</mark>
        </dd>
      </div>
    )}
  </dl>
);

/** The sheet of the brief: blank, then filled in, then with ideas on it, and at last the next one comes up over it with all of that on it already. */
const Sheet = () => (
  <div className={own.desk} aria-hidden>
    <div className={own.paper}>
      <b>{brief.sheet}</b>
      <Print src={brief.shoe.src} ground="#ff5a00" className={own.shoe} />
      <Rows />
      <div className={own.ideas}>
        {brief.ideas.map(({ line, src, ground }, i) => (
          <div key={line} style={{ "--i": i } as CSSProperties}>
            <Print src={src} ground={ground} />
            <b>{line}</b>
            {i === 1 && <Tick />}
          </div>
        ))}
      </div>
      <span className={own.chosen}>
        <NotePicture name="best" />
      </span>
    </div>
    <div className={`${own.paper} ${own.next}`}>
      <b>{brief.next.title}</b>
      <Print src={brief.shoe.src} ground="#3fc584" className={own.shoe} />
      <Rows learnt />
    </div>
  </div>
);

const LAST = brief.steps.length - 1;

/** One step to a stretch of scroll. The words always stand in the same place, and the names of the steps under them show how far it is. */
export function Brief({ moving }: { moving: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const step = moving ? at : LAST;
  useAlong(root, moving, (along) => setAt(Math.min(LAST, Math.floor(along * (LAST + 1)))));

  const goTo = (to: number) => {
    const el = root.current!;
    const { top, height } = el.getBoundingClientRect();
    const track = height - (el.firstElementChild as HTMLElement).offsetHeight;
    window.scrollTo({ top: top + window.scrollY + ((to + 0.4) / (LAST + 1)) * track, behavior: "smooth" });
  };

  return (
    <section id={brief.id} className={own.brief}>
      <div className={`${css.sheet} ${own.briefSays}`}>
        <Say says={brief} at={[2, 0, 12]} phone={[0, 0]} middle />
      </div>
      <div ref={root} className={own.steps} data-still={moving ? undefined : ""}>
        <div className={own.pin} data-step={step}>
          <div className={css.sheet}>
            {brief.steps.map(({ name, title, text }, i) => (
              <div key={name} className={`${css.room} ${own.step}`} data-here={i === step ? "" : undefined} style={{ "--nth": i } as CSSProperties}>
                <h3>{title}</h3>
                <p>
                  {/* Picked out as the step comes, so it is only drawn there */}
                  <Marked text={text} tone={(["green", "yellow", "blue", "orange"] as const)[i]} />
                </p>
              </div>
            ))}
            <Sheet />
            <div className={css.names} data-on={moving ? "yes" : "no"}>
              {brief.steps.map(({ name }, i) => (
                <button key={name} type="button" aria-current={i === step ? "step" : undefined} onClick={() => goTo(i)}>
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
