"use client";

import {
  type CSSProperties,
  Fragment,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { content, patches } from "../content";
import { useProgress } from "./useProgress";

/** How far the page scrolls (in screens) for the wipe to white at the start, then for each step. */
const WIPE = 0.35;
/** The wipe starts this far (in screens) before the section reaches the top, so the black does not linger. */
const LEAD = 0.5;
const STEP = 0.6;

/** The steps, in order: each reads a line, and the roles line holds for a few. */
const t = content.manifesto;
const ROLES_AT = t.lines.findIndex((l) => l.includes("{role}"));
const ROLES_HOLD = 3;
const STEPS = t.lines.flatMap((_, line) =>
  Array.from({ length: line === ROLES_AT ? ROLES_HOLD : 1 }, () => line),
);
/** How long each role stays, in ms, before the next turns over on its own. */
const TURN = 2600;

/** What pops up round a line while it is read: the studios' patches, work they made, felt objects. */
type Pop = { role?: number; src: string; at: [number, number]; phone: [number, number]; w: number; turn: number; card?: boolean };
const POPS: Record<number, Pop[]> = {
  1: patches.map((p, i) => ({
    src: p.src,
    w: p.wide ? 190 : 120,
    turn: p.turn,
    at: ([[12, 22], [20, 78], [86, 20], [8, 52], [91, 56], [79, 84]] as [number, number][])[i],
    phone: ([[15, 14], [21, 84], [85, 14], [50, 15], [50, 94], [79, 84]] as [number, number][])[i],
  })),
  2: (
    [
      ["cosmix", [13, 24], [15, 12], -6],
      ["petsy", [87, 28], [84, 13], 5],
      ["myavni", [10, 74], [18, 88], 4],
      ["oddgiraffe", [89, 76], [82, 87], -5],
    ] as [string, [number, number], [number, number], number][]
  ).map(([id, at, phone, turn]) => ({
    src: `/crafeed/art/wt-${id}.jpg`,
    at,
    phone,
    turn,
    w: 150,
    card: true,
  })),
  // Two felt objects for each role, turning in from either side, never in the same spots twice running.
  [ROLES_AT]: t.roles.flatMap(({ art }, role) =>
    art.map((name, i) => {
      const left = i === 0;
      const high = (role + i) % 2 === 0;
      return {
        role,
        src: `/images/shopos-grid/roles/${name}.webp`,
        w: 170,
        turn: left ? -7 : 7,
        at: [left ? 17 : 83, high ? 34 : 64] as [number, number],
        phone: [left ? 26 : 74, left ? 20 : 82] as [number, number],
      };
    }),
  ),
};

/** A line, with its *starred* words under the pen: a marker stroke, or on the last line a circle. */
function Line({ text, circle = false }: { text: string; circle?: boolean }) {
  const parts = text.split(/\*(.+?)\*/);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 ? (
          <span key={i} className="sgx-pen" data-circle={circle ? "" : undefined}>
            {part}
            {circle && (
              <svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden>
                <path
                  pathLength={1}
                  d="M150 8C110 -2 30 2 10 22C-4 40 40 58 104 56C170 54 204 40 194 22C186 8 140 4 96 8"
                />
              </svg>
            )}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

/** One word of the roles line, its letters flipping in one after another like a station board. */
function Flip({ word, ink }: { word: string; ink: string }) {
  return (
    <span className="sgx-flip" style={{ color: ink }}>
      {[...word].map((ch, i) => (
        <span key={i} style={{ "--i": i } as CSSProperties}>
          {ch}
        </span>
      ))}
    </span>
  );
}

/**
 * The role in the last line. Its box is as wide as the word that is up and glides to the next
 * word's width, so the rest of the sentence slides along instead of jumping.
 */
function Role({ at }: { at: number }) {
  const box = useRef<HTMLSpanElement>(null);
  const sizes = useRef<HTMLSpanElement>(null);
  const fit = useRef(() => {});
  useLayoutEffect(() => {
    fit.current = () => {
      const word = sizes.current?.children[at] as HTMLElement | undefined;
      if (word) box.current?.style.setProperty("width", `${word.offsetWidth}px`);
    };
    fit.current();
  }, [at]);
  // The words change size with the screen, so the box is fitted again when they do.
  useEffect(() => {
    if (!sizes.current) return;
    const ro = new ResizeObserver(() => fit.current());
    ro.observe(sizes.current);
    return () => ro.disconnect();
  }, []);
  const { word, ink } = t.roles[at];
  return (
    <span className="sgx-role" ref={box}>
      <span className="sgx-sizes" ref={sizes}>
        {t.roles.map((r) => (
          <span key={r.word}>{r.word}</span>
        ))}
      </span>
      <Flip key={at} word={word} ink={ink} />
    </span>
  );
}

/** A small WebGL shader that dissolves the black into white from the middle out, ragged at the edge. */
const FRAG = `
precision mediump float;
uniform vec2 r;
uniform float u;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int k=0;k<5;k++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
void main(){
  vec2 q=(gl_FragCoord.xy-.5*r)/r.y;
  float f=fbm(q*3.2+3.)*.6+length(q)*.8;
  float t=u*1.75-.25;
  gl_FragColor=vec4(smoothstep(t+.006,t-.006,f));
}`;

function wipe(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const R = gl.getUniformLocation(prog, "r");
  const U = gl.getUniformLocation(prog, "u");
  return (u: number) => {
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(R, w, h);
    gl.uniform1f(U, u);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/**
 * The manifesto. A shader wipes the black away to white, then it is held in the middle of the
 * screen while the page scrolls (after atulkhola.com and the Herd Unherd manifesto): the line being
 * read is dark and the others faint, things pop up round
 * it, the roles line flips through its words by itself (21st.dev's flip words) with two felt
 * objects for each, and the pen circles "magical" (21st.dev's doodle highlight). The white page follows on.
 */
export function Manifesto() {
  const [line, setLine] = useState(0);
  const [role, setRole] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const draw = useRef<((u: number) => void) | null>(null);
  const last = useRef(-1);

  const ref = useProgress<HTMLElement>((_, into, screen, top) => {
    const s = Math.min(STEPS.length - 1, Math.max(0, Math.floor((into / screen - WIPE) / STEP)));
    setLine(STEPS[s]);
    const w = Math.min(1, Math.max(0, (LEAD * screen - top) / ((LEAD + WIPE * 0.85) * screen)));
    pin.current?.style.setProperty("--w", w.toFixed(3));
    if (w !== last.current) {
      last.current = w;
      draw.current?.(w);
    }
  });

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    draw.current = wipe(c);
    if (!draw.current) pin.current?.setAttribute("data-plain", "");
    draw.current?.(Math.max(0, last.current));
    const again = () => draw.current?.(Math.max(0, last.current));
    window.addEventListener("resize", again);
    return () => window.removeEventListener("resize", again);
  }, []);

  // While the last line is read, its role turns over by itself, round and round.
  const turning = line === ROLES_AT;
  useEffect(() => {
    if (!turning) return;
    const id = setInterval(() => setRole((r) => (r + 1) % t.roles.length), TURN);
    return () => {
      clearInterval(id);
      setRole(0);
    };
  }, [turning]);

  // The lines ride up so the one being read sits in the middle.
  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const place = () => {
      const now = el.children[line] as HTMLElement | undefined;
      if (now) el.style.setProperty("--y", `${-(now.offsetTop + now.offsetHeight / 2)}px`);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [line]);

  // The roles line is one sentence with the role that is up now set into it.
  const said: ReactNode[] = t.lines.map((text, i) => {
    if (i !== ROLES_AT) return <Line key={i} text={text} />;
    const [before, after] = text.split("{role}");
    return (
      <Fragment key={i}>
        {before}
        <Role at={role} />
        <Line text={after} circle />
      </Fragment>
    );
  });

  return (
    <section
      className="sgx"
      id="manifesto"
      ref={ref}
      style={{ "--steps": STEPS.length, "--step": STEP, "--wipe": WIPE } as CSSProperties}
    >
      <p className="sg-sr">
        {t.lines.map((l) => l.replace("{role}", t.roles.map((r) => r.word).join(", ")).replaceAll("*", "")).join(" ")}
      </p>
      <div className="sgx-pin" ref={pin} data-late={turning ? "" : undefined} aria-hidden>
        <canvas className="sgx-wipe" ref={canvas} />
        <span className="sgx-grey" />
        <p className="sgx-label">
          {t.label} <b>{String(line + 1).padStart(2, "0")}</b> / {String(t.lines.length).padStart(2, "0")}
        </p>
        {Object.entries(POPS).map(([k, pops]) =>
          pops.map((p, i) => (
            <span
              key={`${k}-${i}`}
              className="sgx-pop"
              data-card={p.card ? "" : undefined}
              data-role={p.role !== undefined ? "" : undefined}
              data-on={
                (p.role === undefined ? Number(k) === line : turning && p.role === role) ? "" : undefined
              }
              style={
                {
                  "--x": `${p.at[0]}%`,
                  "--y": `${p.at[1]}%`,
                  "--mx": `${p.phone[0]}%`,
                  "--my": `${p.phone[1]}%`,
                  "--pw": `${p.w}px`,
                  "--turn": `${p.turn}deg`,
                  // Each role's two pieces count from the start, so every role comes in as quickly.
                  "--i": p.role === undefined ? i : i % 2,
                } as CSSProperties
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- small art round the text */}
              <img src={p.src} alt="" loading="lazy" decoding="async" />
            </span>
          )),
        )}
        <div className="sgx-view">
          <div className="sgx-track" ref={track}>
            {said.map((node, i) => (
              <p
                key={i}
                className="sgx-line"
                data-now={i === line ? "" : undefined}
                data-read={i < line ? "" : undefined}
              >
                {node}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
