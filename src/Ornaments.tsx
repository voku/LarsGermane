import {useId, type CSSProperties} from 'react';

type SvgProps = Readonly<{className?: string}>;

const AXE_HEAD =
  'M-2.6 -39 C5 -39 14 -42 24 -49 C32 -38 33 -18 23 -3 C20 -14 13 -21 2.6 -23 L-2.6 -23 Z M-2.6 -38 L-7.5 -36.5 L-7.5 -25.5 L-2.6 -24 Z';

const AxeHead = () => (
  <>
    <path d={AXE_HEAD} fill="#d9c9ab" stroke="#2a1508" strokeWidth="1.2" />
    <path d="M24 -49 C32 -38 33 -18 23 -3 C27 -18 27 -35 24 -49 Z" fill="#fff6e2" />
  </>
);

/** A single bearded axe, upright. */
export const Axe = ({className = ''}: SvgProps) => (
  <svg viewBox="-28 -52 56 104" className={className} aria-hidden="true">
    <path d="M-2.2 -44 L2.2 -44 L2.9 50 L-2.9 50 Z" fill="#b57b48" stroke="#2a1508" strokeWidth="1" />
    <AxeHead />
  </svg>
);

/** The same axe with a long shaft, lying flat, blade pointing right. */
const LongAxe = ({className = ''}: SvgProps) => (
  <svg viewBox="-190 -36 244 72" className={className} aria-hidden="true">
    <path d="M-186 -3.2 L44 -2 L44 2 L-186 3.2 Q-190 0 -186 -3.2 Z" fill="#8a5630" stroke="#2a1508" strokeWidth="1" />
    <path d="M-170 -4 h52 v8 h-52 Z" fill="#7c2f1c" stroke="#2a1508" strokeWidth="0.8" />
    <path d="M-164 -4 l5 8 M-154 -4 l5 8 M-144 -4 l5 8 M-134 -4 l5 8 M-124 -4 l5 8" stroke="#e0b878" strokeWidth="1.2" />
    <g transform="rotate(90)">
      <AxeHead />
    </g>
  </svg>
);

const SHIELD_PAINT = [
  ['#7c2f1c', '#c9ab7c'],
  ['#3d4a3a', '#b89a69'],
  ['#5d3a20', '#a98a5c'],
] as const;

/** Round shield. Worn ones are cracked and chipped, sound ones have an unbroken golden rim. */
export const Shield = ({worn, paint = 0, className = ''}: SvgProps & Readonly<{worn: boolean; paint?: number}>) => {
  const [dark, light] = SHIELD_PAINT[paint % SHIELD_PAINT.length];
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill={worn ? '#2c1b10' : dark} />
      {[0, 90, 180, 270].map((angle) => (
        <path key={angle} d="M50 50 L50 6 A44 44 0 0 1 81.1 18.9 Z" fill={worn ? '#6f5940' : light} transform={`rotate(${angle} 50 50)`} />
      ))}
      <path d="M22 14 V86 M36 7 V93 M50 5 V95 M64 7 V93 M78 14 V86" stroke="#1a0d05" strokeWidth="1.1" opacity="0.55" />
      {worn ? (
        <>
          <circle cx="50" cy="50" r="46" fill="none" stroke="#5b524a" strokeWidth="5" strokeDasharray="52 5 31 9 66 4 40 7" />
          <path d="M31 3 L38 20 L32 31 L43 44 M96 38 L80 44 L72 38 L60 49 M62 97 L58 80 L66 70 L57 58 M4 66 L20 62 L27 69 L38 58" fill="none" stroke="#0c0502" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M31 3 L38 20 L32 31 M96 38 L80 44 L72 38 M62 97 L58 80 L66 70" fill="none" stroke="#c9ab7c" strokeWidth="0.8" opacity="0.6" transform="translate(1.8 0.6)" />
        </>
      ) : (
        <>
          <circle cx="50" cy="50" r="46" fill="none" stroke="#6d4d1c" strokeWidth="7.5" />
          <circle cx="50" cy="50" r="46" fill="none" stroke="#ecca88" strokeWidth="5" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <circle key={angle} cx="50" cy="4" r="2.1" fill="#6d4d1c" transform={`rotate(${angle + 22} 50 50)`} />
          ))}
        </>
      )}
      <circle cx="50" cy="50" r="13" fill={worn ? '#6b625a' : '#d3a855'} stroke="#1a0d05" strokeWidth="1.5" />
    </svg>
  );
};

