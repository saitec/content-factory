"use client";

import { useState } from "react";

import { content } from "../content";
import { useSeen } from "./useSeen";

const BAYS = [0, 1, 2, 3, 4];
const FLOORS = [0, 1, 2, 3];

/**
 * The warehouse, as a fine line drawing: five bays of arched windows over three big doors, a
 * water tower on the roof, a tree and a van at the kerb. It draws itself in when it comes into
 * view.
 */
function Building() {
  return (
    <svg className="sgf-pic" viewBox="0 0 260 290" role="img" aria-label="">
      <g className="sgf-grey">
        <path d="M14 272 H246" pathLength={1} />
        {/* The side wall, going away. */}
        <path d="M200 76 L226 88 V272" pathLength={1} />
        <path d="M204 72 L230 84 V88" pathLength={1} />
        {FLOORS.map((f) => (
          <path
            key={f}
            d={`M207 ${98 + f * 38} v22 M216 ${102 + f * 38} v22`}
            pathLength={1}
          />
        ))}
        {/* The glazing bars. */}
        {FLOORS.map((f) =>
          BAYS.map((b) => (
            <path
              key={`${f}${b}`}
              d={`M${80 + b * 26} ${86 + f * 38} v26 M${72 + b * 26} ${102 + f * 38} h16`}
              pathLength={1}
            />
          )),
        )}
        {/* The water tower's legs. */}
        <path
          d="M144 72 L147 52 M172 72 L169 52 M147 62 L169 62"
          pathLength={1}
        />
      </g>
      <g className="sgf-gold">
        {/* The front, its cornice and the floors. */}
        <path d="M60 272 V76 H200 V272" pathLength={1} />
        <path d="M56 76 V72 H204 V76 Z" pathLength={1} />
        {FLOORS.map((f) => (
          <path key={f} d={`M60 ${118 + f * 38} H200`} pathLength={1} />
        ))}
        {/* The arched windows. */}
        {FLOORS.map((f) =>
          BAYS.map((b) => {
            const x = 72 + b * 26;
            const y = 86 + f * 38;
            return (
              <path
                key={`${f}${b}`}
                d={`M${x} ${y + 26} V${y + 8} a8 8 0 0 1 16 0 V${y + 26} Z`}
                pathLength={1}
              />
            );
          }),
        )}
        {/* Three doors at the street. */}
        {[72, 115, 158].map((x) => (
          <path
            key={x}
            d={`M${x} 272 V${250} a15 15 0 0 1 30 0 V272 M${x + 15} 235 V272`}
            pathLength={1}
          />
        ))}
        {/* The tank and its roof. */}
        <path
          d="M143 52 H173 V34 H143 Z M141 34 L158 22 L175 34"
          pathLength={1}
        />
        <path d="M143 40 H173 M143 46 H173" pathLength={1} />
      </g>
      <g className="sgf-blue">
        <path d="M56 72 H204 L230 84" pathLength={1} />
      </g>
      <g className="sgf-green">
        <path d="M34 272 V250 M34 258 L28 251 M34 254 L39 248" pathLength={1} />
        <path
          d="M24 250 C14 248 14 234 23 232 C22 222 36 218 40 226 C50 223 55 236 47 242 C50 250 38 254 34 249 C31 253 26 253 24 250 Z"
          pathLength={1}
        />
      </g>
      <g className="sgf-yellow">
        <path
          d="M226 268 V257 H240 L246 262 V268 Z M236 257 V262 H246"
          pathLength={1}
        />
        <circle cx="231" cy="269" r="2.6" pathLength={1} />
        <circle cx="242" cy="269" r="2.6" pathLength={1} />
      </g>
    </svg>
  );
}

/** The foot of the page: the warehouse, one line, and where to write. */
export function Foot() {
  const t = content.foot;
  const box = useSeen<HTMLDivElement>();
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(t.mail).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };
  return (
    <footer className="sgf" id="contact">
      <div className="sg-col sgf-in" ref={box} data-snap>
        <Building />
        <p className="sgf-line">{t.line}</p>
        <p className="sgf-way">
          <a href={`mailto:${t.mail}`}>{t.mail}</a>
          <button
            type="button"
            className="sgf-copy"
            onClick={copy}
            aria-label={copied ? t.copied : t.copy}
            data-done={copied ? "" : undefined}
          >
            <svg viewBox="0 0 16 16" aria-hidden>
              <rect x="5.5" y="5.5" width="8" height="8" rx="1.6" />
              <path d="M10.5 3.5v-.4a1.6 1.6 0 0 0-1.6-1.6H4.1a1.6 1.6 0 0 0-1.6 1.6v4.8a1.6 1.6 0 0 0 1.6 1.6h.4" />
            </svg>
            <svg viewBox="0 0 16 16" aria-hidden>
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
          </button>
          <span>{t.mailFor}</span>
        </p>
        <p className="sgf-way">
          <a href={t.link.href} target="_blank" rel="noopener noreferrer">
            {t.link.label}
          </a>
          <span>{t.link.text}</span>
        </p>
        <p className="sgf-place">{t.place}</p>
      </div>
    </footer>
  );
}
