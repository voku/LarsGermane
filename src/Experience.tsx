import {useCallback, useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform} from 'motion/react';
import {ArrowUpRight, Command, Flame, FlameKindling} from 'lucide-react';
import {RuneCompass, Runes} from './Ornaments';

export const SECTIONS = [
  {id: 'about', label: 'Über mich', hint: 'Wer ist voku?', rune: 'ᛗ'},
  {id: 'experience', label: 'Berufsweg', hint: 'Vom Linux-Betrieb zur Architektur', rune: 'ᚱ'},
  {id: 'projects', label: 'Projekte', hint: 'Open Source & Agent Engineering', rune: 'ᚲ'},
  {id: 'skills', label: 'Fähigkeiten', hint: 'Stack & Schwerpunkte', rune: 'ᚢ'},
  {id: 'slayer', label: 'Legacy Slayer', hint: 'Wirf die Axt', rune: 'ᛏ'},
  {id: 'education', label: 'Ausbildung', hint: 'Fundament', rune: 'ᚨ'},
  {id: 'contact', label: 'Kontakt', hint: 'Lass uns sprechen', rune: 'ᚷ'},
] as const;

const LINKS = [
  {label: 'GitHub', hint: 'voku', href: 'https://github.com/voku'},
  {label: 'LinkedIn', hint: 'larsmoelleken', href: 'https://www.linkedin.com/in/larsmoelleken/'},
  {label: 'Blog', hint: 'suckup.de', href: 'https://suckup.de/'},
  {label: 'E-Mail', hint: 'lars@moelleken.org', href: 'mailto:lars@moelleken.org'},
] as const;

const useCoarsePointer = () =>
  useMemo(() => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches, []);

/** Smooth scroll, or an instant jump for visitors who prefer reduced motion. */
export const goTo = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'});
  history.replaceState(null, '', `#${id}`);
};

/* ------------------------------------------------------------------ */
/* Ember particles: a canvas of rising sparks that react to the cursor */
/* ------------------------------------------------------------------ */
export const Embers = ({className = '', count = 70}: Readonly<{className?: string; count?: number}>) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || reduce) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    const mouse = {x: -999, y: -999};
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const spawn = (initial: boolean) => ({
      x: Math.random() * w,
      y: initial ? Math.random() * h : h + 10,
      r: 1 + Math.random() * 1.6,
      vy: 0.25 + Math.random() * 0.9,
      sway: Math.random() * Math.PI * 2,
      life: Math.random(),
    });
    resize();
    const parts = Array.from({length: count}, () => spawn(true));

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(canvas);
    window.addEventListener('pointermove', onMove, {passive: true});
    window.addEventListener('resize', resize);

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.y -= p.vy;
        p.x += Math.sin(t / 900 + p.sway) * 0.4;
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 130 * 130) {
          const f = (1 - Math.sqrt(d2) / 130) * 2.2;
          p.x += (dx / (Math.sqrt(d2) + 1)) * f;
          p.y += (dy / (Math.sqrt(d2) + 1)) * f;
        }
        const fade = Math.min(1, p.y / (h * 0.5));
        const flicker = 0.6 + 0.4 * Math.sin(t / 160 + p.sway * 7);
        const a = Math.max(0, fade) * flicker;
        ctx.fillStyle = `rgba(255,200,120,${a * 0.85})`;
        ctx.fillRect(p.x, p.y, p.r, p.r);
        if (p.y < -10) parts[i] = spawn(false);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', resize);
    };
  }, [count, reduce]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
};

/* ------------------------------------------------------------------ */
/* Scroll progress bar + rune-marked section rail                      */
/* ------------------------------------------------------------------ */
export const ScrollProgress = () => {
  const {scrollYProgress} = useScroll();
  const scaleX = useSpring(scrollYProgress, {stiffness: 120, damping: 28, mass: 0.3});
  return <motion.div aria-hidden="true" className="scroll-progress" style={{scaleX}} />;
};

let scrollLocks = 0;

/** Stops the page from scrolling while any overlay is active; the last one to close releases it. */
export const useScrollLock = (active: boolean) =>
  useEffect(() => {
    if (!active) return;
    scrollLocks++;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      scrollLocks--;
      if (scrollLocks === 0) document.documentElement.style.overflow = '';
    };
  }, [active]);

/** Id of the section in the middle of the viewport; empty while the hero is showing. */
export const useActiveSection = () => {
  const [active, setActive] = useState<string>('');
  useEffect(() => {
    const els = ['start', ...SECTIONS.map((s) => s.id)].map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id === 'start' ? '' : e.target.id));
      },
      {rootMargin: '-45% 0px -50% 0px'},
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
};

