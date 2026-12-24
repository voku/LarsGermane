import {useId, useRef, useState, type CSSProperties} from 'react';
import {motion, useScroll, useSpring, useTransform} from 'motion/react';
import {ChevronDown} from 'lucide-react';
import {Reveal} from './Experience';
import {SectionHeading} from './Ornaments';

type ExperienceEntry = Readonly<{
  period: string;
  company: string;
  role: string;
  summary: string;
  highlights: readonly string[];
}>;

type EducationEntry = Readonly<{
  period: string;
  title: string;
  institution?: string;
}>;

const experience: readonly ExperienceEntry[] = [
  {
    period: '08/2023 – heute',
    company: 'REMONDIS IT Services GmbH',
    role: 'Senior PHP Developer / Software Architect · IT-Portal',
    summary:
      'Technische Weiterentwicklung und Architektur eines zentralen IAM- und Berechtigungsportals für Benutzerrechte, Active Directory, Microsoft 365, Standorte, Inventar und weitere Infrastrukturprozesse.',
    highlights: [
      'Modernisierung einer gewachsenen PHP-8.x-Codebase mit typisierten APIs, klaren Verantwortlichkeiten und unveränderlichen Datenobjekten.',
      'PHPStan auf maximalem Level, projektspezifische Regeln, Codeception sowie nachvollziehbare CI/CD-, Release- und Rollback-Prozesse.',
      'Integration und Automatisierung von LDAP/Active Directory, Microsoft 365/Exchange, PowerShell-Gateways und AS/400-Systemen.',
      'Sicherheit durch CSRF-Schutz, Prepared Statements, XSS-/SQLi-Erkennung, Upload-Prüfungen und zentrales Fehlerhandling.',
      'Überprüfbare Coding-Agent-Workflows mit explizitem Scope, selektivem Kontext, Evidence-Gates und menschlich freigegebenem Lernen.',
    ],
  },
  {
    period: '02/2023 – 08/2023',
    company: 'IONOS SE',
    role: 'PHP Developer',
    summary:
      'Schrittweise Modernisierung einer rund 20 Jahre alten Codebase mit Fokus auf Wartbarkeit, statische Analyse und risikoarme Migration.',
    highlights: [
      'Verbessertes Autoloading, präzise PHPDocs, PHPStan und automatisierte CI-Prüfungen.',
      'Stabilisierung und zuverlässigere Gestaltung der Datenbankanbindung.',
      'Kleine, überprüfbare Änderungen statt riskanter Big-Bang-Umbauten.',
    ],
  },
  {
    period: '06/2017 – 02/2023',
    company: 'MEERX.de / VDMG connect GmbH',
    role: 'PHP Developer · E-Commerce & CRM',
    summary:
      'Modernisierung eines individuellen E-\u2060Commerce-Systems und einer rund 15 Jahre gewachsenen Codebase mit etwa 10.000 PHP-Klassen.',
    highlights: [
      'Aufbau einer Elasticsearch-basierten Suche für mehrere Millionen Artikeldatensätze.',
      'Realisierung der Amazon-Anbindung an das interne CRM.',
      'Einführung und Ausbau von PHPStan, automatisierten Tests, präzisen PHPDocs und CI-Checks.',
    ],
  },
  {
    period: '08/2011 – 05/2017',
    company: 'menadwork kommunikation GmbH',
    role: 'Full Stack Developer',
    summary:
      'Entwicklung eines internen CMS sowie Umsetzung von Websites und E-Mail-Templates mit PHP, HTML, CSS und JavaScript.',
    highlights: [
      'Einführung von Git und automatisierten Tests mit Jenkins.',
      'Verantwortung von Backend und Datenbank bis zur browsernahen Umsetzung.',
    ],
  },
  {
    period: '08/2007 – 08/2010',
    company: 'Global Village GmbH',
    role: 'Linux Systemadministrator',
    summary:
      'Betrieb, Automatisierung und Fehleranalyse von Linux-Servern sowie technischer Support für Server, Websites, E-Mail und DSL.',
    highlights: [
      'Automatisierung und Entwicklung mit Bash, PHP und Perl.',
      'Installation, Aktualisierung, Monitoring und Hardwarebetrieb im Serverraum.',
    ],
  },
];

