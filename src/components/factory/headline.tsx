"use client";

import { useRef, type CSSProperties } from "react";
import { useArrive } from "./frame";
import s from "./factory.module.css";

export type Tone = "lime" | "ink" | "pale" | "white";
export type Part = string | { tag: string; tone: Tone } | { dot: Tone } | { br: true };

/**
 * A headline that arrives word by word. Words in a tag sit on a pill, which sweeps in from the
 * left with two more colours behind it. A dot is an empty round pill that starts a line.
 */
export function Headline({
  parts,
  as: Tag = "h2",
  id,
  className = "",
}: {
  parts: Part[];
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useArrive(ref);
  // A tag counts for two beats, a word for one.
  const beats = parts.map((p): number => (typeof p === "string" ? 1 : "br" in p ? 0 : 2));
  return (
    <Tag ref={ref} id={id} className={`${s.headline} ${className}`}>
      {parts.map((p, i) => {
        if (typeof p !== "string" && "br" in p) return <br key={i} />;
        const style = { "--i": beats.slice(0, i).reduce((a, b) => a + b, 0) } as CSSProperties;
        if (typeof p !== "string" && "dot" in p) return <span key={i} className={s.lead} data-tone={p.dot} style={style} aria-hidden="true">
              {/* A line of no width, so the dot sits on the same baseline as the pills. */}
              {"\u200b"}
            </span>;
        return (
          <span key={i}>
            {typeof p === "string" ? (
              <span className={s.word} style={style}>
                {p}
              </span>
            ) : (
              <span className={s.tag} data-tone={p.tone} style={style}>
                <span className={s.sweep} aria-hidden="true" />
                <span className={s.tagText}>{p.tag}</span>
              </span>
            )}{" "}
          </span>
        );
      })}
    </Tag>
  );
}