export const SectionRail = ({active}: Readonly<{active: string}>) => (
  <nav aria-label="Abschnitte" className="section-rail" data-visible={active !== ''}>
    {SECTIONS.map((s) => (
      <button key={s.id} type="button" onClick={() => goTo(s.id)} data-active={active === s.id} aria-label={s.label} className="rail-dot">
        <span className="rail-label">{s.label}</span>
      </button>
    ))}
  </nav>
);

/* ------------------------------------------------------------------ */
/* Reveal + Tilt                                                       */
/* ------------------------------------------------------------------ */
export const Reveal = ({children, delay = 0, className = ''}: Readonly<{children: ReactNode; delay?: number; className?: string}>) => {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : {opacity: 0, y: 32}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, margin: '-80px 0px'}}
      transition={{duration: 0.7, delay, ease: [0.22, 1, 0.36, 1]}}
    >
      {children}
    </motion.div>
  );
};

/** Slight 3D tilt towards the cursor — pure CSS variables, no re-render. */
export const Tilt = ({children, className = ''}: Readonly<{children: ReactNode; className?: string}>) => {
  const ref = useRef<HTMLDivElement>(null);
  const coarse = useCoarsePointer();
  const onMove = useCallback((e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${(0.5 - py) * 8}deg`);
    el.style.setProperty('--ry', `${(px - 0.5) * 9}deg`);
  }, []);
  const reset = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }, []);
  return (
    <div className={`tilt-wrap ${className}`} onPointerMove={coarse ? undefined : onMove} onPointerLeave={reset}>
      <div ref={ref} className="tilt">
        {children}
      </div>
    </div>
  );
};

/** A beam across the page. Its runes catch fire while it scrolls into view. */
export const RuneBeam = ({children}: Readonly<{children: string}>) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const {scrollYProgress} = useScroll({target: ref, offset: ['start 92%', 'start 42%']});
  const burning = useTransform(scrollYProgress, (p) => `inset(-60% ${(1 - p) * 100}% -60% 0)`);
  return (
    <div ref={ref} className="beam" aria-hidden="true">
      <p>
        <Runes>{children}</Runes>
      </p>
      <motion.p className="beam-lit" style={reduce ? undefined : {clipPath: burning}}>
        <Runes>{children}</Runes>
      </motion.p>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Ambient soundscape (Web Audio, synthesized, opt-in)                 */
/* ------------------------------------------------------------------ */
/** Context for short effects; set only while the visitor has sound switched on. */
let effects: AudioContext | null = null;

/** Axe meets shield: a dull thud when it splits, a clank when it holds. */
export const playStrike = (splits: boolean) => {
  if (!effects) return;
  const t = effects.currentTime;
  const osc = effects.createOscillator();
  const gain = effects.createGain();
  osc.type = splits ? 'triangle' : 'square';
  osc.frequency.setValueAtTime(splits ? 190 : 640, t);
  osc.frequency.exponentialRampToValueAtTime(splits ? 45 : 430, t + 0.16);
  gain.gain.setValueAtTime(splits ? 0.5 : 0.12, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
  osc.connect(gain).connect(effects.destination);
  osc.start(t);
  osc.stop(t + 0.25);
};

export const SoundToggle = () => {
  const [on, setOn] = useState(false);
  const audio = useRef<{ctx: AudioContext; gain: GainNode} | null>(null);

  const start = () => {
    const ctx = new AudioContext();
    const gain = ctx.createGain();
    gain.gain.value = 0;
    // Crackling fire: filtered noise with random amplitude bursts.
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02; // brown noise = wind / low roar
      d[i] = last * 3.5 + (Math.random() > 0.9993 ? (Math.random() - 0.5) * 1.6 : 0); // sparse crackles
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1400;
    src.connect(lp).connect(gain).connect(ctx.destination);
    src.start();
    gain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 2);
    audio.current = {ctx, gain};
  };

  const toggle = async () => {
    if (!on) {
      if (!audio.current) start();
      await audio.current?.ctx.resume();
      audio.current?.gain.gain.linearRampToValueAtTime(0.35, audio.current.ctx.currentTime + 1);
    } else if (audio.current) {
      audio.current.gain.gain.linearRampToValueAtTime(0, audio.current.ctx.currentTime + 0.6);
    }
    effects = on ? null : (audio.current?.ctx ?? null);
    setOn(!on);
  };

  useEffect(
    () => () => {
      effects = null;
      void audio.current?.ctx.close();
    },
    [],
  );

  const label = `Sound ${on ? 'aus' : 'an'} (Lagerfeuer und Axtwürfe)`;
  return (
    <button type="button" onClick={toggle} aria-pressed={on} aria-label={label} title={label} className="icon-btn">
      {on ? <Flame size={22} aria-hidden="true" /> : <FlameKindling size={22} aria-hidden="true" />}
    </button>
  );
};

/* ------------------------------------------------------------------ */
/* Command palette (⌘K / Ctrl+K)                                       */
/* ------------------------------------------------------------------ */
export const CommandPalette = ({onOpen}: Readonly<{onOpen: () => void}>) => {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const list = useRef<HTMLUListElement>(null);

  const items = useMemo(
    () => [
      ...SECTIONS.map((s) => ({key: s.id as string, label: s.label as string, hint: s.hint as string, rune: s.rune as string | null, run: () => goTo(s.id)})),
      ...LINKS.map((l) => ({key: l.href, label: l.label, hint: l.hint, rune: null, run: () => window.open(l.href, l.href.startsWith('mailto') ? '_self' : '_blank', 'noreferrer')})),
    ],
    [],
  );
  const results = items.filter((i) => `${i.label} ${i.hint}`.toLowerCase().includes(q.toLowerCase()));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    if (open) {
      setQ('');
      setIdx(0);
      onOpen();
    }
  }, [open, onOpen]);
  // Low windows clip the list.
  useEffect(() => {
    list.current?.querySelector('[data-active="true"]')?.scrollIntoView({block: 'nearest', behavior: 'instant'});
  }, [open, idx, q]);

  const choose = (i: number) => {
    results[i]?.run();
    setOpen(false);
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="icon-btn hidden sm:inline-flex" aria-label="Schnellnavigation öffnen (Strg+K)" title="Schnellnavigation (Strg/⌘ + K)">
        <Command size={20} aria-hidden="true" />
      </button>
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div className="palette-backdrop" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} onClick={() => setOpen(false)}>
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Schnellnavigation"
                className="palette"
                initial={{y: -20, scale: 0.97, opacity: 0}}
                animate={{y: 0, scale: 1, opacity: 1}}
                exit={{y: -10, scale: 0.98, opacity: 0}}
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setIdx(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setIdx((i) => Math.min(i + 1, results.length - 1));
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setIdx((i) => Math.max(i - 1, 0));
                    } else if (e.key === 'Enter') choose(idx);
                  }}
                  placeholder="Wohin soll die Reise gehen?"
                  className="palette-input"
                />
                <ul ref={list}>
                  {results.map((r, i) => (
                    <li key={r.key}>
                      <button type="button" data-active={i === idx} onMouseMove={() => setIdx(i)} onClick={() => choose(i)} className="palette-item">
                        <span className="medallion" aria-hidden="true">
                          {r.rune ?? <ArrowUpRight size={18} />}
                        </span>
                        <span className="palette-label">{r.label}</span>
                        <span className="palette-hint">{r.hint}</span>
                      </button>
                    </li>
                  ))}
                  {results.length === 0 && <li className="p-6 text-center">Hier endet die Karte. Kein Treffer.</li>}
                </ul>
                <p className="palette-keys" aria-hidden="true">
                  <span>
                    <kbd>↑</kbd> <kbd>↓</kbd> Wählen
                  </span>
                  <span>
                    <kbd>↵</kbd> Reisen
                  </span>
                  <span>
                    <kbd>Esc</kbd> Schließen
                  </span>
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Intro: a wooden gate that swings open onto the village              */
/* ------------------------------------------------------------------ */
const GATE_MS = 2000;
const GATE_EASE = [0.76, 0, 0.24, 1] as const;

export const Intro = ({onOpen}: Readonly<{onOpen: () => void}>) => {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(() => {
    try {
      return !reduce && !sessionStorage.getItem('intro-seen');
    } catch {
      return !reduce;
    }
  });
  useScrollLock(show);
  useEffect(() => {
    if (!show) {
      onOpen();
      return;
    }
    const t = setTimeout(() => setShow(false), GATE_MS);
    try {
      sessionStorage.setItem('intro-seen', '1');
    } catch {
      /* storage unavailable */
    }
    return () => clearTimeout(t);
  }, [show, onOpen]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="intro" exit="open" onClick={() => setShow(false)} aria-hidden="true">
          {(['left', 'right'] as const).map((side) => (
            <motion.div
              key={side}
              className="gate"
              data-side={side}
              variants={{open: {x: side === 'left' ? '-103%' : '103%'}}}
              transition={{duration: 1, delay: 0.12, ease: GATE_EASE}}
            />
          ))}
          <motion.div className="intro-crest" variants={{open: {opacity: 0, scale: 1.25}}} transition={{duration: 0.4}}>
            <RuneCompass className="intro-compass" />
            <p className="intro-name">
              <Runes>ᛚᚨᚱᛊ ᛗᛟᛖᛚᛚᛖᚲᛖᚾ</Runes>
            </p>
            <p className="intro-line">Betritt das Dorf</p>
          </motion.div>
          <Embers count={50} />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
