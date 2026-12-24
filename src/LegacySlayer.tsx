import {useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode} from 'react';
import {ChevronRight, Flame, Pause, Share2} from 'lucide-react';
import {Embers, playStrike} from './Experience';
import {Axe, CrossedAxes, SectionHeading, Shield, WaxSeal} from './Ornaments';
import {impact, LEGACY, leave, LIVES, MODERN, multiplier, newGame, nextRank, RANKS, rankFor, ROUND_MS, strike, tick, type Game, type News, type Target} from './slayer';

const TICK_MS = 100;
const BEST_KEY = 'slayer-best';

const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
};

/** Lets long names wrap after an underscore, so that they fit on a shield. */
const breakable = (code: string): ReactNode[] =>
  code.split('_').flatMap((part, i, parts) => (i === parts.length - 1 ? [part] : [`${part}_`, part && <wbr key={i} />]));

const ShieldFace = ({target}: Readonly<{target: Pick<Target, 'relic' | 'paint'>}>) => (
  <>
    <Shield worn={target.relic.legacy} paint={target.paint} className="slayer-shield" />
    <code className="slayer-label">{breakable(target.relic.code)}</code>
  </>
);

const SPLINTERS = Array.from({length: 11}, (_, i) => ({'--turn': `${i * 33 - 14}deg`, '--reach': `${62 + ((i * 29) % 52)}px`}) as CSSProperties);

/** Shields that hover over the village until somebody picks up the axe. */
const DECOYS = [
  {relic: LEGACY[0], paint: 0, x: 10, y: 27, hit: true},
  {relic: MODERN[1], paint: 0, x: 88, y: 24, hit: false},
  {relic: LEGACY[1], paint: 1, x: 90, y: 74, hit: false},
  {relic: MODERN[0], paint: 1, x: 12, y: 78, hit: false},
] as const;

const Decoys = () =>
  DECOYS.map(({relic, paint, x, y, hit}, i) => (
    <div key={relic.code} className="slayer-decoy" style={{left: `${x}%`, top: `${y}%`, animationDelay: `${i * -1.7}s`}}>
      <div className="slayer-face">
        <ShieldFace target={{relic, paint}} />
        {hit && <Axe className="slayer-stuck" />}
      </div>
    </div>
  ));

type TargetViewProps = Readonly<{target: Target; lanes: number; onHit: (target: Target, el: Element) => void; onLeave: (id: number) => void}>;

const TargetView = ({target, lanes, onHit, onLeave}: TargetViewProps) => {
  const style = {
    '--x': `${((target.lane + 0.5) / lanes) * 100}cqw`,
    '--lanes': lanes,
    '--drift': target.drift,
    '--peak': target.peak,
    '--flight': `${Math.round(target.flight)}ms`,
  } as CSSProperties;
  return (
    <div
      className="slayer-target"
      data-lane={target.lane}
      data-state={target.state}
      style={style}
      onPointerDown={(e) => {
        e.stopPropagation();
        onHit(target, e.currentTarget);
      }}
      onAnimationEnd={(e) => {
        // Flash and splinters end before the halves have fallen, and their event bubbles up to here.
        if (!(e.target as Element).matches('.slayer-flash, .slayer-splinter')) onLeave(target.id);
      }}
    >
      <div className="slayer-tilt">
        {target.state === 'split' ? (
          <>
            <div className="slayer-half" data-side="left">
              <ShieldFace target={target} />
            </div>
            <div className="slayer-half" data-side="right">
              <ShieldFace target={target} />
            </div>
            <i className="slayer-flash" />
            {SPLINTERS.map((style, i) => (
              <i key={i} className="slayer-splinter" style={style} />
            ))}
            <span className="slayer-points">+{target.points}</span>
          </>
        ) : (
          <div className="slayer-face">
            <ShieldFace target={target} />
            <kbd className="slayer-key">{target.lane + 1}</kbd>
          </div>
        )}
      </div>
    </div>
  );
};

const NewsLine = ({news}: Readonly<{news: News | null}>) => {
  if (!news) return <>Rissige Schilde sind Altlasten. Goldrand bleibt stehen.</>;
  const {relic, kind} = news;
  if (relic.legacy === false) {
    return (
      <>
        Halt! <code>{relic.code}</code> ist modern, seit PHP {relic.since} dabei.
      </>
    );
  }
  return kind === 'escaped' ? (
    <>
      <code>{relic.code}</code> ist in die Produktion entkommen.
    </>
  ) : (
    <>
      <code>{relic.code}</code> {relic.fate}. Heute: <code>{relic.now}</code>
    </>
  );
};