/** Two crossed bearded axes. */
export const CrossedAxes = ({className = ''}: SvgProps) => (
  <svg viewBox="0 0 100 86" className={className} fill="currentColor" aria-hidden="true">
    {[1, -1].map((side) => (
      <g key={side} transform={`translate(50 46) scale(${side} 1) rotate(47)`}>
        <path d="M-1.9 -44 L1.9 -44 L2.6 50 L-2.6 50 Z" />
        <path d={AXE_HEAD} />
      </g>
    ))}
  </svg>
);

const RING_RUNES = [...'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ'];

/** Vegvísir-style compass with a ring of runes. */
export const RuneCompass = ({className = ''}: SvgProps) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" aria-hidden="true">
    <circle cx="50" cy="50" r="48" strokeWidth="1.4" />
    <circle cx="50" cy="50" r="45.6" strokeWidth="0.5" />
    <circle cx="50" cy="50" r="32" strokeWidth="0.6" />
    {RING_RUNES.map((rune, i) => (
      <text
        key={rune}
        x="50"
        y="16.8"
        fontSize="11.5"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        className="font-runic"
        transform={`rotate(${i * 30} 50 50)`}
      >
        {rune}
      </text>
    ))}
    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
      <g key={angle} transform={`rotate(${angle} 50 50)`}>
        <path d="M50 50 V21" strokeWidth="1.3" />
        {angle % 90 === 0 ? <path d="M45 27 L50 21 L55 27 M46 33 H54" /> : <path d="M46.5 26 H53.5 M50 21 m-2.4 0 a2.4 2.4 0 0 1 4.8 0" />}
      </g>
    ))}
    <circle cx="50" cy="50" r="4" fill="currentColor" stroke="none" />
  </svg>
);

/** Viking sword lying flat, blade pointing right. */
export const Sword = ({className = ''}: SvgProps) => {
  const id = useId();
  return (
    <svg viewBox="0 0 300 36" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-steel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0e2c6" />
          <stop offset="0.48" stopColor="#a8977d" />
          <stop offset="0.52" stopColor="#6d5d4a" />
          <stop offset="1" stopColor="#c9b594" />
        </linearGradient>
        <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2c07d" />
          <stop offset="1" stopColor="#7d5a26" />
        </linearGradient>
      </defs>
      <path d="M62 12 L270 13.5 Q286 15 298 18 Q286 21 270 22.5 L62 24 Z" fill={`url(#${id}-steel)`} />
      <path d="M66 18 H232" stroke="#4a3b2c" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
      <path d="M54 3 Q60 1 62 5 L63 31 Q60 35 54 33 Q57 18 54 3 Z" fill={`url(#${id}-brass)`} />
      <rect x="20" y="13" width="36" height="10" rx="2" fill="#4a2a17" />
      <path d="M25 13 l3 10 M32 13 l3 10 M39 13 l3 10 M46 13 l3 10" stroke="#a07a4a" strokeWidth="1.2" />
      <path d="M20 7 Q14 5 12 10 Q3 11 3 18 Q3 25 12 26 Q14 31 20 29 Z" fill={`url(#${id}-brass)`} />
    </svg>
  );
};