/** Oldest first: the path runs from left to right. */
const education: readonly EducationEntry[] = [
  {period: '2004 – 2007', title: 'Staatlich geprüfter Assistent für Betriebs\u00adinformatik'},
  {period: '2007 – 2010', title: 'Fachinformatiker System\u00adintegration'},
  {period: '2010 – 2011', title: 'Informatik, ohne Abschluss', institution: 'Hochschule Niederrhein'},
  {period: '2011 – 2013', title: 'Fachinformatiker Anwendungs\u00adentwicklung'},
];

/** One station. On narrow screens the details fold away, on wide ones they are always open. */
const Station = ({entry, index}: Readonly<{entry: ExperienceEntry; index: number}>) => {
  const isCurrent = index === 0;
  const [isOpen, setIsOpen] = useState(isCurrent);
  const [isLit, setIsLit] = useState(false);
  const details = useId();
  return (
    <motion.article className="station" data-current={isCurrent} data-lit={isLit} viewport={{once: true, margin: '0px 0px -42% 0px'}} onViewportEnter={() => setIsLit(true)}>
      <Reveal className="h-full" delay={index > 0 && index % 2 === 0 ? 0.12 : 0}>
        <div className="paper station-sheet" style={{'--shift': `${index * -173}px`} as CSSProperties}>
          <p className="plate">{entry.period}</p>
          <div>
            <h3>{entry.company}</h3>
            <p className="card-kicker mt-2">{entry.role}</p>
            <p className="mt-4 text-lg leading-relaxed font-medium">{entry.summary}</p>
          </div>
          <div id={details} className="fold" data-open={isOpen}>
            <div>
              <ul className="marks text-lg leading-snug">
                {entry.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </div>
          </div>
          <button type="button" className="fold-toggle" aria-expanded={isOpen} aria-controls={details} aria-label={`Im Detail: ${entry.company}`} onClick={() => setIsOpen(!isOpen)}>
            Im Detail
            <ChevronDown size={20} aria-hidden="true" />
          </button>
        </div>
      </Reveal>
    </motion.article>
  );
};

export const ExperienceSection = () => {
  const ref = useRef<HTMLDivElement>(null);
  const {scrollYProgress} = useScroll({target: ref, offset: ['start 58%', 'end 58%']});
  const burnt = useSpring(scrollYProgress, {stiffness: 90, damping: 26});
  const ember = useTransform(burnt, (p) => `${p * 100}%`);
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <SectionHeading title="Berufsweg" subtitle="Vom Linux-Betrieb zur Software-Architektur" />

        <div ref={ref} className="stations">
          <div className="fuse" aria-hidden="true">
            <motion.div className="fuse-burnt" style={{scaleY: burnt}} />
            <motion.i className="fuse-tip" style={{y: ember}} />
          </div>
          {experience.map((entry, i) => (
            <Station key={`${entry.period}-${entry.company}`} entry={entry} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export const EducationSection = () => (
  <section id="education" className="banner" style={{'--shift': '-620px'} as CSSProperties}>
    <div className="wrap">
      <SectionHeading ornament="chevron" title="Ausbildung" subtitle="Systembetrieb, Anwendungsentwicklung und Praxis" />

      <ol className="spear">
        {education.map((entry) => (
          <li key={`${entry.period}-${entry.title}`}>
            <p className="spear-year">{entry.period}</p>
            <h3 className="card-title">{entry.title}</h3>
            {entry.institution ? <p className="mt-1 text-lg font-medium text-ink-light">{entry.institution}</p> : null}
          </li>
        ))}
      </ol>
    </div>
  </section>
);
