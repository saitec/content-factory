'use client';

import { useEffect, useRef } from 'react';
import { useLenis } from 'lenis/react';

import content from '../content/glass-home.json';
import { STORY_SCENES, type Piece, type StoryGrid } from '../lib/story';
import { PITCH, clamp01, edgePad, isNarrow, paperDot, smooth } from '../lib/paper';
import { placePiece } from '../lib/place';
import { storyRest, wordsOf, type Word } from '../lib/storyScroll';
import { SETTLE_MS, easeOut } from '../lib/useGlassScroll';

const PARTS = content.story.parts;
const WORDS = PARTS.map(wordsOf);
const SCENES = PARTS.map((part) => STORY_SCENES[part.id]);
const N = PARTS.length;
/**
 * Once the white sheet is all the way up the page rests empty: a scroll
 * brings the words up (ENTER), and the next marks "taste" and turns up the
 * good draft (HOLD), before the paragraphs move on.
 */
const ENTER = 0.8;
const HOLD = 0.8;
/** The screen the section starts before the white sheet is all the way up (the sheet's rise: timeline.ts, WHITE_SPAN). */
const LEAD = 1;
/** How much of the hold the reveal takes; the nav's link lands where it ends. */
const REVEAL = 0.6;
/** A little to rest on the last paragraph. */
const REST = 0.6;
/**
 * Screens of scroll the section takes. It starts a screen before the white
 * sheet is all the way up (it lies over the end of the track, see the CSS),
 * then the rest before the words, one screen a paragraph, and a little to
 * rest on the last.
 */
const SPAN = N + LEAD + REST + ENTER + HOLD;

/** Overshoots a little and settles: the pop. */
const backOut = (x: number) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
const pad2 = (n: number) => String(n).padStart(2, '0');

/** The smallest a grid's cells go: three of the paper's dots. */
const MIN_PITCH = 3 * PITCH;

interface Cell {
  x: number;
  y: number;
  /** How far out from the text: the order it comes up in. */
  order: number;
}

/**
 * Cells filling the room either side of the text, from the text to the edge
 * of the screen and from under the nav to over the foot, every one centred on
 * a dot of the paper (the dots sit 14 px off the middle across, 14 px into
 * each 28 px down). On a phone the room is above and below the text instead.
 * Cells are in order from the text out; the first is on the right, level
 * with the text (on a phone, just under it).
 */
function cellsAt(pitchX: number, g: StoryGrid, vw: number, vh: number, hw: number, hh: number) {
  const narrow = isNarrow(vw);
  const gap = narrow ? 16 : PITCH;
  const w = pitchX - gap;
  const h = w / g.aspect;
  const pitchY = Math.ceil((h + gap) / PITCH) * PITCH;
  // Onto the paper's dots; positions here are from the middle of the screen.
  const snapX = (x: number) => paperDot(vw, x + vw / 2, 0)[0] - vw / 2;
  const snapY = (y: number) => paperDot(vw, 0, y + vh / 2)[1] - vh / 2;
  const pad = edgePad(vw);
  const top = -vh / 2 + (narrow ? 84 : 96);
  const bottom = vh / 2 - (narrow ? 56 : 64);
  const cells: Cell[] = [];

  if (!narrow) {
    // Each side: from just off the text to the edge, rows down the screen.
    const x0 = hw + 48;
    const x1 = vw / 2 - pad;
    const cols = Math.floor((x1 - x0 - w) / pitchX) + 1;
    const rows = Math.floor((bottom - top - h) / pitchY) + 1;
    if (cols < 1 || rows < 1) return { w, h, cells };
    const mid = (rows - 1) / 2;
    const cy = (top + bottom) / 2;
    for (const side of [1, -1]) {
      // The block in the middle of its room, snapped to the dots.
      const inner = snapX(side * ((x0 + x1) / 2 - ((cols - 1) * pitchX) / 2));
      for (let col = 0; col < cols; col++) {
        for (let row = 0; row < rows; row++) {
          cells.push({
            x: inner + side * col * pitchX,
            y: snapY(cy + (row - mid) * pitchY),
            order: col + Math.abs(row - mid) * 0.45 + (side < 0 ? 0.2 : 0),
          });
        }
      }
    }
  } else {
    // A band above the text and one below, lines from the text out.
    const across = Math.floor((vw - 2 * pad - w) / pitchX) + 1;
    const mid = (across - 1) / 2;
    for (const side of [1, -1]) {
      const near = hh + 24 + h / 2;
      const far = side > 0 ? bottom - h / 2 : -top - h / 2;
      const lines = Math.max(0, Math.floor((far - near) / pitchY) + 1);
      for (let line = 0; line < lines; line++) {
        for (let col = 0; col < across; col++) {
          cells.push({
            x: snapX((col - mid) * pitchX),
            y: snapY(side * (near + line * pitchY)),
            order: line + Math.abs(col - mid) * 0.3 + (side < 0 ? 0.2 : 0),
          });
        }
      }
    }
  }
  cells.sort((a, b) => a.order - b.order);
  return { w, h, cells };
}