export const WaxSeal = ({className = ''}: SvgProps) => {
  const id = useId();
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#b8352a" />
          <stop offset="0.55" stopColor="#8a1a15" />
          <stop offset="1" stopColor="#520b0a" />
        </radialGradient>
      </defs>
      <path
        d="M48 4 C60 1 67 8 77 12 C88 16 90 27 94 38 C99 50 93 58 91 68 C88 80 77 83 69 90 C59 98 48 96 38 94 C26 93 20 84 12 76 C4 67 7 56 5 46 C3 33 12 27 18 18 C26 8 36 8 48 4 Z"
        fill={`url(#${id})`}
      />
      <circle cx="50" cy="50" r="33" fill="none" stroke="#4d0908" strokeWidth="2.4" />
      <circle cx="50" cy="51.4" r="33" fill="none" stroke="#d0564a" strokeWidth="0.9" opacity="0.7" />
      <path d="M35 34 L50 69 L65 34" fill="none" stroke="#d0564a" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" transform="translate(0 1.5)" opacity="0.55" />
      <path d="M35 34 L50 69 L65 34" fill="none" stroke="#4d0908" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

/** Line – diamond – line rule used below the name. */
export const Rule = ({className = ''}: SvgProps) => (
  <div className={`rule ${className}`} aria-hidden="true">
    <i />
    <b />
    <i />
  </div>
);

const band = (side: number, from: number, to: number) => `M60 ${from} C${60 + side * 46} ${from + 8} ${60 + side * 46} ${to - 8} 60 ${to}`;
const LEFT_BAND = `${band(-1, 8, 43)} ${band(1, 43, 77)} ${band(-1, 77, 112)}`;
const RIGHT_BAND = `${band(1, 8, 43)} ${band(-1, 43, 77)} ${band(1, 77, 112)}`;

const Ribbon = ({d, clip}: Readonly<{d: string; clip?: string}>) => (
  <g fill="none" clipPath={clip}>
    <path d={d} stroke="#240d06" strokeWidth="13" />
    <path d={d} stroke="#d3a855" strokeWidth="9.5" />
    <path d={d} stroke="#7a5420" strokeWidth="1.4" />
  </g>
);

/** Illuminated initial I: two ribbons woven around the letter, as in a medieval manuscript. */
export const InitialI = ({className = ''}: SvgProps) => {
  const id = useId();
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-ground`}>
          <stop offset="0" stopColor="#8f3a1e" />
          <stop offset="1" stopColor="#4a160b" />
        </radialGradient>
        <clipPath id={`${id}-upper`}>
          <rect x="40" y="29" width="40" height="28" />
        </clipPath>
        <clipPath id={`${id}-lower`}>
          <rect x="40" y="63" width="40" height="28" />
        </clipPath>
      </defs>
      <rect x="1.5" y="1.5" width="117" height="117" fill={`url(#${id}-ground)`} stroke="#240d06" strokeWidth="3" />
      <Ribbon d={RIGHT_BAND} />
      <Ribbon d={LEFT_BAND} />
      <path
        d="M36 13 H84 V20 C75 21 72 24 72 33 V87 C72 96 75 99 84 100 V107 H36 V100 C45 99 48 96 48 87 V33 C48 24 45 21 36 20 Z"
        fill="#f7e6ca"
        stroke="#240d06"
        strokeWidth="2.6"
      />
      <Ribbon d={RIGHT_BAND} clip={`url(#${id}-upper)`} />
      <Ribbon d={LEFT_BAND} clip={`url(#${id}-lower)`} />
      <path d="M6 6 H114 V114 H6 Z" fill="none" stroke="#e8c27a" strokeWidth="2.4" />
      {[
        [6, 6],
        [114, 6],
        [114, 114],
        [6, 114],
      ].map(([x, y]) => (
        <path key={`${x}-${y}`} d="M0 -7 L7 0 L0 7 L-7 0 Z" transform={`translate(${x} ${y})`} fill="#e8c27a" stroke="#240d06" strokeWidth="1.4" />
      ))}
    </svg>
  );
};

/** Runes cut by hand: every one sits a little differently. */
export const Runes = ({children}: Readonly<{children: string}>) =>
  [...children].map((rune, i) => (
    <span key={i} className="rune" style={{'--i': i, rotate: `${((i * 37) % 9) - 4}deg`, translate: `0 ${((i * 23) % 7) - 3}px`} as CSSProperties}>
      {rune}
    </span>
  ));

type Ornament = 'line' | 'sword' | 'axe' | 'chevron';

const HeadingOrnament = ({kind}: Readonly<{kind: Ornament}>) => {
  if (kind === 'sword') return <Sword className="heading-weapon" />;
  if (kind === 'axe') return <LongAxe className="heading-weapon" />;
  return <span className="heading-ornament" aria-hidden="true" />;
};

export const SectionHeading = ({title, subtitle, ornament = 'line'}: Readonly<{title: string; subtitle: string; ornament?: Ornament}>) => (
  <header className="section-heading" data-ornament={ornament}>
    <div className="section-heading-row">
      <HeadingOrnament kind={ornament} />
      <h2>{title}</h2>
      <HeadingOrnament kind={ornament} />
    </div>
    <p>{subtitle}</p>
  </header>
);
