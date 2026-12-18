"use client";

import { useEffect, useState } from "react";

function Mark() {
  return (
    <svg viewBox="0 0 34 34" aria-hidden="true">
      <circle cx="9" cy="9" r="7" fill="#ff705d" />
      <circle cx="25" cy="9" r="7" fill="#f5e211" />
      <circle cx="9" cy="25" r="7" fill="#2ba0ff" />
      <circle cx="25" cy="25" r="7" fill="#ebc1ff" />
    </svg>
  );
}

/** The little robot in the call-to-action pill: its eyes follow the pointer. */
function Face() {
  const [eye, setEye] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const move = (e: PointerEvent) =>
      setEye({ x: (e.clientX / innerWidth - 0.5) * 6, y: (e.clientY / innerHeight - 0.5) * 6 });
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill="#2ba0ff" />
      <rect x="8" y="13" width="24" height="15" rx="7.5" fill="#2c2e2a" />
      <g transform={`translate(${eye.x.toFixed(2)} ${eye.y.toFixed(2)})`}>
        <circle cx="15.5" cy="20.5" r="2.6" fill="#fff" />
        <circle cx="24.5" cy="20.5" r="2.6" fill="#fff" />
      </g>
    </svg>
  );
}

/** Desktop: a white bar with the logo, plus a separate call-to-action pill. Small screens: one bar. */
export function Header() {
  return (
    <>
      <header className="hd">
        <div className="hd_bar">
          <a className="logo" href="#top" aria-label="4Lunches home">
            <Mark />
            4Lunches
          </a>
        </div>
        <a className="hd_cta" href="#lunch">
          <span>Get in touch</span>
          <Face />
        </a>
      </header>

      <header className="hm">
        <div className="hm_bar">
          <a className="logo" href="#top" aria-label="4Lunches home">
            <Mark />
            4Lunches
          </a>
          <a className="hm_chip" href="#lunch">Get in touch</a>
        </div>
      </header>
    </>
  );
}
