import {useCallback, useEffect, useRef, useState, type CSSProperties} from 'react';
import {AnimatePresence, MotionConfig, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform} from 'motion/react';
import {ArrowUpRight, Brackets, Check, ChevronRight, Copy, GitFork, Globe, Hammer, Mail, MapPin, Menu, Rss, ShieldCheck, Type, X} from 'lucide-react';
import {Github, Linkedin} from './BrandIcons';
import {EducationSection, ExperienceSection} from './CvSections';
import {CommandPalette, Embers, Intro, Reveal, RuneBeam, ScrollProgress, SECTIONS, SectionRail, SoundToggle, Tilt, useActiveSection, useScrollLock} from './Experience';
import {LegacySlayer} from './LegacySlayer';
import {Axe, CrossedAxes, InitialI, RuneCompass, Rule, SectionHeading, WaxSeal} from './Ornaments';

const getAssetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`;

const shift = (px: number) => ({'--shift': `${px}px`}) as CSSProperties;

/** Flickering light on top of a campfire in a picture; x and y in percent of the picture. */
const Firelight = ({x, y, size = 30}: Readonly<{x: number; y: number; size?: number}>) => (
  <i className="firelight" style={{left: `${x}%`, top: `${y}%`, width: `${size}%`, animationDelay: `${-x * 90}ms`}} />
);

type NavBarProps = Readonly<{active: string; isOpen: boolean; setIsOpen: (open: boolean) => void}>;

const NavBar = ({active, isOpen, setIsOpen}: NavBarProps) => {
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => setIsOpen(false), [setIsOpen]);
  const [scrolled, setScrolled] = useState(false);
  const {scrollY} = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 40));

  useScrollLock(isOpen);
  useEffect(() => {
    if (!isOpen) return;
    const wide = window.matchMedia('(min-width: 1024px)');
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      closeMenu();
      menuButton.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', closeMenu);
    return () => {
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', closeMenu);
    };
  }, [isOpen, closeMenu]);

  return (
    <nav aria-label="Hauptnavigation" className="nav" data-solid={scrolled || isOpen}>
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <a href="#start" onClick={closeMenu} className="flex items-center gap-3 text-parchment transition-colors hover:text-gold-light" aria-label="Zum Seitenanfang">
          <RuneCompass className="h-10 w-10" />
          <span className={`font-cinzel text-base font-bold tracking-wide whitespace-nowrap transition-opacity lg:hidden xl:inline duration-300 ${active || isOpen ? 'opacity-100' : 'opacity-0'}`}>Lars Moelleken</span>
        </a>

        <div className="hidden items-center gap-7 whitespace-nowrap lg:flex min-[1400px]:gap-5">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="nav-link"
              data-active={active === s.id}
              aria-current={active === s.id ? 'true' : undefined}
              {...(s.id === 'slayer' && {'aria-label': s.label, title: s.label})}
            >
              {s.id === 'slayer' ? (
                <>
                  <Axe />
                  <span className="hidden min-[1400px]:inline">{s.label}</span>
                </>
              ) : (
                s.label
              )}
            </a>
          ))}
        </div>

        <div className="-mr-2.5 flex items-center">
          <SoundToggle />
          <CommandPalette onOpen={closeMenu} />
          <button
            ref={menuButton}
            type="button"
            className="icon-btn lg:hidden"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-controls="nav-sheet"
            aria-label={isOpen ? 'Menü schließen' : 'Menü öffnen'}
          >
            {isOpen ? <X size={28} aria-hidden="true" /> : <Menu size={28} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="nav-sheet"
            className="nav-sheet lg:hidden"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.2}}
          >
            <motion.div className="paper nav-scroll" initial={{y: -28}} animate={{y: 0}} transition={{duration: 0.4, ease: [0.22, 1, 0.36, 1]}}>
              {SECTIONS.map((s) => (
                <a key={s.id} href={`#${s.id}`} data-active={active === s.id} onClick={closeMenu}>
                  <span className="medallion" aria-hidden="true">
                    {s.rune}
                  </span>
                  <span>
                    {s.label}
                    <small>{s.hint}</small>
                  </span>
                </a>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = ({ready}: Readonly<{ready: boolean}>) => {
  const reduce = useReducedMotion();
  const {scrollY} = useScroll();
  const bgY = useTransform(scrollY, [0, 900], reduce ? [0, 0] : [0, 140]);
  const textY = useTransform(scrollY, [0, 600], reduce ? [0, 0] : [0, -60]);
  const textOpacity = useTransform(scrollY, [160, 640], [1, 0]);
  const [mouse, setMouse] = useState({x: 0, y: 0});
  const rise = (delay: number) => ({
    initial: reduce ? false : {opacity: 0, y: 24},
    animate: ready || reduce ? {opacity: 1, y: 0} : undefined,
    transition: {duration: 0.9, delay},
  });

  return (
    <section
      id="start"
      className="hero"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse') return;
        setMouse({x: e.clientX / window.innerWidth - 0.5, y: e.clientY / window.innerHeight - 0.5});
      }}
    >
      <motion.div className="absolute inset-0" style={{y: bgY}}>
        <motion.div
          className="hero-scene"
          initial={false}
          animate={{x: mouse.x * -18, y: mouse.y * -10, scale: reduce ? 1 : 1.03}}
          transition={{type: 'spring', stiffness: 40, damping: 18}}
        >
          <div className="hero-canvas">
            <picture>
              <source type="image/webp" media="(min-width: 1536px)" srcSet={getAssetUrl('images/hero/header-xl.webp')} />
              <source type="image/webp" media="(min-width: 1024px)" srcSet={getAssetUrl('images/hero/header-desktop.webp')} />
              <source type="image/webp" media="(min-width: 640px)" srcSet={getAssetUrl('images/hero/header-tablet.webp')} />
              <img
                src={getAssetUrl('images/hero/header-mobile.webp')}
                alt="KI-generiertes Porträt von Lars Moelleken als Wikinger"
                className="hero-image"
                fetchPriority="high"
              />
            </picture>
          </div>
        </motion.div>
        <div className="hero-shade" />
        {/* Above the shade: between picture and shade the animation would force both to be painted anew. */}
        <div className="hero-scene" aria-hidden="true">
          <div className="hero-canvas hero-fires">
            <Firelight x={27} y={77} size={26} />
            <Firelight x={26.3} y={54} size={14} />
            <Firelight x={31.9} y={49} size={11} />
          </div>
        </div>
      </motion.div>
      <Embers className="z-[7]" count={34} />
      <div className="grain" aria-hidden="true" />

      <motion.div style={{y: textY, opacity: textOpacity}} className="wrap hero-copy">
        <motion.div {...rise(0.1)} className="w-fit">
          <h1 className="carved">
            <span className="flex items-center gap-[0.22em]">
              <CrossedAxes className="h-[0.62em] w-auto shrink-0 text-parchment" />
              Lars
            </span>
            <span className="block">Moelleken</span>
          </h1>
          <Rule className="mt-3 beside:mt-7" />
        </motion.div>

        <motion.div {...rise(0.3)} className="hero-pitch">
          <p className="hero-roles">
            <span>Senior PHP Developer</span> <span>Software Architect</span>{' '}
            <a href="#slayer" className="slayer-link">
              Legacy Slayer
            </a>
          </p>
          <p className="mt-2 text-lg leading-snug text-balance text-parchment-light italic [text-shadow:0_1px_5px_#000] sm:text-xl beside:mt-6 beside:text-2xl">
            Rund 20 Jahre Backend, Static Analysis &amp; Systemverständnis
          </p>
          <div className="mt-5 flex w-full gap-3 md:gap-4 beside:mt-9">
            <a href="#experience" className="btn btn-parchment flex-1 sm:flex-none">
              Berufsweg
              <ChevronRight size={20} aria-hidden="true" />
            </a>
            <a href="#contact" className="btn btn-wood flex-1 sm:flex-none">
              Kontakt
            </a>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

