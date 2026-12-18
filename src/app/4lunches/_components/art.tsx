import type { ReactNode } from "react";

/* Small flat drawings scattered along the ribbon, and the icons. All drawn for 4Lunches. */

const INK = "#2c2e2a";
const GREEN = "#8ed462";
const YELLOW = "#f5e211";
const RED = "#ff705d";
const BLUE = "#2ba0ff";
const PINK = "#ebc1ff";
const CREAM = "#f5f1e4";

export const Arrow = () => (
  <svg viewBox="0 0 21 21" fill="none" aria-hidden="true">
    <path d="M4 10.5h13M11.5 5l5.5 5.5-5.5 5.5" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ICONS: Record<string, ReactNode> = {
  person: (
    <svg viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="15" cy="10.5" r="4.5" />
      <path d="M6 25c1-5.5 4.5-8 9-8s8 2.500 9 8" />
    </svg>
  ),
  quote: (
    <svg viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 8.500h20v12H13l-5 4v-4H5z" />
      <path d="M10.500 13h9M10.500 16.500h5" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="15" cy="15" r="10.500" />
      <path d="M10 15.500l3.500 3.500 6.500-7.500" />
    </svg>
  ),
};

const blob = (d: string, fill: string) => <path d={d} fill={fill} />;

export const PROPS: Record<string, ReactNode> = {
  clock: (
    <svg viewBox="0 0 203 210">
      <circle cx="101" cy="105" r="84" fill="#fff" stroke={YELLOW} strokeWidth="30" />
      <path d="M101 105V58" stroke={BLUE} strokeWidth="9" strokeLinecap="round" />
      <path d="M101 105l34 20" stroke={RED} strokeWidth="9" strokeLinecap="round" />
      <circle cx="101" cy="105" r="8" fill={INK} />
    </svg>
  ),
  folder: (
    <svg viewBox="0 0 256 215">
      <path d="M60 30h150l10 130H50z" fill="#fff" transform="rotate(-6 128 100)" />
      <path d="M20 60h80l20 24h116v110a14 14 0 0 1-14 14H34a14 14 0 0 1-14-14z" fill={BLUE} />
    </svg>
  ),
  blobs: (
    <svg viewBox="0 0 432 653">
      {blob("M60 120c40-70 150-60 170 10s-40 130-110 120S20 190 60 120z", CREAM)}
      {blob("M250 330c50-40 140-10 140 60s-70 110-130 80-60-100-10-140z", YELLOW)}
      {blob("M90 500c30-40 110-30 120 20s-40 90-90 80-60-60-30-100z", PINK)}
    </svg>
  ),
  plane: (
    <svg viewBox="0 0 178 122">
      <path d="M8 60L170 8l-56 108-34-38z" fill="#fff" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M80 78L170 8" stroke={INK} strokeWidth="3" />
    </svg>
  ),
  sheet: (
    <svg viewBox="0 0 213 167">
      <path d="M30 30l150-18 20 120-150 24z" fill="#fff" />
      <path d="M62 62l92-11M66 88l92-11M70 114l58-7" stroke={BEIGE()} strokeWidth="6" strokeLinecap="round" />
    </svg>
  ),
  tall: (
    <svg viewBox="0 0 610 1182">
      {blob("M300 60c140-30 260 80 250 240S400 560 290 540 90 420 110 270 200 80 300 60z", GREEN)}
      {blob("M150 640c90-60 250-30 270 90s-80 220-200 200S60 700 150 640z", YELLOW)}
      {blob("M330 960c60-40 160-10 170 60s-60 130-140 120-90-140-30-180z", "#fff")}
    </svg>
  ),
  bubbleGreen: bubble(GREEN),
  bubbleRed: bubble(RED),
  bubblePink: bubble(PINK),
  cloud: (
    <svg viewBox="0 0 301 73">
      <path d="M20 73a26 26 0 0 1 6-51 44 44 0 0 1 82-8 34 34 0 0 1 60 6 30 30 0 0 1 56 8h40a22 22 0 0 1 17 45z" fill="#fff" />
    </svg>
  ),
  ball: (
    <svg viewBox="0 0 83 83">
      <circle cx="41.500" cy="41.500" r="40" fill={BLUE} />
      <ellipse cx="29" cy="27" rx="10" ry="7" fill="#fff" transform="rotate(-30 29 27)" />
    </svg>
  ),
  cloud2: (
    <svg viewBox="0 0 292 184">
      <path d="M40 170a40 40 0 0 1-4-80 60 60 0 0 1 112-30 50 50 0 0 1 90 30 40 40 0 0 1 14 80z" fill="#fff" />
    </svg>
  ),
};

function BEIGE() {
  return "#e0dbce";
}

function bubble(fill: string) {
  return (
    <svg viewBox="0 0 140 150">
      <path d="M14 46a32 32 0 0 1 32-32h48a32 32 0 0 1 32 32v24a32 32 0 0 1-32 32H66l-30 30 4-30A32 32 0 0 1 14 70z" fill={fill} />
      <circle cx="50" cy="58" r="7" fill={INK} />
      <circle cx="74" cy="58" r="7" fill="#fff" />
      <circle cx="98" cy="58" r="7" fill={INK} />
    </svg>
  );
}

/** End-scene shapes. */
export const Cloud = () => (
  <svg viewBox="0 0 517 104" aria-hidden="true">
    <path d="M30 104a36 36 0 0 1 10-70 62 62 0 0 1 116-14 50 50 0 0 1 92 4 44 44 0 0 1 82 10h110a36 36 0 0 1 40 70z" fill="#fff" />
  </svg>
);
export const HillBack = () => (
  <svg viewBox="0 0 1512 432" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 432V190c120-110 300-150 470-80 130-90 330-110 480-20 150-70 380-50 562 70v272z" fill="currentColor" />
  </svg>
);
export const HillMid = () => (
  <svg viewBox="0 0 1512 215" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 215V90c40-50 110-50 150 0 40-60 130-60 170 0 50-50 120-40 150 10 60-70 150-60 190 0 50-50 130-50 170 0 50-60 140-50 180 10 50-50 120-50 160 0 40-50 110-50 150 0 30-30 62-36 92-20v125z" fill="currentColor" />
  </svg>
);
export const HillFront = () => (
  <svg viewBox="0 0 1512 285" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 285V120c200-50 420-50 620-10 280-60 600-50 892 10v165z" fill="currentColor" />
    {[
      [150, RED],
      [430, PINK],
      [760, YELLOW],
      [1080, BLUE],
      [1340, RED],
    ].map(([x, c]) => (
      <g key={x as number} transform={`translate(${x} 96)`}>
        <path d="M0 0v90" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <path d="M0 50c12-14 26-14 34-6" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <circle r="26" fill={c as string} />
        <circle r="9" fill="#fff" />
      </g>
    ))}
  </svg>
);