/**
 * The grid for a scene: the largest pitch (down from the one asked for) at
 * which every item has a cell, each item once. Items past the cells are left
 * out; cells past the items stay empty.
 */
function layGrid(g: StoryGrid, count: number, vw: number, vh: number, hw: number, hh: number) {
  let pitch = isNarrow(vw) ? Math.min(g.pitch, MIN_PITCH) : g.pitch;
  let laid = cellsAt(pitch, g, vw, vh, hw, hh);
  while (laid.cells.length < count && pitch - PITCH >= MIN_PITCH) {
    pitch -= PITCH;
    laid = cellsAt(pitch, g, vw, vh, hw, hh);
  }
  return laid;
}

/** A paragraph's words, each lit in its turn off the paragraph's --p. */
function Words({ words }: { words: Word[] }) {
  return words.map((w, j) =>
    w.index === null ? (
      w.text
    ) : (
      <span key={j} className="gh-word" style={{ ['--wi' as string]: w.index }}>
        {w.text}
      </span>
    )
  );
}

/** A piece put down by hand: a sticker, a product screen or a chat. */
function Placed({ piece }: { piece: Piece }) {
  return (
    <figure
      className="gh-story-item"
      data-piece={piece.kind}
      style={{ ['--h' as string]: piece.h, ['--a' as string]: piece.aspect }}
    >
      {piece.kind === 'chat' ? (
        <div className="gh-chat">
          <div className="gh-chat-in">
            <p className="gh-mono gh-chat-app">{piece.app}</p>
            <p className="gh-chat-ask">{piece.ask}</p>
            <p className="gh-mono gh-chat-read">Reading the Warehouse · {piece.read}</p>
            <div className="gh-chat-answer">
              {piece.answer.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- placed by hand, every frame
        <img src={piece.src} alt="" loading="lazy" decoding="async" />
      )}
    </figure>
  );
}

/**
 * On the white: what ShopOS does, a paragraph at a time, written in the
 * middle of the page. The white rests empty once it is up; a scroll brings
 * the first paragraph up in the middle (it doesn't scroll in from below);
 * then the scroll brings each paragraph to
 * the centre (it rests there a moment), lights it while the others stay dim,
 * underlines its key words, and brings up what it talks about around it: a
 * few drafts either side, the good one turning up among the slop;
 * the studios' logos as stickers; the Warehouse and Sloosh as they look; a
 * chat in Claude and one in ChatGPT, the Warehouse read in each.
 */
export function Story({ reduceMotion }: { reduceMotion: boolean }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    const sec = section.current;
    const col = column.current;
    const stg = stage.current;
    if (!sec || !col || !stg) return;
    const paras = Array.from(col.querySelectorAll<HTMLElement>('.gh-story-p'));
    const scenes = Array.from(sec.querySelectorAll<HTMLElement>('.gh-story-scene'));
    const items = scenes.map((s) => Array.from(s.querySelectorAll<HTMLElement>('.gh-story-item')));
    const hasReveal = SCENES.map((def) => !!def.grid && def.items.some((it) => it.reveal));
    let centres: number[] = [];
    let heights: number[] = [];
    let colHW = 0;
    let grids: (ReturnType<typeof layGrid> | null)[] = [];
    let raf = 0;
    let shown = -1;
    // What the last frame was drawn for: one is only drawn again when the
    // scroll or the layout has moved.
    let lastRaw = NaN;
    let stale = true;

    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      heights = paras.map((p) => p.offsetHeight);
      centres = paras.map((p, i) => p.offsetTop + heights[i] / 2);
      colHW = col.offsetWidth / 2;
      stale = true;
      const hh = Math.max(...heights) / 2;
      grids = SCENES.map((def, i) => {
        if (!def.grid) return null;
        const laid = layGrid(def.grid, items[i].length, vw, vh, colHW, hh);
        items[i].forEach((el, j) => {
          el.style.width = `${laid.w}px`;
          el.style.height = `${laid.h}px`;
          // The tile's own size, for what's inside it to scale off.
          el.style.setProperty('--s', `${laid.h}px`);
          // Only the ones with a cell load their pictures.
          el.style.display = laid.cells[j] ? '' : 'none';
        });
        return laid;
      });
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const narrow = isNarrow(vw);
      // Screens past the sheet being all the way up: -1 as it starts to
      // rise, 0 once it covers the screen.
      const raw = Math.min(N - 1 + ENTER + HOLD, -sec.getBoundingClientRect().top / vh - LEAD);
      if (!stale && raw === lastRaw) return;
      lastRaw = raw;
      stale = false;
      // The white rests empty; a scroll on, the words come up in the middle.
      const show = clamp01((raw - 0.12) / 0.5);
      stg.style.opacity = show.toFixed(3);
      stg.style.visibility = show > 0 ? 'visible' : 'hidden';
      if (show <= 0) return;
      // And a scroll on from that, "taste" is circled and the good draft turns up.
      const reveal = smooth(clamp01((raw - ENTER) / REVEAL));
      const q = Math.max(0, raw - ENTER - HOLD);
      // Each paragraph holds the middle for a while before the next comes up.
      const i0 = Math.min(N - 2, Math.floor(q));
      const f = q - i0;
      const qe = i0 + smooth(clamp01((f - 0.18) / 0.64));

      const a = centres[i0];
      const b = centres[i0 + 1];
      // Settling down into place from a little above as it appears.
      const drop = (1 - smooth(show)) * -28;
      col.style.transform = `translate3d(-50%, ${vh / 2 - (a + (b - a) * (qe - i0)) + drop}px, 0)`;

      paras.forEach((p, i) => {
        // Its words light one after another as it comes to the middle (the
        // first's as the page comes up)...
        const lights = i === 0 ? clamp01((raw - 0.15) / (ENTER + REVEAL - 0.15)) : clamp01((qe - i + 0.8) / 0.7);
        p.style.setProperty('--p', lights.toFixed(3));
        // ...and it dims as it goes on up. On a phone the art comes close to
        // the lines either side: dimmer still.
        const dim = narrow ? 0.05 : 0.1;
        p.style.opacity = (1 - (1 - dim) * clamp01((qe - i) * 1.4)).toFixed(3);
        // The key words are marked once the paragraph is nearly in the middle
        // (the first's on the reveal).
        const k = i === 0 ? reveal : clamp01((qe - i + 0.45) / 0.35);
        p.style.setProperty('--k', k.toFixed(3));
      });

      const at = Math.round(qe);
      if (at !== shown && counter.current) {
        shown = at;
        counter.current.textContent = `${pad2(at + 1)} / ${pad2(N)}`;
      }


      scenes.forEach((scene, i) => {
        const v = clamp01(1 - Math.abs(qe - i) * 1.7) * show;
        scene.style.visibility = v > 0 ? 'visible' : 'hidden';
        if (v <= 0) return;
        const def = SCENES[i];
        const laid = grids[i];
        if (def.grid && laid) {
          // On the grid: they pop up in place, from the text outwards, and
          // stay still. Those past the cells are not shown at all.
          const count = Math.min(def.items.length, laid.cells.length);
          for (let j = 0; j < count; j++) {
            const el = items[i][j];
            const item = def.items[j];
            const cell = laid.cells[j];
            const vj = clamp01(v * 1.4 - cell.order * 0.07);
            const pop = reduceMotion ? 1 : backOut(vj);
            const y = cell.y + (qe - i) * -24;
            // The good draft, when it turns up, a little larger; the slop round it steps back.
            const picked = item.reveal ? reveal : 0;
            const back = hasReveal[i] && !item.reveal ? 1 - 0.55 * reveal : 1;
            if (item.reveal) el.style.setProperty('--k', reveal.toFixed(3));
            el.style.transform = `translate3d(${cell.x}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${((0.6 + 0.4 * pop) * (1 + 0.14 * picked)).toFixed(3)})`;
            el.style.opacity = (clamp01(vj * 2) * back).toFixed(3);
          }
        } else if (!def.grid) {
          // Stickers, screens and chats: put down where they were put, a place of their own on a phone.
          def.items.forEach((item, j) => {
            const el = items[i][j];
            const vj = clamp01(v * 1.35 - j * 0.04);
            const pop = reduceMotion ? 1 : backOut(vj);
            const at = placePiece(item, vw, vh, colHW, narrow);
            const s = (0.35 + 0.65 * pop) * at.s;
            el.style.transform = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${item.r.toFixed(2)}deg) scale(${s.toFixed(3)})`;
            el.style.opacity = clamp01(vj * 2).toFixed(3);
          });
        }
      });
    };

    // Only while the section is on screen.
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) raf = requestAnimationFrame(frame);
    });
    // Settling: once the scroll stops among the paragraphs, onto the nearest
    // (carried on to the next if it had gone a little way), as the cards do.
    const first = ENTER + HOLD;
    const rawNow = () => -sec.getBoundingClientRect().top / window.innerHeight - LEAD;
    let from = rawNow();
    let timer = 0;
    const settle = () => {
      const raw = rawNow();
      const target = storyRest(raw, from, first, N);
      if (target === null) {
        from = raw;
        return;
      }
      from = target;
      if (Math.abs(target - raw) < 0.003) return;
      const top = sec.getBoundingClientRect().top + window.scrollY + (target + LEAD) * window.innerHeight;
      if (lenis && !reduceMotion) {
        // Not locked: a new scroll takes over at once.
        lenis.scrollTo(top, { duration: 0.7 + 0.4 * Math.min(1, Math.abs(target - raw)), easing: easeOut });
      } else {
        window.scrollTo({ top });
      }
    };
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, SETTLE_MS);
    };

    measure();
    io.observe(sec);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.fonts?.ready.then(measure);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reduceMotion, lenis]);

  return (
    <section
      ref={section}
      className="gh-story"
      style={{ height: `${SPAN * 100}svh` }}
      aria-labelledby="gh-story-title"
    >
      {/* Where the nav's link lands: the sheet all the way up, the first paragraph in the middle. */}
      <span id="story" className="gh-anchor" style={{ top: `${(LEAD + ENTER + REVEAL) * 100}svh` }} />
      <div ref={stage} className="gh-story-stage">
        <div className="gh-story-props" aria-hidden="true">
          {PARTS.map((part, i) => {
            const scene = SCENES[i];
            return (
              <div key={part.id} className="gh-story-scene">
                {scene.grid
                  ? scene.items.map((item, j) => (
                      <figure
                        key={j}
                        className="gh-story-item"
                        data-grid="true"
                        data-reveal={item.reveal ? 'true' : undefined}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- placed by hand, every frame */}
                        <img src={item.src} alt="" loading="lazy" decoding="async" />
                        {item.reveal ? (
                          // eslint-disable-next-line @next/next/no-img-element -- the good draft, over the slop
                          <img className="gh-story-good" src={item.reveal} alt="" loading="lazy" decoding="async" />
                        ) : null}
                      </figure>
                    ))
                  : scene.items.map((item, j) => <Placed key={j} piece={item} />)}
              </div>
            );
          })}
        </div>

        <h2 id="gh-story-title" className="gh-sr">
          {content.story.label}
        </h2>
        <div ref={column} className="gh-story-col">
          {PARTS.map((part, i) => (
            <p key={part.id} className="gh-story-p" style={{ ['--n' as string]: WORDS[i].count }}>
              <Words words={WORDS[i].before} />
              <mark className="gh-story-key" data-short={part.key.length < 16}>
                <Words words={WORDS[i].key} />
              </mark>
              <Words words={WORDS[i].after} />
            </p>
          ))}
        </div>

        <div className="gh-story-foot gh-mono" aria-hidden="true">
          <span ref={counter}>01 / {pad2(N)}</span>
        </div>
      </div>
    </section>
  );
}