const facts = [
  {label: 'Standort', value: 'Voerde (NRW)'},
  {label: 'Sprachen', value: 'Deutsch · Englisch'},
  {label: 'Arbeitsweise', value: 'Verifikation vor Vertrauen'},
] as const;

const About = () => (
  <section id="about" className="banner">
    <div className="wrap">
      <div className="paper scrap absolute -top-10 left-4 hidden xl:block" aria-hidden="true">
        ᛉᛟᛈᚱᛗᚷ
      </div>
      <SectionHeading ornament="chevron" title="Über mich" subtitle="Backend, Architektur und Systemverständnis" />

      <div className="about">
        <p className="about-text">
          <InitialI className="initial" />
          <span className="sr-only">Ich</span>
          <span aria-hidden="true" className="select-none">
            ch
          </span>{' '}
          bin <strong>Lars Moelleken</strong> aka <strong>voku</strong> &ndash; Senior PHP Developer und Software-Architekt mit
          rund 20 Jahren Erfahrung in Entwicklung, Modernisierung und stabilem Betrieb geschäftskritischer Anwendungen. Mein Schwerpunkt liegt auf großen
          Legacy-Codebases, klaren Typverträgen, statischer Analyse, automatisierten Tests, CI/CD und sicheren Enterprise-Integrationen.
        </p>

        <dl className="paper facts" style={shift(-510)}>
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="card-kicker">{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  </section>
);

/** The first project gets the large sheet. */
const projects = [
  {
    icon: ShieldCheck,
    title: 'Anti-XSS',
    desc: 'Schutz gegen Cross-Site-Scripting in PHP – entstanden aus echter Praxis rund um sichere Webanwendungen.',
    link: 'https://github.com/voku/anti-xss',
    image: 'images/projects/anti-xss.webp',
    alt: 'Lars als Wikinger-Wächter mit Schwert vor Langhäusern – Sinnbild für Schutz.',
    position: '100% 12%',
  },
  {
    icon: Type,
    title: 'Portable UTF-8',
    desc: 'Performante Unicode-String-Funktionen für PHP – gemacht für saubere, portable UTF-\u20608-Verarbeitung.',
    link: 'https://github.com/voku/portable-utf8',
    image: 'images/projects/portable-utf8.webp',
    alt: 'Handwerker am Lagerfeuer in einem Wikingerdorf – Sinnbild für sorgfältige Textverarbeitung.',
    position: '52% 60%',
  },
  {
    icon: Brackets,
    title: 'Arrayy',
    desc: 'Eine Array-Toolkit-Library für PHP – lesbar, praktisch und hilfreich bei der Arbeit mit Legacy- und Modern-Code.',
    link: 'https://github.com/voku/Arrayy',
    image: 'images/projects/arrayy.webp',
    alt: 'Geordnete Langhäuser im Morgenlicht – Sinnbild für strukturierte Daten.',
    position: '30% 50%',
  },
] as const;

const currentProjects = [
  {
    title: 'Agent Loop',
    desc: 'Git-native Governance für Tasks, Sessions, selektiven Recall, Verifikation und kontrolliertes Lernen von Coding Agents.',
    link: 'https://github.com/voku/agent-loop',
  },
  {
    title: 'PHPStan Agent Format',
    desc: 'Maschinenlesbare PHPStan-Ausgaben mit Root-Cause-Clustern, Reparaturhinweisen und kompaktem Kontext für Coding Agents.',
    link: 'https://github.com/voku/phpstan-agent-format',
  },
  {
    title: 'Dev Wisdom',
    desc: 'Versionierte Learnings aus Systembetrieb, Softwareentwicklung, Open Source und überprüfbaren Agenten-Workflows.',
    link: 'https://github.com/voku/learnings',
  },
] as const;

const Projects = () => (
  <section id="projects" className="section">
    <div className="wrap">
      <SectionHeading title="Projekte" subtitle="Open Source, Static Analysis und Agent Engineering" />

      <div className="works">
        {projects.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.12}>
            <Tilt>
              <article className="paper work" data-lead={i === 0} style={shift(i * -290)}>
                <div className="print">
                  <img src={getAssetUrl(p.image)} alt={p.alt} loading="lazy" style={{objectPosition: p.position}} />
                </div>
                <span className="medallion work-stamp">
                  <p.icon size={26} aria-hidden="true" />
                </span>
                <div className="work-text">
                  <h3 className="card-title uppercase">{p.title}</h3>
                  <p>{p.desc}</p>
                  <a href={p.link} target="_blank" rel="noreferrer" className="btn btn-wood" aria-label={`Mehr erfahren: ${p.title}`}>
                    Mehr erfahren
                    <ChevronRight size={18} aria-hidden="true" className="text-gold" />
                  </a>
                </div>
              </article>
            </Tilt>
          </Reveal>
        ))}
      </div>

      <Reveal className="board mt-10 lg:mt-12">
        {currentProjects.map((project) => (
          <a key={project.title} href={project.link} target="_blank" rel="noreferrer" className="board-link">
            <h3 className="card-title flex items-start justify-between gap-3 text-gold-light">
              {project.title}
              <ArrowUpRight size={22} aria-hidden="true" className="shrink-0" />
            </h3>
            <p className="mt-2 text-lg leading-snug text-parchment-light">{project.desc}</p>
          </a>
        ))}
      </Reveal>
    </div>
  </section>
);

