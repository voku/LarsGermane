import {useCallback, useEffect, useRef, useState, type CSSProperties} from 'react';
import {AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform} from 'motion/react';
import {
  Anvil,
  ArrowUpRight,
  Brackets,
  ChevronRight,
  GitFork,
  Globe,
  Hammer,
  Mail,
  MapPin,
  Menu,
  Rss,
  ShieldCheck,
  Type,
  X,
} from 'lucide-react';
import { Github, Linkedin } from './BrandIcons';
import {EducationSection, ExperienceSection} from './CvSections';
import {CommandPalette, Embers, Intro, Reveal, ScrollProgress, SECTIONS, SectionRail, SoundToggle, Tilt, useActiveSection, useScrollLock} from './Experience';
import {LegacySlayer} from './LegacySlayer';
import {CrossedAxes, RuneCompass, Rule, SectionHeading, WaxSeal} from './Ornaments';

const getAssetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`;

const shift = (px: number) => ({'--shift': `${px}px`}) as CSSProperties;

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

        <div className="hidden items-center gap-7 whitespace-nowrap lg:flex">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="nav-link" data-active={active === s.id} aria-current={active === s.id ? 'true' : undefined}>
              {s.label}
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
          <motion.div id="nav-sheet" className="nav-sheet earth lg:hidden" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} transition={{duration: 0.2}}>
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} data-active={active === s.id} onClick={closeMenu}>
                {s.label}
              </a>
            ))}
            <CrossedAxes className="mt-8 h-14 text-gold-dark" />
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = () => {
  const reduce = useReducedMotion();
  const {scrollY} = useScroll();
  const bgY = useTransform(scrollY, [0, 900], reduce ? [0, 0] : [0, 140]);
  const textY = useTransform(scrollY, [0, 600], reduce ? [0, 0] : [0, -60]);
  const textOpacity = useTransform(scrollY, [120, 620], [1, 0]);
  const [mouse, setMouse] = useState({x: 0, y: 0});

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
          className="h-full w-full origin-bottom"
          initial={false}
          animate={{x: mouse.x * -18, y: mouse.y * -10, scale: reduce ? 1 : 1.03}}
          transition={{type: 'spring', stiffness: 40, damping: 18}}
        >
          <picture className="block h-full w-full">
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
        </motion.div>
        <div className="hero-shade" />
      </motion.div>
      <Embers className="z-[7]" count={22} />
      <div className="grain" aria-hidden="true" />

      <RuneCompass className="absolute top-24 right-12 z-[8] hidden h-32 w-32 text-dirt/75 beside:block" />

      <motion.div style={{y: textY, opacity: textOpacity}} className="wrap hero-copy">
        <motion.div initial={reduce ? false : {opacity: 0, y: 24}} animate={{opacity: 1, y: 0}} transition={{duration: 0.9}} className="w-full max-w-3xl">
          <div className="w-fit">
            <h1 className="carved">
              <span className="flex items-center gap-[0.22em]">
                <CrossedAxes className="h-[0.62em] w-auto shrink-0 text-parchment" />
                Lars
              </span>
              <span className="block">Moelleken</span>
            </h1>
            <Rule className="mt-3 beside:mt-7" />
          </div>
          <p className="mt-3 font-cinzel text-[13px] leading-relaxed font-bold tracking-[0.08em] text-balance text-parchment-light uppercase [text-shadow:0_1px_4px_#000] sm:text-base beside:mt-6 beside:text-[clamp(1rem,1.3vw,1.125rem)] beside:tracking-[0.12em]">
            Senior PHP Developer &bull; Software Architect &bull;{' '}
            <a href="#slayer" className="slayer-link">
              Legacy Slayer
            </a>
          </p>
          <p className="mt-2 text-lg leading-snug text-balance text-parchment-light italic [text-shadow:0_1px_5px_#000] sm:text-xl beside:mt-7 beside:text-2xl">
            Rund 20 Jahre Backend, Static Analysis &amp; Systemverständnis
          </p>
        </motion.div>

        <motion.div initial={reduce ? false : {opacity: 0, y: 24}} animate={{opacity: 1, y: 0}} transition={{duration: 0.9, delay: 0.15}} className="flex w-full gap-3 md:gap-4">
          <a href="#experience" className="btn btn-parchment flex-1 sm:flex-none">
            Berufsweg
            <ChevronRight size={20} aria-hidden="true" />
          </a>
          <a href="#contact" className="btn btn-wood flex-1 sm:flex-none">
            Kontakt
          </a>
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
    <div className="wrap text-center">
      <div className="paper scrap absolute -top-14 left-4 hidden xl:block" aria-hidden="true">
        ᛉᛟᛈᚱᛗᚷ
      </div>
      <SectionHeading ornament="chevron" title="Über mich" subtitle="Backend, Architektur und Systemverständnis" />

      <p className="mx-auto max-w-4xl text-xl leading-relaxed font-medium text-pretty md:text-[1.625rem]">
        Ich bin <strong>Lars Moelleken</strong> aka <strong>voku</strong> &ndash; Senior PHP Developer und Software-Architekt mit rund 20 Jahren Erfahrung in
        Entwicklung, Modernisierung und stabilem Betrieb geschäftskritischer Anwendungen. Mein Schwerpunkt liegt auf großen Legacy-Codebases, klaren
        Typverträgen, statischer Analyse, automatisierten Tests, CI/CD und sicheren Enterprise-Integrationen.
      </p>

      <dl className="mx-auto mt-12 grid max-w-4xl gap-y-5 border-t border-ink/25 pt-8 sm:grid-cols-3 sm:divide-x sm:divide-ink/25">
        {facts.map((fact) => (
          <div key={fact.label} className="px-4">
            <dt className="card-kicker">{fact.label}</dt>
            <dd className="mt-1 text-xl font-semibold">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);

const projects = [
  {
    icon: Type,
    title: 'Portable UTF-8',
    desc: 'Performante Unicode-String-Funktionen für PHP – gemacht für saubere, portable UTF-\u20608-Verarbeitung.',
    link: 'https://github.com/voku/portable-utf8',
    image: 'images/projects/portable-utf8.webp',
    alt: 'Handwerker am Lagerfeuer in einem Wikingerdorf – Sinnbild für sorgfältige Textverarbeitung.',
    position: '50% 60%',
  },
  {
    icon: ShieldCheck,
    title: 'Anti-XSS',
    desc: 'Schutz gegen Cross-Site-Scripting in PHP – entstanden aus echter Praxis rund um sichere Webanwendungen.',
    link: 'https://github.com/voku/anti-xss',
    image: 'images/projects/anti-xss.webp',
    alt: 'Lars als Wikinger-Wächter mit Schwert vor Langhäusern – Sinnbild für Schutz.',
    position: '100% 0%',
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
  <section id="projects" className="section pb-16">
    <div className="wrap">
      <SectionHeading title="Projekte" subtitle="Open Source, Static Analysis und Agent Engineering" />

      <div className="grid gap-8 md:grid-cols-3 md:gap-5 lg:gap-8">
        {projects.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.1}>
            <Tilt>
              <article className="paper flex h-full flex-col p-3 pb-7 text-center" style={shift(i * -290)}>
                <div className="print">
                  <img src={getAssetUrl(p.image)} alt={p.alt} loading="lazy" style={{objectPosition: p.position}} />
                </div>
                <span className="stamp">
                  <p.icon size={26} aria-hidden="true" />
                </span>
                <h3 className="card-title mt-4 px-3 uppercase">{p.title}</h3>
                <p className="mt-2 mb-6 grow px-3 text-lg leading-snug text-pretty">{p.desc}</p>
                <a href={p.link} target="_blank" rel="noreferrer" className="btn btn-wood mx-3 px-3" aria-label={`Mehr erfahren: ${p.title}`}>
                  Mehr erfahren
                  <ChevronRight size={18} aria-hidden="true" className="text-gold md:hidden lg:block" />
                </a>
              </article>
            </Tilt>
          </Reveal>
        ))}
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3 lg:gap-8">
        {currentProjects.map((project, i) => (
          <a key={project.title} href={project.link} target="_blank" rel="noreferrer" className="plank" style={shift(i * -370)}>
            <h3 className="card-title flex items-start justify-between gap-3 text-gold-light">
              {project.title}
              <ArrowUpRight size={22} aria-hidden="true" className="shrink-0" />
            </h3>
            <p className="mt-2 text-lg leading-snug text-parchment-light">{project.desc}</p>
          </a>
        ))}
      </div>

      <p className="mt-16 text-center font-runic text-xl tracking-[0.3em] text-parchment-dark md:text-3xl md:tracking-[0.5em]" aria-hidden="true">
        XXV ᛏᛒᚱᛗᚱᚾ ᛒᚠᚱᚷᛏ
      </p>
    </div>
  </section>
);

const stackSkills = ['PHP 8.x', 'MariaDB', 'Linux', 'Docker', 'PHPStan', 'CI/CD', 'LDAP', 'M365'] as const;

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
    icon: Anvil,
    title: 'Tech Stack',
    kicker: 'Werkzeuge & Plattformen',
    tags: stackSkills,
    points: [
      'PHP 8.x, MariaDB/MySQL, Linux, Docker, LDAP/AD, M365/Exchange und PowerShell',
      'PHPStan max, PHPUnit, Codeception, präzise PHPDocs und CI/CD als feste Qualitätsgates',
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
  <section id="skills" className="section pt-0">
    <div className="wrap">
      <Rule className="mb-[clamp(64px,7vw,96px)] text-parchment-dark" />
      <SectionHeading ornament="sword" title="Fähigkeiten" subtitle="Woran ich arbeite und wofür ich stehe" />

      <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr_1fr]">
        {skillGroups.map((group, i) => (
          <Reveal key={group.title} delay={i * 0.1}>
            <div className="paper h-full px-6 py-8 md:px-8" style={shift(-120 - i * 260)}>
              <div className="flex items-start justify-between gap-4 border-b border-ink/25 pb-4">
                <div>
                  <h3 className="card-title uppercase">{group.title}</h3>
                  <p className="card-kicker mt-1">{group.kicker}</p>
                </div>
                <group.icon size={34} strokeWidth={1.6} aria-hidden="true" className="shrink-0 text-rust" />
              </div>
              {'tags' in group ? (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {group.tags.map((tag) => (
                    <li key={tag} className="tag">
                      {tag}
                    </li>
                  ))}
                </ul>
              ) : null}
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
  <section className="section pb-10 text-center">
    <Reveal className="wrap">
      <WaxSeal className="mx-auto h-24 w-24 -rotate-12 drop-shadow-[0_8px_10px_rgb(0_0_0/0.7)]" />
      <figure className="mt-8">
        <blockquote className="text-3xl leading-snug text-balance text-parchment-light italic md:text-5xl">„There is nothing good unless you do it.“</blockquote>
        <figcaption className="mt-5 font-cinzel text-base font-bold tracking-wider text-parchment-dark">Erich Kästner</figcaption>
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

const Contact = () => (
  <section id="contact" className="relative overflow-hidden">
    <div className="contact-scene">
      <img src={getAssetUrl('images/contact-bg.webp')} alt="" loading="lazy" className="h-full w-full object-cover" />
      <div className="contact-shade" />
    </div>

    <div className="wrap pt-[clamp(120px,15vw,220px)] pb-8 text-center">
      <SectionHeading title="Kontakt" subtitle="Lass uns über belastbare Software sprechen." />

      <a href="mailto:lars@moelleken.org" className="btn btn-parchment font-body text-xl font-semibold tracking-normal normal-case">
        <Mail size={20} aria-hidden="true" />
        lars@moelleken.org
      </a>

      <ul className="mt-9 flex flex-wrap items-center justify-center gap-x-9 gap-y-1 text-xl">
        {socials.map((s) => (
          <li key={s.label}>
            <a href={s.href} target="_blank" rel="noreferrer" className="contact-link">
              <s.icon size={22} aria-hidden="true" />
              {s.label}
            </a>
          </li>
        ))}
      </ul>

      <p className="contact-link mt-3 text-xl">
        <MapPin size={22} aria-hidden="true" />
        Voerde (NRW), Deutschland
      </p>

      <footer className="mt-[clamp(96px,14vw,200px)] border-t border-parchment/20 pt-6 text-base text-parchment-dark">
        © 2026 Lars Moelleken • Open Source • Static Analysis • Legacy Slayer
      </footer>
    </div>
  </section>
);

export default function App() {
  const active = useActiveSection();
  const [menuOpen, setMenuOpen] = useState(false);
  // The sections do not exist yet when the browser looks for the #hash of a shared link.
  useEffect(() => {
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const target = document.getElementById(location.hash.slice(1));
    if (!target || visit?.type !== 'navigate') return;
    const jump = () => target.scrollIntoView({behavior: 'instant'});
    jump();
    const landed = window.scrollY;
    void document.fonts.ready.then(() => window.scrollY === landed && jump());
  }, []);
  return (
    <div className="earth overflow-x-clip selection:bg-gold selection:text-dirt">
      <Intro />
      <ScrollProgress />
      <NavBar active={active} isOpen={menuOpen} setIsOpen={setMenuOpen} />
      <SectionRail active={active} />
      <main inert={menuOpen}>
        <Hero />
        <About />
        <ExperienceSection />
        <Projects />
        <Skills />
        <LegacySlayer />
        <EducationSection />
        <Quote />
        <Contact />
      </main>
    </div>
  );
}
