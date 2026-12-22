import {useRef, type CSSProperties} from 'react';
import {motion, useScroll, useSpring} from 'motion/react';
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

const education: readonly EducationEntry[] = [
  {period: '2011 – 2013', title: 'Fachinformatiker Anwendungs\u00adentwicklung'},
  {period: '2010 – 2011', title: 'Informatik, ohne Abschluss', institution: 'Hochschule Niederrhein'},
  {period: '2007 – 2010', title: 'Fachinformatiker System\u00adintegration'},
  {period: '2004 – 2007', title: 'Staatlich geprüfter Assistent für Betriebs\u00adinformatik'},
];

export const ExperienceSection = () => {
  const ref = useRef<HTMLDivElement>(null);
  const {scrollYProgress} = useScroll({target: ref, offset: ['start 70%', 'end 60%']});
  const scaleY = useSpring(scrollYProgress, {stiffness: 90, damping: 26});
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <SectionHeading title="Berufsweg" subtitle="Vom Linux-Betrieb zur Software-Architektur" />

        <div ref={ref} className="timeline">
          <div className="timeline-line" aria-hidden="true">
            <motion.div className="timeline-fill" style={{scaleY}} />
          </div>
          {experience.map((entry, i) => (
            <Reveal key={`${entry.period}-${entry.company}`}>
              <article className="timeline-entry" data-current={i === 0}>
                <p className="timeline-date">{entry.period}</p>

                <div
                  className="paper grid gap-x-12 gap-y-5 px-6 py-8 md:px-10 md:py-10 lg:grid-cols-[5fr_7fr]"
                  style={{'--shift': `${i * -173}px`} as CSSProperties}
                >
                  <div>
                    <h3 className="font-cinzel text-2xl font-bold leading-tight text-balance md:text-[1.75rem]">{entry.company}</h3>
                    <p className="card-kicker mt-2">{entry.role}</p>
                    <p className="mt-4 text-lg font-medium leading-relaxed">{entry.summary}</p>
                  </div>
                  <ul className="marks border-t border-ink/20 pt-5 text-lg leading-snug lg:border-t-0 lg:border-l lg:pt-1 lg:pl-10">
                    {entry.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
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

      <ol className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {education.map((entry) => (
          <li key={`${entry.period}-${entry.title}`} className="border-t-2 border-ink/35 pt-5">
            <p className="card-kicker">{entry.period}</p>
            <h3 className="card-title mt-2">{entry.title}</h3>
            {entry.institution ? <p className="mt-2 text-lg font-medium text-ink-light">{entry.institution}</p> : null}
          </li>
        ))}
      </ol>
    </div>
  </section>
);