const stack = [
  {label: 'Werkzeuge & Plattformen', tags: ['PHP 8.x', 'MariaDB/MySQL', 'Linux', 'Docker', 'LDAP/AD', 'M365/Exchange', 'PowerShell']},
  {label: 'Feste Qualitätsgates', tags: ['PHPStan max', 'PHPUnit', 'Codeception', 'Präzise PHPDocs', 'CI/CD']},
] as const;

const skillGroups = [
  {
    icon: GitFork,
    title: 'Open Source',
    kicker: 'Libraries & Community',
    points: [
      'Langjährig gepflegte PHP-Libraries mit Fokus auf Unicode, Sicherheit, Typisierung und stabile APIs',
      'Agent-Engineering- und PHPStan-Werkzeuge für überprüfbare Entwicklung statt Prompt-Magie',
    ],
  },
  {
    icon: Hammer,
    title: 'Modernisierung',
    kicker: 'Legacy to Modern',
    points: [
      'Große Legacy-Codebases mit typisierten APIs, klaren Verantwortlichkeiten und kleinen Diffs modernisieren',
      'Performance, Wartbarkeit und Sicherheit verbessern, ohne geschäftskritische Abläufe zu gefährden',
    ],
  },
] as const;

const Skills = () => (
  <section id="skills" className="section">
    <div className="wrap">
      <SectionHeading ornament="sword" title="Fähigkeiten" subtitle="Woran ich arbeite und wofür ich stehe" />

      <Reveal className="board bench">
        <h3 className="card-title text-2xl text-gold-light uppercase md:text-3xl">Tech Stack</h3>
        <dl>
          {stack.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>
                <ul className="flex flex-wrap gap-x-3 gap-y-4 md:gap-x-4">
                  {row.tags.map((tag, i) => (
                    <li key={tag} className="paper tag" style={{...shift(i * -137), rotate: `${((i * 5) % 4) - 1.5}deg`}}>
                      {tag}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>

      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:mt-12 lg:gap-10">
        {skillGroups.map((group, i) => (
          <Reveal key={group.title} delay={i * 0.12}>
            <div className="paper h-full px-6 py-8 md:px-9 md:py-10" style={shift(-120 - i * 260)}>
              <div className="flex items-center gap-4 border-b border-ink/25 pb-5">
                <span className="medallion">
                  <group.icon size={24} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="card-title uppercase md:max-lg:text-lg">{group.title}</h3>
                  <p className="card-kicker">{group.kicker}</p>
                </div>
              </div>
              <ul className="marks mt-5 text-lg leading-snug">
                {group.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const Quote = () => (
  <section className="wrap quote">
    <Reveal>
      <figure>
        <blockquote>„There is nothing good unless you do it.“</blockquote>
        <figcaption>Erich Kästner</figcaption>
      </figure>
    </Reveal>
  </section>
);

const socials = [
  {label: 'GitHub', href: 'https://github.com/voku', icon: Github},
  {label: 'LinkedIn', href: 'https://www.linkedin.com/in/larsmoelleken/', icon: Linkedin},
  {label: 'Blog', href: 'https://suckup.de/', icon: Rss},
  {label: 'moelleken.org', href: 'https://moelleken.org/', icon: Globe},
] as const;

const MAIL = 'lars@moelleken.org';

const CopyMail = () => {
  const [result, setResult] = useState<'Kopiert' | 'Nicht möglich' | null>(null);
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), 2500);
    return () => clearTimeout(timer);
  }, [result]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(MAIL);
      setResult('Kopiert');
    } catch {
      setResult('Nicht möglich'); // refused, or not available, as in some in-app browsers
    }
  };
  return (
    <button type="button" className="letter-copy" onClick={copy}>
      {result === 'Kopiert' ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
      <span aria-live="polite">{result ?? 'Adresse kopieren'}</span>
    </button>
  );
};

const Contact = () => (
  <section id="contact" className="wrap pb-8">
    <Reveal className="letter-wrap">
      <div className="paper letter" style={shift(-210)}>
        <SectionHeading ornament="chevron" title="Kontakt" subtitle="Lass uns über belastbare Software sprechen." />
        <a href={`mailto:${MAIL}`} className="btn btn-wood letter-mail">
          <Mail size={24} aria-hidden="true" />
          {MAIL}
        </a>
        <div className="letter-foot">
          <CopyMail />
          <p>
            <MapPin size={18} aria-hidden="true" />
            Voerde (NRW), Deutschland
          </p>
        </div>
        <WaxSeal className="letter-seal" />
      </div>
    </Reveal>

    <ul className="board socials">
      {socials.map((s) => (
        <li key={s.label}>
          <a href={s.href} target="_blank" rel="noreferrer">
            <s.icon size={22} aria-hidden="true" />
            {s.label}
          </a>
        </li>
      ))}
    </ul>

    <footer className="mt-[230px] text-center text-base text-parchment-light">© 2026 Lars Moelleken • Open Source • Static Analysis • Legacy Slayer</footer>
  </section>
);

/** The page ends where it began: in the village, now by firelight. */
const Finale = () => (
  <div className="finale">
    <div className="finale-scene" aria-hidden="true">
      <div className="finale-canvas">
        <img src={getAssetUrl('images/contact-bg.webp')} alt="" loading="lazy" />
      </div>
      <div className="finale-shade" />
      <div className="finale-canvas">
        <Firelight x={53.9} y={75} size={30} />
        <Firelight x={53.5} y={50} size={14} />
        <Firelight x={58.7} y={46} size={10} />
        <Firelight x={6} y={45} size={13} />
      </div>
      <Embers count={30} />
    </div>
    <Quote />
    <Contact />
  </div>
);

export default function App() {
  const active = useActiveSection();
  const [menuOpen, setMenuOpen] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const openGate = useCallback(() => setGateOpen(true), []);
  // The sections do not exist yet when the browser looks for the #hash of a shared link.
  useEffect(() => {
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const target = document.getElementById(location.hash.slice(1));
    if (!target || visit?.type !== 'navigate') return;
    const jump = () => target.scrollIntoView({behavior: 'instant'});
    jump();
    // The web fonts change the height of everything above: follow, unless the visitor has moved on.
    const landed = window.scrollY;
    const {top} = target.getBoundingClientRect();
    const visitor = new AbortController();
    const onInput = () => {
      if (!document.querySelector('.intro')) visitor.abort(); // behind the gate nobody can scroll yet
    };
    for (const type of ['wheel', 'touchmove', 'pointerdown', 'keydown']) {
      window.addEventListener(type, onInput, {passive: true, signal: visitor.signal});
    }
    void document.fonts.ready.then(() => {
      // Dragging the scrollbar fires none of these events, but usually leads further away.
      const isNear = window.scrollY === landed || Math.abs(target.getBoundingClientRect().top - top) < 120;
      if (!visitor.signal.aborted && isNear) jump();
      visitor.abort();
    });
    return () => visitor.abort();
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <div className="earth overflow-x-clip selection:bg-gold selection:text-dirt">
        <Intro onOpen={openGate} />
        <ScrollProgress />
        <NavBar active={active} isOpen={menuOpen} setIsOpen={setMenuOpen} />
        <SectionRail active={active} />
        <main inert={menuOpen}>
          <Hero ready={gateOpen} />
          <About />
          <ExperienceSection />
          <Projects />
          <RuneBeam>XXV ᛏᛒᚱᛗᚱᚾ ᛒᚠᚱᚷᛏ</RuneBeam>
          <Skills />
          <LegacySlayer />
          <EducationSection />
          <Finale />
        </main>
      </div>
    </MotionConfig>
  );
}
