/** Rules of the "Legacy Slayer" game. Pure functions only; rendering lives in LegacySlayer.tsx. */

type Legacy = Readonly<{code: string; legacy: true; fate: string; now: string}>;
type Modern = Readonly<{code: string; legacy: false; since: string}>;
export type Relic = Legacy | Modern;

const removed = (code: string, version: string, now: string): Legacy => ({code, legacy: true, fate: `in PHP ${version} entfernt`, now});
const deprecated = (code: string, version: string, now: string): Legacy => ({code, legacy: true, fate: `seit PHP ${version} veraltet`, now});
const modern = (code: string, since: string): Modern => ({code, legacy: false, since});

/**
 * Every version number was checked against php.net (manual, migration guides, changelogs) or
 * php-src/UPGRADING. Please do the same for new entries: the players are PHP developers.
 */
export const LEGACY: readonly Legacy[] = [
  removed('mysql_query()', '7.0', 'PDO::prepare()'),
  removed('ereg()', '7.0', 'preg_match()'),
  removed('split()', '7.0', 'preg_split()'),
  removed('create_function()', '8.0', 'fn() =>'),
  removed('each()', '8.0', 'foreach'),
  removed('register_globals', '5.4', '$_POST'),
  removed('magic_quotes_gpc', '5.4', 'Prepared Statements'),
  removed('__autoload()', '8.0', 'spl_autoload_register()'),
  removed('money_format()', '8.0', 'NumberFormatter'),
  removed('$HTTP_POST_VARS', '5.4', '$_POST'),
  removed('call_user_method()', '7.0', 'call_user_func()'),
  removed('$str{0}', '8.0', '$str[0]'),
  removed('$php_errormsg', '8.0', 'error_get_last()'),
  removed('is_real()', '8.0', 'is_float()'),
  removed('(unset) $x', '8.0', 'null'),
  removed('=& new Foo', '7.0', '= new Foo'),
  removed('<% %>', '7.0', '<?php ?>'),
  deprecated('utf8_encode()', '8.2', 'mb_convert_encoding()'),
  deprecated('strftime()', '8.1', 'IntlDateFormatter'),
];

export const MODERN: readonly Modern[] = [
  modern('match', '8.0'),
  modern('enum', '8.1'),
  modern('readonly', '8.1'),
  modern('str_contains()', '8.0'),
  modern('fn() =>', '7.4'),
  modern('?->', '8.0'),
  modern('never', '8.1'),
  modern('strict_types', '7.0'),
  modern('random_int()', '7.0'),
  modern('??=', '7.4'),
  modern('array_is_list()', '8.1'),
  modern('#[Override]', '8.3'),
  modern('json_validate()', '8.3'),
  modern('array_find()', '8.4'),
  modern('|>', '8.5'),
];

export const ROUND_MS = 45_000;
export const LIVES = 3;
const MODERN_SHARE = 0.3;
const DECK_SIZE = 80;

/** One shield, fully decided before the round starts. Drift (-0.5 to 0.5) and peak (0 to 1) scale with the arena. */
type Spawn = Readonly<{relic: Relic; lot: number; drift: number; peak: number; paint: number}>;

/** flying → struck (axe on its way) → split | blocked → gone. */
export type Target = Spawn & Readonly<{id: number; lane: number; flight: number; state: 'flying' | 'struck' | 'split' | 'blocked'; points: number}>;

export type News = Readonly<{relic: Relic; kind: 'slain' | 'spared' | 'escaped'}>;

export type Game = Readonly<{
  phase: 'ready' | 'playing' | 'paused' | 'over';
  left: number;
  wait: number;
  deck: readonly Spawn[];
  dealt: number;
  lanes: number;
  targets: readonly Target[];
  /** Ids of all shields an axe was thrown at, in that order. */
  thrown: readonly number[];
  score: number;
  streak: number;
  lives: number;
  slain: readonly Legacy[];
  kills: number;
  news: News | null;
}>;

const shuffle = <T>(items: readonly T[], random: () => number): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/** Deals from a shuffled pile and reshuffles once it is used up, so nothing repeats early. */
const pile = <T>(items: readonly T[], random: () => number) => {
  let rest: T[] = [];
  return (): T => {
    if (rest.length === 0) rest = shuffle(items, random);
    return rest.pop()!;
  };
};