const share = async (text: string): Promise<string> => {
  const url = `${location.origin}${import.meta.env.BASE_URL}#slayer`;
  try {
    if (navigator.share) {
      await navigator.share({title: 'Legacy Slayer', text, url});
      return 'Geteilt';
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    return 'Kopiert';
  } catch (error) {
    return error instanceof DOMException && error.name === 'AbortError' ? 'Teilen' : 'Nicht möglich';
  }
};

const Result = ({game, best, isRecord, onRestart}: Readonly<{game: Game; best: number; isRecord: boolean; onRestart: () => void}>) => {
  const [shareLabel, setShareLabel] = useState('Teilen');
  // The panel opens under the player's finger: a throw that is still on its way must not press a button.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setArmed(true), 500);
    return () => clearTimeout(timer);
  }, []);
  const rank = rankFor(game.score);
  const next = nextRank(game.score);
  const kills = `${game.kills} ${game.kills === 1 ? 'Altlast' : 'Altlasten'}`;
  return (
    <>
      <div className="slayer-crest" aria-hidden="true">
        <Shield worn={false} />
        <CrossedAxes />
      </div>
      {isRecord && (
        <div className="slayer-seal" aria-hidden="true">
          <WaxSeal />
          <span>Rekord</span>
        </div>
      )}
      <p className="card-kicker">{game.lives > 0 ? 'Die Zeit ist um' : 'Zu viel modernen Code erwischt'}</p>
      <h3 className="slayer-rank">{rank.title}</h3>
      <p className="text-lg leading-snug">{rank.line}</p>
      <dl className="slayer-stats">
        <div>
          <dt>Punkte</dt>
          <dd>{game.score}</dd>
        </div>
        <div>
          <dt>Erlegt</dt>
          <dd>{game.kills}</dd>
        </div>
        <div>
          <dt>{isRecord ? 'Neuer Rekord' : 'Rekord'}</dt>
          <dd>{best}</dd>
        </div>
      </dl>
      <div className="slayer-ladder">
        <p aria-hidden="true">
          {[...RANKS].reverse().map((r) => (
            <i key={r.title} data-reached={game.score >= r.from} data-current={r === rank} title={r.title} />
          ))}
        </p>
        <p>{next ? `Noch ${next.from - game.score} Punkte bis ${next.title}` : 'Höher geht es in diesem Dorf nicht.'}</p>
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button type="button" className="btn btn-wood" disabled={!armed} onClick={onRestart}>
          Noch mal
        </button>
        <button
          type="button"
          className="btn btn-parchment"
          disabled={!armed}
          onClick={async () => setShareLabel(await share(`Ich habe ${kills} aus PHP erlegt. Mein Rang: ${rank.title}. Schaffst du mehr als ${game.score} Punkte?`))}
        >
          <Share2 size={18} aria-hidden="true" />
          <span aria-live="polite">{shareLabel}</span>
        </button>
      </div>
    </>
  );
};

/** What the visitor brought down, with today's replacement for each. */
const Loot = ({game}: Readonly<{game: Game}>) => (
  <div className="paper mt-8 px-5 py-8 md:px-10" style={{'--shift': '-420px'} as CSSProperties}>
    <h3 className="card-title text-center uppercase">Deine Beute</h3>
    <ul className="slayer-loot">
      {game.slain.map((relic) => (
        <li key={relic.code}>
          <code>{relic.code}</code>
          <span>
            {relic.fate}, heute <code>{relic.now}</code>
          </span>
        </li>
      ))}
    </ul>
    <p className="mt-7 text-center text-xl font-semibold text-balance">Läuft davon bei euch noch etwas in Produktion?</p>
    <p className="mt-4 text-center">
      <a href="#contact" className="btn btn-wood">
        Lass uns reden
        <ChevronRight size={20} aria-hidden="true" />
      </a>
    </p>
  </div>
);

type AxeThrow = Readonly<{id: number; x: number; y: number; target: Target | null}>;

export const LegacySlayer = () => {
  const [game, setGame] = useState<Game>(() => newGame(3, 'ready'));
  const [axes, setAxes] = useState<readonly AxeThrow[]>([]);
  const [best, setBest] = useState(readBest);
  const [isRecord, setIsRecord] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const throws = useRef(0);
  const {phase} = game;

  const start = () => {
    const width = field.current?.clientWidth ?? 0;
    setAxes([]);
    setIsRecord(false);
    setGame(newGame(width < 620 ? 3 : width < 900 ? 4 : 5));
    frame.current?.scrollIntoView({block: 'start'});
  };
  const pause = useCallback(() => setGame((g) => (g.phase === 'playing' ? {...g, phase: 'paused'} : g)), []);
  const resume = useCallback(() => setGame((g) => (g.phase === 'paused' ? {...g, phase: 'playing'} : g)), []);

  const throwAxe = useCallback((clientX: number, clientY: number, target: Target | null) => {
    const box = field.current?.getBoundingClientRect();
    if (!box) return;
    if (target) setGame((g) => strike(g, target.id));
    setAxes((all) => [...all, {id: throws.current++, x: clientX - box.left, y: clientY - box.top, target}]);
  }, []);

  const hit = useCallback(
    (target: Target, el: Element) => {
      if (target.state !== 'flying') return;
      const box = el.getBoundingClientRect();
      throwAxe(box.left + box.width / 2, box.top + box.height / 2, target);
    },
    [throwAxe],
  );

  const land = (axe: AxeThrow) => {
    setAxes((all) => all.filter((a) => a.id !== axe.id));
    if (!axe.target) return;
    const {id, relic} = axe.target;
    playStrike(relic.legacy);
    setGame((g) => impact(g, id));
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const dt = Math.min(now - last, TICK_MS * 3);
      last = now;
      setGame((g) => tick(g, dt));
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [phase]);

  // Anything that takes the visitor's eyes off the arena pauses the round.
  useEffect(() => {
    if (phase !== 'playing' || !frame.current) return;
    const el = frame.current;
    const onHidden = () => document.hidden && pause();
    const onOutside = (e: Event) => !el.contains(e.target as Node) && pause();
    const io = new IntersectionObserver(([entry]) => entry.intersectionRatio < 0.25 && pause(), {threshold: [0.25]});
    const watch = setTimeout(() => io.observe(el), 1000); // after the smooth scroll to the arena
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('blur', pause);
    window.addEventListener('pointerdown', onOutside);
    document.addEventListener('focusin', onOutside);
    return () => {
      clearTimeout(watch);
      io.disconnect();
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('blur', pause);
      window.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('focusin', onOutside);
    };
  }, [phase, pause]);

  // On window, because the focus may be anywhere after a click has paused the round.
  useEffect(() => {
    if (phase !== 'paused') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.repeat || !frame.current) return;
      if (e.target instanceof Element && e.target.closest('[role=dialog], .nav')) return; // closes that one instead
      const {top, bottom, height} = frame.current.getBoundingClientRect();
      const inView = Math.min(bottom, window.innerHeight) - Math.max(top, 0);
      if (inView > height / 2) resume();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, resume]);

  const {targets} = game;
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || ['Control', 'Alt', 'Meta', 'Shift'].includes(e.key)) return;
      if (e.key === 'Escape' || e.ctrlKey || e.metaKey || e.altKey) {
        pause();
        return;
      }
      if (e.key === ' ' && e.target === frame.current) e.preventDefault(); // would scroll the arena away
      const target = targets.find((t) => String(t.lane + 1) === e.key);
      const el = target && field.current?.querySelector(`[data-lane="${target.lane}"]`);
      if (!target || !el || !field.current) return;
      // Nobody can aim at a shield that is still below the edge.
      const {top, height} = el.getBoundingClientRect();
      if (top + height / 2 < field.current.getBoundingClientRect().bottom) hit(target, el);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, targets, hit, pause]);

  useEffect(() => {
    if (phase === 'playing') frame.current?.focus({preventScroll: true});
    // Leave the focus alone if the round was paused by something else that needs it, such as quick navigation.
    const {activeElement} = document;
    const isFree = activeElement === document.body || frame.current?.contains(activeElement);
    if (!isFree) return;
    if (phase === 'paused') panel.current?.querySelector('button')?.focus({preventScroll: true});
    if (phase === 'over') panel.current?.focus({preventScroll: true});
  }, [phase]);

  const {score} = game;
  useEffect(() => {
    if (phase !== 'over') return;
    // The stored value may come from another tab; without storage only the one in memory is left.
    const previous = Math.max(best, readBest());
    setBest(Math.max(previous, score));
    if (score <= previous) return;
    setIsRecord(true);
    try {
      localStorage.setItem(BEST_KEY, String(score));
    } catch {
      /* storage unavailable */
    }
  }, [phase, score, best]);

  const seconds = Math.ceil(game.left / 1000);
  const factor = multiplier(game.streak);

  return (
    <section id="slayer" className="section">
      <div className="wrap">
        <SectionHeading ornament="axe" title="Legacy Slayer" subtitle="Wirf die Axt auf Altlasten aus der PHP-Geschichte" />

        <div ref={frame} className="slayer" data-phase={phase} data-hurt={game.lives < LIVES ? game.lives : undefined} tabIndex={-1} role="group" aria-label="Spiel: Legacy Slayer">
          <div className="slayer-hud">
            <p>
              <span className="sr-only">Punkte: </span>
              {game.score}
              <span className="slayer-factor" data-active={factor > 1}>
                ×{factor}
              </span>
            </p>
            <p className="flex justify-center gap-1" role="img" aria-label={`Noch ${game.lives} von ${LIVES} Fackeln`}>
              {Array.from({length: LIVES}, (_, i) => (
                <Flame key={i} size={24} className="slayer-torch" data-lit={i < game.lives} aria-hidden="true" />
              ))}
            </p>
            <div className="flex items-center justify-end gap-1">
              <span role="timer" aria-label={`Noch ${seconds} ${seconds === 1 ? 'Sekunde' : 'Sekunden'}`}>
                {seconds}&#8239;s
              </span>
              <button type="button" className="icon-btn" onClick={pause} disabled={phase !== 'playing'} aria-label="Pause">
                <Pause size={20} aria-hidden="true" />
              </button>
            </div>
            <i className="slayer-clock" style={{scale: `${game.left / ROUND_MS} 1`}} aria-hidden="true" />
          </div>

          <div
            ref={field}
            className="slayer-field"
            aria-hidden="true"
            onPointerDown={(e: ReactPointerEvent) => {
              if (phase === 'playing') throwAxe(e.clientX, e.clientY, null);
            }}
          >
            <img src={`${import.meta.env.BASE_URL}images/contact-bg.webp`} alt="" loading="lazy" draggable={false} className="slayer-night" />
            <Embers count={26} />
            {targets.map((target) => (
              <TargetView key={target.id} target={target} lanes={game.lanes} onHit={hit} onLeave={(id) => setGame((g) => leave(g, id))} />
            ))}
            {phase === 'ready' && <Decoys />}
            {factor > 1 && phase !== 'over' && (
              <span key={factor} className="slayer-shout">
                ×{factor}
              </span>
            )}
            {phase !== 'over' && axes.map((axe) => (
              <div key={axe.id} className="slayer-axe" data-miss={!axe.target} style={{'--to-x': `${axe.x}px`, '--to-y': `${axe.y}px`} as CSSProperties} onAnimationEnd={() => land(axe)}>
                <Axe className="h-full w-full" />
              </div>
            ))}
          </div>

          <p className="slayer-news" data-kind={game.news?.kind} role="status">
            <span>
              <NewsLine news={game.news} />
            </span>
          </p>

          {phase !== 'playing' && (
            <div className="slayer-overlay">
              <div
                ref={panel}
                className="paper slayer-panel"
                tabIndex={-1}
              >
                {phase === 'ready' && (
                  <>
                    <p className="sr-only">Ein visuelles Reaktionsspiel: Die fliegenden Schilde werden nicht vorgelesen.</p>
                    <div className="slayer-guide">
                      <figure>
                        <Shield worn />
                        <figcaption>
                          <strong>Rissig?</strong> Axt drauf!
                        </figcaption>
                      </figure>
                      <figure>
                        <Shield worn={false} />
                        <figcaption>
                          <strong>Goldrand?</strong> Verschonen!
                        </figcaption>
                      </figure>
                    </div>
                    <button type="button" className="btn btn-wood slayer-start" onClick={start}>
                      <Axe className="h-9 w-auto" />
                      Zur Axt greifen
                    </button>
                    <p className="mt-3 text-lg leading-snug text-balance">
                      Du hast {ROUND_MS / 1000} Sekunden. <span className="slayer-touch-hint">Antippen genügt.</span>
                      <span className="slayer-keys-hint">Klick auf den Schild oder drück seine Zahl.</span>
                      {best > 0 && <strong className="block">Dein Rekord: {best} Punkte</strong>}
                    </p>
                  </>
                )}
                {phase === 'paused' && (
                  <>
                    <h3 className="slayer-rank">Rast am Feuer</h3>
                    <p className="text-lg">Der Legacy-Code läuft nicht weg. Leider.</p>
                    <button type="button" className="btn btn-wood mt-4" onClick={resume}>
                      Weiter
                    </button>
                    <p className="slayer-keys-hint mt-3 text-base">
                      oder <kbd className="slayer-kbd">Esc</kbd>
                    </p>
                  </>
                )}
                {phase === 'over' && <Result game={game} best={best} isRecord={isRecord} onRestart={start} />}
              </div>
            </div>
          )}
        </div>

        {phase === 'over' && game.slain.length > 0 && <Loot game={game} />}
      </div>
    </section>
  );
};