const makeDeck = (random: () => number): Spawn[] => {
  const nextLegacy = pile<Relic>(LEGACY, random);
  const nextModern = pile<Relic>(MODERN, random);
  return Array.from({length: DECK_SIZE}, (_, i) => ({
    // The first two are always legacy, so that nobody opens with a mistake.
    relic: i > 1 && random() < MODERN_SHARE ? nextModern() : nextLegacy(),
    lot: Math.floor(random() * 1000),
    drift: random() - 0.5,
    peak: 0.72 + random() * 0.28,
    paint: Math.floor(random() * 3),
  }));
};

export const newGame = (lanes: number, phase: Game['phase'] = 'playing', random: () => number = Math.random): Game => ({
  phase,
  left: ROUND_MS,
  wait: 300,
  deck: makeDeck(random),
  dealt: 0,
  lanes,
  targets: [],
  thrown: [],
  score: 0,
  streak: 0,
  lives: LIVES,
  slain: [],
  kills: 0,
  news: null,
});

export const multiplier = (streak: number) => Math.min(4, 1 + Math.floor(streak / 5));

export const tick = (g: Game, dt: number): Game => {
  if (g.phase !== 'playing') return g;
  const left = g.left - dt;
  if (left <= 0) {
    // Axes already in the air still count, in the order they were thrown. The others landed before.
    const landed = g.thrown.reduce(impact, g);
    return {...landed, left: 0, phase: 'over', targets: []};
  }
  const wait = g.wait - dt;
  if (wait > 0) return {...g, left, wait};

  const busy = new Set(g.targets.map((t) => t.lane));
  const free = Array.from({length: g.lanes}, (_, lane) => lane).filter((lane) => !busy.has(lane));
  if (free.length === 0) return {...g, left, wait: 0};

  const spawn = g.deck[g.dealt % g.deck.length];
  const progress = 1 - left / ROUND_MS;
  const target: Target = {...spawn, id: g.dealt, lane: free[spawn.lot % free.length], flight: 3600 - 1200 * progress, state: 'flying', points: 0};
  return {...g, left, wait: 1050 - 550 * progress, dealt: g.dealt + 1, targets: [...g.targets, target]};
};

const update = (g: Game, id: number, change: Partial<Target>) => g.targets.map((t) => (t.id === id ? {...t, ...change} : t));

/** The axe has left the hand: the shield stops and can no longer escape. */
export const strike = (g: Game, id: number): Game =>
  g.phase === 'playing' && g.targets.some((t) => t.id === id && t.state === 'flying')
    ? {...g, thrown: [...g.thrown, id], targets: update(g, id, {state: 'struck'})}
    : g;

/** The axe has arrived. */
export const impact = (g: Game, id: number): Game => {
  const target = g.targets.find((t) => t.id === id && t.state === 'struck');
  if (!target) return g;
  const {relic} = target;
  if (!relic.legacy) {
    const lives = g.lives - 1;
    const hit = {...g, lives, streak: 0, news: {relic, kind: 'spared'} as const, targets: update(g, id, {state: 'blocked'})};
    return lives > 0 ? hit : {...hit, phase: 'over', targets: []};
  }
  const points = 10 * multiplier(g.streak);
  return {
    ...g,
    score: g.score + points,
    streak: g.streak + 1,
    kills: g.kills + 1,
    slain: g.slain.some((r) => r.code === relic.code) ? g.slain : [...g.slain, relic],
    news: {relic, kind: 'slain'},
    targets: update(g, id, {state: 'split', points}),
  };
};

/** An animation of the shield has ended: it either fell back unharmed or its remains are gone. */
export const leave = (g: Game, id: number): Game => {
  const target = g.targets.find((t) => t.id === id);
  if (!target || target.state === 'struck') return g;
  const targets = g.targets.filter((t) => t.id !== id);
  return target.state === 'flying' && target.relic.legacy ? {...g, targets, streak: 0, news: {relic: target.relic, kind: 'escaped'}} : {...g, targets};
};

export const RANKS = [
  {from: 1000, title: 'Legacy Slayer', line: 'Diesen Titel trug bisher nur einer im Dorf.'},
  {from: 650, title: 'Jarl', line: 'PHPStan max, null Fehler. Das Dorf schläft ruhig.'},
  {from: 350, title: 'Huskarl', line: 'Dir vertraut man auch die alte Codebase an.'},
  {from: 120, title: 'Karl', line: 'Die ersten Deprecations sind gefallen.'},
  {from: 0, title: 'Knecht', line: 'Der Monolith steht noch. Die Axt liegt bereit.'},
] as const;

export const rankFor = (score: number) => RANKS.find((r) => score >= r.from) ?? RANKS[RANKS.length - 1];

/** The next title to earn, or undefined at the top. */
export const nextRank = (score: number) => RANKS.filter((r) => score < r.from).at(-1);
