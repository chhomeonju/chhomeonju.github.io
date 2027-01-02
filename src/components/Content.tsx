import { Fragment, useEffect, useRef, useState } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { portfolio } from '../data/portfolio';
import type { Award, Competency, PageVersion, Presentation, Project, Publication, TimelineEntry } from '../types';
import { SkillIcon } from './SkillIcon';
import { AutoplayVideo } from './AutoplayVideo';
import { ChevronDown, Mail, MapPin, X } from 'lucide-react';
import { ResearchInterestsBrain } from './ResearchInterestsBrain';
export type Navigate = (event: MouseEvent<HTMLAnchorElement>, id: string) => void;


export function Authors({ children }: { children: string }) {
  return <>{children.split(/(M\.-J\. Cho\*?)/).map((text, index) =>
    text.startsWith('M.-J. Cho') ? <strong key={index}>{text}</strong> : text)}</>;
}

export function ExternalLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return <a href={href} className={className} target="_blank" rel="noopener noreferrer">{children}</a>;
}

const universityUrls: Record<string, string> = {
  'Korea University': 'https://www.korea.ac.kr/sites/ko/index.do',
  'Pukyong National University': 'https://www.pknu.ac.kr/main',
};

/** Links university names while keeping them looking like the text around them. */
export function UniversityLinks({ children }: { children: string }) {
  return <>{children.split(/(Korea University|Pukyong National University)/).map((text, index) =>
    universityUrls[text] ? <ExternalLink key={index} href={universityUrls[text]} className="university-link">{text}</ExternalLink> : text)}</>;
}

export function ResearchTrajectory() {
  return (
    <section aria-labelledby="research-trajectory-heading">
      <div className="research-interests" aria-labelledby="research-trajectory-heading">
        <h2 id="research-trajectory-heading">Research Trajectory</h2>
        <div className="research-interests-list">{portfolio.researchInterests.map(interest =>
          <div className="research-interest" key={interest.title}>
            <h3>{interest.title}</h3>
            <p>{interest.description}</p>
          </div>
        )}</div>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about">
      <div className="intro">
        <aside className="profile-sidebar" aria-label="Profile and contact">
          <img className="portrait" src="/assets/images/profile.webp" alt="Myeongju Cho" />
          <ul className="profile-links">
            <li className="profile-location"><MapPin size={17} aria-hidden="true" /><span>Seoul, Republic of Korea</span></li>
            <li><a href="mailto:mj_cho@korea.ac.kr"><Mail size={17} aria-hidden="true" /><span>Email</span></a></li>
            <li><ExternalLink href="https://github.com/Myeongjuuu"><img src="/assets/icons/contact-github.svg" alt="" aria-hidden="true" /><span>GitHub</span></ExternalLink></li>
            <li><ExternalLink href="https://www.linkedin.com/in/myeongju-cho-a690a0387/"><img src="/assets/icons/contact-linkedin.svg" alt="" aria-hidden="true" /><span>LinkedIn</span></ExternalLink></li>
          </ul>
        </aside>
        <div className="bio">
          <h1 className="name">Myeongju Cho</h1>
          <p className="intro-role">
            <span className="researcher-position"><UniversityLinks>M.S. Researcher @ Korea University</UniversityLinks></span>
            <span className="research-vision">Understanding Human Cognition &amp; Behavior<br />Through Neuroimaging and AI</span>
          </p>
          <p>I am a master's student in Brain and Cognitive Engineering at <UniversityLinks>Korea University</UniversityLinks>, working in the <ExternalLink href="http://pr.korea.ac.kr/">Pattern Recognition and Machine Learning (PRML) Lab</ExternalLink>, supervised by Prof. Seong-Whan Lee.</p>
          <p>My primary research interest lies in <strong>elucidating and modeling the neural mechanisms underlying human cognition and behavior</strong> through neural data analysis and computational modeling. To this end, I have investigated how information is represented in neural activity using neuroimaging and neurophysiological modalities, including <strong>EEG, ECoG, and fMRI</strong>, with a particular focus on <strong>neural decoding, representation learning, and brain–language modeling</strong>.</p>
          <p>Moving forward, I aim to leverage <strong>advanced AI modeling approaches, including multimodal foundation models and generative models</strong>, to pursue research on <strong>brain encoding and brain network dynamics</strong>, seeking to better understand how neural activity gives rise to human cognition and behavior.</p>
        </div>
      </div>
    </section>
  );
}

export function ResearchInterests() {
  return (
    <section id="research-interests" className="research-interests" aria-labelledby="research-interests-heading">
      <h2 id="research-interests-heading">Research Interests</h2>
      <div className="research-summary">
        <span className="rt-hub-eyebrow">Core Research Question</span>
        <p className="rt-hub-question">What are the neural mechanisms underlying human cognition, emotion, and behavior, and how can we understand them through neuroimaging and computational modeling?</p>
      </div>
      <ResearchInterestsBrain />
    </section>
  );
}

/** Lines break between the parts, not inside a hyphenated word or a method name. */
function KeepWhole({ parts, separator = '' }: { parts: string[]; separator?: string }) {
  return <>{parts.map((part, i) => <Fragment key={i}><span className="keep-whole">{part}{i < parts.length - 1 && separator}</span>{' '}</Fragment>)}</>;
}

const COMPETENCY_SECONDS = 15;
/** How long the mouse rests on a title before it opens, so passing over the second row to the panel changes nothing. */
const HOVER_DELAY_MS = 180;

/** A sortable number for the month a "Mon. YYYY – Mon. YYYY" range ends. */
function endMonth(range: string) {
  const [, month, year] = /([A-Z][a-z]{2})\.? (\d{4})$/.exec(range) ?? [];
  if (!year) return Number.MAX_SAFE_INTEGER;
  return Number(year) * 12 + 'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(month ?? 'Jan') / 3;
}

/**
 * Version 1 shows the competencies as tiles, four to a row, and the chosen one's details under them.
 * Left alone on screen it moves on by itself; the mouse or keyboard focus holds it on one.
 */
function CompetencyPanel() {
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const split = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const cancelHover = () => window.clearTimeout(hoverTimer.current);
  useEffect(() => cancelHover, []);

  useEffect(() => {
    if (!split.current) return;
    const observer = new IntersectionObserver(entries => setSeen(entries[entries.length - 1].isIntersecting), { threshold: 0.4 });
    observer.observe(split.current);
    return () => observer.disconnect();
  }, []);

  // Choosing one restarts the count. Narrow screens open in place, where moving on would shift the page under the reader.
  useEffect(() => {
    if (!seen || hovered || focused || window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 760px)').matches) return;
    const timer = window.setTimeout(() => setActive(i => (i + 1) % portfolio.competencies.length), COMPETENCY_SECONDS * 1000);
    return () => window.clearTimeout(timer);
  }, [active, seen, hovered, focused]);

  const projectMap = Object.fromEntries(portfolio.projects.map(p => [p.id, p]));
  return <div className="cs-split" ref={split}
    onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true); }} onPointerLeave={() => setHovered(false)}
    onFocus={event => setFocused(event.target.matches(':focus-visible'))} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>{portfolio.competencies.map((c, i) => {
    const number = String(i + 1).padStart(2, '0');
    const projects = (c.projects ?? []).flatMap(id => projectMap[id] ?? []).sort((a, b) => endMonth(b.date) - endMonth(a.date));
    const on = i === active;
    return <Fragment key={c.title}>
      <h3 className="cs-tab"><button type="button" className={`cs-pick${on ? ' is-active' : ''}`} aria-expanded={on} aria-controls={`competency-panel-${number}`} onClick={() => { cancelHover(); setActive(i); }} onFocus={() => setActive(i)} onPointerEnter={event => { if (event.pointerType !== 'mouse') return; cancelHover(); hoverTimer.current = window.setTimeout(() => setActive(i), HOVER_DELAY_MS); }} onPointerLeave={cancelHover}><span aria-hidden="true">{number}</span><span><KeepWhole parts={c.title.split(' ').map(part => part.replaceAll('\u00a0', ' '))} /></span></button></h3>
      <div className={`cs-panel${on ? ' is-active' : ''}`} id={`competency-panel-${number}`}>
        <div>
          <p className="cs-panel-desc">{c.description}</p>
          <p className="cs-label">Methods &amp; tools</p>
          <ul className="cs-methods" aria-label="Methods">{c.methods.map(m => <li key={m}>{m}</li>)}</ul>
        </div>
        {projects.length > 0 && <div><p className="cs-label">Related projects</p>
          <div className="cs-thumbs">{projects.map(p => {
            const image = p.tileImage ?? p.cardImage ?? p.image;
            const body = <>{image ? <span className="cs-thumb-image"><img src={image.src} alt="" loading="lazy" /></span> : <span className="cs-thumb-image cs-thumb-soon">Coming soon</span>}<span className="cs-thumb-name">{p.name}</span></>;
            return p.comingSoon ? <span key={p.id} className="cs-thumb is-soon">{body}</span> : <a key={p.id} className="cs-thumb" href={projectHref(p)}>{body}</a>;
          })}</div></div>}
      </div>
    </Fragment>;
  })}</div>;
}

/** Version 2 lists the competencies one per row with everything open, version 1 reveals the details on demand. */
export function Competencies({ version }: { version: PageVersion }) {
  const projectMap = Object.fromEntries(portfolio.projects.map(p => [p.id, p]));
  return (
    <section id="competencies" className="competencies-section" aria-labelledby="competencies-heading">
      <h2 id="competencies-heading">Research Competencies &amp; Strengths</h2>
      {version === 2 ? <div className="cs-rows">
        {portfolio.competencies.map(c => {
          const projects = (c.projects ?? []).flatMap(id => projectMap[id] ?? []);
          const title = <h3 className="cs-title"><KeepWhole parts={c.title.split(' ')} /></h3>;
          const links = projects.map(p => p.comingSoon ? <span key={p.id}>{p.name}</span> : <a key={p.id} href={projectHref(p)}>{p.name}</a>);
          return <article key={c.title} className="cs-row">
            {title}
            <div>
              <p className="cs-desc">{c.description}</p>
              <dl className="cs-facts">
                <div><dt>Methods</dt><dd><KeepWhole parts={c.methods} separator=" ·" /></dd></div>
                {projects.length > 0 && <div><dt>Projects</dt><dd className="cs-projects">{links}</dd></div>}
              </dl>
            </div>
          </article>;
        })}
      </div> : <CompetencyPanel />}
    </section>
  );
}

export function GitHubCard() {
  return <section className="github-activity-section" aria-labelledby="github-activity-heading">
    <h2 id="github-activity-heading">GitHub Activity</h2>
    <div className="github-card">
      <div className="github-card-header">
        <ExternalLink href="https://github.com/Myeongjuuu" className="github-card-link">
          <img src="assets/icons/contact-github.svg" alt="" aria-hidden="true" className="github-card-icon" />
          <span>Myeongjuuu</span>
          <span className="github-card-arrow">↗</span>
        </ExternalLink>
      </div>
      <div className="github-chart-wrap">
        <img
          src="https://ghchart.rshah.org/4f46e5/Myeongjuuu"
          alt="Myeongjuuu’s GitHub contribution graph"
          className="github-chart"
          loading="lazy"
        />
      </div>
    </div>
  </section>;
}

const skillUrls: Record<string, string> = {
  Python: 'https://www.python.org/',
  MATLAB: 'https://www.mathworks.com/products/matlab.html',
  C: 'https://en.cppreference.com/w/c',
  SQL: 'https://www.iso.org/standard/76583.html',
  Bash: 'https://www.gnu.org/software/bash/',
  PyTorch: 'https://pytorch.org/',
  TensorFlow: 'https://www.tensorflow.org/',
  'Scikit-learn': 'https://scikit-learn.org/',
  'Hugging Face': 'https://huggingface.co/',
  'MNE-Python': 'https://mne.tools/',
  EEGLAB: 'https://eeglab.org/',
  SPM: 'https://www.fil.ion.ucl.ac.uk/spm/',
  fMRIPrep: 'https://fmriprep.org/',
  Nilearn: 'https://nilearn.github.io/',
  Braindecode: 'https://braindecode.org/',
  MOABB: 'https://moabb.neurotechx.com/',
  NeuroAI: 'https://facebookresearch.github.io/neuroai/packages.html',
  EEGDash: 'https://eegdash.org/',
  CUDA: 'https://developer.nvidia.com/cuda-toolkit',
  MySQL: 'https://www.mysql.com/',
  LMDB: 'https://symas.com/lmdb/',
  'Weights & Biases': 'https://wandb.ai/',
  TensorBoard: 'https://www.tensorflow.org/tensorboard',
  Git: 'https://git-scm.com/',
  Linux: 'https://www.linux.org/',
  Docker: 'https://www.docker.com/',
  LaTeX: 'https://www.latex-project.org/',
  JavaScript: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
  TypeScript: 'https://www.typescriptlang.org/',
  React: 'https://react.dev/',
  'React Native': 'https://reactnative.dev/',
  Expo: 'https://expo.dev/',
  Supabase: 'https://supabase.com/',
  HTML: 'https://developer.mozilla.org/en-US/docs/Web/HTML',
  CSS: 'https://developer.mozilla.org/en-US/docs/Web/CSS',
};

// Two skills that share a logo: one box, with a link on each name.
const skillPairs: Record<string, [string, string]> = {
  'React & React Native': ['React', 'React Native'],
};

export function TechnicalSkills() {
  return <section id="skills" className="technical-skills" aria-labelledby="technical-skills-heading">
    <h2 id="technical-skills-heading">Technical Skills & Languages</h2>
    <dl className="skills-list">{portfolio.technicalSkills.map(group =>
      <div className="skills-group" key={group.category}><dt>{group.category}</dt><dd><ul>{group.skills.map(skill => {
        const pair = skillPairs[skill];
        if (pair) return <li key={skill}><SkillIcon skill={skill} /><span className="skill-pair">{pair.map((name, i) =>
          <Fragment key={name}>{i > 0 && ' & '}<a href={skillUrls[name]} target="_blank" rel="noopener noreferrer">{name}</a></Fragment>)}</span></li>;
        const url = skillUrls[skill];
        const inner = <><SkillIcon skill={skill} /><span>{skill}</span></>;
        return <li key={skill}>{url ? <a href={url} target="_blank" rel="noopener noreferrer" className="skill-link">{inner}</a> : inner}</li>;
      })}</ul></dd></div>
    )}</dl>
  </section>;
}

/** The abstract opens in a small window in version 1 and unfolds under the paper on hover in version 2. */
function PaperEntry({ paper: p, id, version }: { paper: Publication; id: string; version: PageVersion }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const unfolds = p.abstract && version === 2;
  return (
    <article className={`mj-paper${unfolds ? ' has-abstract' : ''}${unfolds && open ? ' is-open' : ''}`}>
      {!p.image && <div className="mj-figure mj-figure-soon">Coming soon</div>}
      {p.image && <figure className="mj-figure"><div className="mj-real-figure"><img
        src={p.image} alt={p.imageAlt ?? p.title}
        width={p.image.includes('continuous-latent') ? 1482 : 945}
        height={p.image.includes('continuous-latent') ? 720 : 438}
      /></div></figure>}
      <div className="mj-paper-copy"><h2>{p.title}</h2><p className="mj-authors"><Authors>{p.authors}</Authors></p><p className="mj-venue"><span className="venue-name">{p.venue.split(' · ')[0]}</span>{p.venue.includes(' · ') && <span className="venue-status">{` · ${p.venue.split(' · ').slice(1).join(' · ')}`}</span>}{p.presentation && <span className="oral-badge">{p.presentation}</span>}</p>
        {(p.links.length > 0 || p.abstract) && <div className="mj-links">{p.links.map(link => <ExternalLink key={link.href} href={link.href}>{link.label}</ExternalLink>)}{p.abstract && (version === 2
          ? <button type="button" className="abstract-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(o => !o)}>Abstract<ChevronDown size={15} aria-hidden="true" /></button>
          : <button type="button" className="abstract-button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>Abstract</button>)}</div>}
      </div>
      {unfolds && <div className="mj-abstract" id={id}><div><div className="mj-abstract-body"><h3>Abstract</h3><p>{p.abstract}</p></div></div></div>}
      {p.abstract && version === 1 && <dialog ref={dialog} className="abstract-dialog" aria-labelledby={`${id}-title`} onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div className="abstract-dialog-body">
          <button type="button" className="abstract-close" aria-label="Close" onClick={() => dialog.current?.close()}><X size={18} aria-hidden="true" /></button>
          <p className="abstract-dialog-label">Abstract</p>
          <h3 id={`${id}-title`}>{p.title}</h3>
          <p>{p.abstract}</p>
        </div>
      </dialog>}
    </article>
  );
}

export function Publications({ version }: { version: PageVersion }) {
  return <section id="publications"><h2>Publications</h2>
    <p className="contribution">* Equal contribution · † Corresponding author</p>
    <div className="publication-list">{portfolio.publications.map((p, i) =>
      <PaperEntry key={p.title} paper={p} id={`paper-abstract-${i + 1}`} version={version} />
    )}</div>
  </section>;
}

export function posterHref(presentation: Presentation) {
  return `presentations/${presentation.poster!.slug}.html`;
}

export function Presentations() {
  return <section id="presentations"><h2>Conference Presentations</h2>
    <div className="presentation-groups">{['Oral', 'Poster'].map(type => <div className={`presentation-group group-${type.toLowerCase()}`} key={type}><h3 className="presentation-type">{type} Presentation</h3>
    <div className="presentation-list">{portfolio.presentations.filter(p => p.status.startsWith(`${type} · `)).map(p =>
      <article className={`presentation-entry${p.poster ? ' has-poster' : ''}${p.status.startsWith('Oral') ? ' is-oral' : ''}`} key={p.title + p.status}>
        <div className="presentation-visual">{p.poster
          ? <img src={p.poster.thumbnail} alt={p.poster.alt} loading="lazy" />
          : <span aria-hidden="true">{p.label}{p.labelNote && <small>{p.labelNote}</small>}</span>}</div>
        <div className="presentation-copy">
          <div className="presentation-meta"><span><strong className="presentation-kind">{p.status.split(' · ')[0]}</strong>{` · ${p.status.split(' · ')[1]}`}</span><span>{p.location}</span></div>
          <h4>{p.poster ? <a className="presentation-link" href={posterHref(p)}>{p.title}</a> : p.title}</h4>
          <p className="presentation-venue">{p.venue}</p>
          <p className="presentation-authors"><Authors>{p.authors}</Authors></p>
          {p.poster?.note && <p className="presentation-note">{p.poster.note}</p>}
          {p.poster && <div className="presentation-footer"><span className="presentation-more" aria-hidden="true">View poster <span>→</span></span>{p.links && <div className="presentation-resources">{p.links.map(link => <ExternalLink key={link.href} href={link.href}>{link.label}</ExternalLink>)}</div>}</div>}
        </div>
      </article>
    )}</div>
    </div>)}</div>
  </section>;
}

export function Patents() {
  return <section id="patents"><h2>Patent</h2><div className="patent-list">{portfolio.patents.map(patent =>
    <article className="patent-entry" key={patent.number}>
      <div className="patent-meta"><span>{patent.status}</span><span>{patent.date}</span></div>
      <h3>{patent.title}</h3>
      <p className="patent-inventors">{patent.inventors.map((name, index) => <span key={name}>{index > 0 && ', '}{name === 'Myeong-Ju Cho' ? <strong>{name}</strong> : name}</span>)}</p>
      <p className="patent-number">Application No. {patent.number}</p>
    </article>
  )}</div></section>;
}

const ACT_MONTH: Record<string, number> = {Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};

function parseAbsMonth(s: string): number {
  const m = s.match(/([A-Z][a-z]+)\.?\s*(\d{4})/);
  return m ? parseInt(m[2]) * 12 + ACT_MONTH[m[1]] : 0;
}

export function Activities() {
  const sorted = [...portfolio.activities].sort(
    (a, b) => parseAbsMonth((b.date ?? '').split(' – ')[0]) - parseAbsMonth((a.date ?? '').split(' – ')[0])
  );

  return (
    <section id="activities">
      <h2>Extracurricular Activities</h2>
      <div className="act-alt-wrap">
        <div className="act-alt-spine" />
        {sorted.map((a, i) => {
          const isRight = i % 2 === 0;
          const parts = a.title.split(' · ');
          const mainTitle = parts[0];
          const org = parts.length > 1 ? parts[parts.length - 1] : null;
          const badge = mainTitle;
          const subtitle = org?.match(/Lab|Club|Office/) ? org : null;
          const content = (
            <div className="act-alt-content">
              <div className="act-alt-head">
                <span className="act-alt-badge">{badge}</span>
                <span className="act-alt-date">{a.date}</span>
              </div>
              {subtitle && <div className="act-alt-sub">{subtitle}</div>}
              <div className="act-alt-role">{a.role}</div>
              {a.description && <p className="act-alt-desc"><UniversityLinks>{a.description}</UniversityLinks></p>}
              {a.url && <div>
                <ExternalLink href={a.url} className="act-alt-link">
                  Website ↗<span className="sr-only"> for {badge}</span>
                </ExternalLink>
              </div>}
            </div>
          );
          return (
            <div key={i} className={`act-alt-item${isRight ? ' act-alt-r' : ' act-alt-l'}`}>
              <div className="act-alt-left">{!isRight && content}</div>
              <div className="act-alt-dot-col"><div className="act-alt-dot" /></div>
              <div className="act-alt-right">{isRight && content}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const projectEmphasis: Record<string, string> = {
  'project-blpm': 'semantic embedding prediction',
  'project-celp': 'Self-supervised prediction',
  'project-tada': 'adaptive multi-window fusion',
  'project-neuralspeech': 'GAN-based speech synthesis pipeline',
  'project-essenti': 'BERT for sentiment analysis',
  'project-eeg-llm': 'fine-tuned language model',
  'project-neurodecoder': 'imagined-speech EEG experiments',
  'project-inner-speech': 'grouped CSP with LDA/SVM classification',
};

function ProjectContribution({ text, emphasis }: { text: string; emphasis?: string }) {
  if (!emphasis || !text.includes(emphasis)) return <>{text}</>;
  const start = text.indexOf(emphasis);
  return <>{text.slice(0, start)}<strong>{emphasis}</strong>{text.slice(start + emphasis.length)}</>;
}

export function projectHref(project: Project) {
  if (project.url) return project.url;
  return `projects/${project.id.replace(/^project-/, '')}.html`;
}

function ProjectResources({ project: p, navigate }: { project: Project; navigate: Navigate }) {
  return <div className="project-resources">{p.liveUrl && <ExternalLink href={p.liveUrl}>Visit site ↗</ExternalLink>}{p.code && <ExternalLink href={p.code}>GitHub ↗</ExternalLink>}{p.moreLinks?.map(link => <ExternalLink key={link.href} href={link.href}>{link.label} ↗</ExternalLink>)}{p.relatedPublication && (p.relatedPublication.url ? <ExternalLink href={p.relatedPublication.url}>Paper ↗</ExternalLink> : <a href="#publications" onClick={e => navigate(e, 'publications')}>Paper ↑</a>)}</div>;
}

export function ProjectTile({ project: p, navigate }: { project: Project; navigate: Navigate }) {
  const image = p.tileImage ?? p.cardImages?.[0] ?? p.cardImage ?? p.image;
  return <article className="project-tile" id={p.id} aria-labelledby={`${p.id}-title`}>
    {p.comingSoon && <div className="project-tile-visual project-soon">Coming soon</div>}
    {image && <div className="project-tile-visual">{p.video ? <AutoplayVideo src={p.video.src} poster={p.video.wide ? p.video.poster : image.src} label={p.video.label} /> : <img src={image.src} alt={image.alt} loading="lazy" />}</div>}
    <div className="project-tile-copy">
      <div className="project-tile-meta">{p.type && <span className={`project-type-badge project-type-badge--${p.type.toLowerCase()}`}>{p.type}</span>}{p.date && <span>{p.date}</span>}</div>
      <h3 id={`${p.id}-title`}>{p.comingSoon ? p.name : <a className="project-tile-link" href={projectHref(p)}>{p.name}</a>}</h3>
      <p className="project-tile-subtitle">{p.subtitle}</p>
      <p className="project-tile-teaser">{p.teaser}</p>
      <div className="project-tile-footer">{!p.comingSoon && <span className="project-read-more" aria-hidden="true">View project <span>→</span></span>}<ProjectResources project={p} navigate={navigate} /></div>
    </div>
  </article>;
}

export function ProjectCard({ project: p, navigate }: { project: Project; navigate: Navigate }) {
  const highlights = p.cardHighlights ?? p.contributions;
  return <article className="project-card" id={p.id} aria-labelledby={`${p.id}-title`}>
    <div className="project-topline"><span className="project-category">{p.category}</span><div className="project-topline-right">{p.type && <span className={`project-type-badge project-type-badge--${p.type.toLowerCase()}`}>{p.type}</span>}{p.date && <span className="project-date">{p.date}</span>}</div></div>
<h3 id={`${p.id}-title`} className="project-title">{p.comingSoon ? <><span className="project-name">{p.name}</span><span className="project-subtitle">{p.subtitle}</span></> : <a className="project-title-link" href={projectHref(p)}><span className="project-name">{p.name}</span><span className="project-subtitle">{p.subtitle}</span></a>}</h3>
    <div className={`project-preview${(p.cardImages || (p.cardImage ?? p.image)) ? ' has-image' : ''}`}>
      <div className="project-copy">
        <p className="project-teaser">{p.teaser}</p>
        {highlights && <ul className="project-highlights" aria-label={p.contributionLabel ?? "Project highlights"}>{highlights.slice(0, 2).map(text => <li key={text}><ProjectContribution text={text} emphasis={projectEmphasis[p.id]} /></li>)}</ul>}
        {p.stack.length > 0 && <p className="project-stack"><span className="project-stack-label">Stack</span>{p.stack.join(' · ')}</p>}
      </div>
      {p.cardImages ? (
        <div className="project-visual project-visual-gallery">{p.cardImages.map(img => <img key={img.src} src={img.src} alt={img.alt} loading="lazy" />)}</div>
      ) : (p.cardImage ?? p.image) && (() => { const img = p.cardImage ?? p.image!; return <figure className="project-visual project-visual-image">
        {p.video ? <AutoplayVideo src={p.video.src} poster={p.video.wide ? p.video.poster : img.src} label={p.video.label} /> : <img src={img.src} alt={img.alt} loading="lazy" />}
        {img.caption && <figcaption>{img.caption}</figcaption>}
      </figure>; })()}
    </div>
    <div className="project-card-footer">{p.comingSoon ? <span className="project-soon-note">Coming soon</span> : <span className="project-read-more" aria-hidden="true">View project <span>→</span></span>}<ProjectResources project={p} navigate={navigate} /></div>
  </article>;
}

function AwardEntry({ award, id }: { award: Award; id: string }) {
  const [open, setOpen] = useState(false);
  return (
    <li className={`award-entry${award.detail ? ' has-detail' : ''}${open ? ' is-open' : ''}`}>
      <span className="award-date">{award.date}</span>
      <div className="award-body">
        <h3 className="award-title">{award.detail
          ? <button type="button" className="award-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(o => !o)}>{award.title}</button>
          : award.title}</h3>
        <p className="award-org"><UniversityLinks>{award.organization}</UniversityLinks></p>
        {award.detail && <div className="award-reveal" id={id}><div><p className="award-detail">{award.detail}</p></div></div>}
      </div>
      {award.detail && <ChevronDown className="award-chevron" size={17} aria-hidden="true" />}
    </li>
  );
}

export function Awards() {
  return (
    <section id="awards">
      <h2>Honors and Awards</h2>
      <ul className="award-list">
        {portfolio.awards.map((award, i) => <AwardEntry key={award.title} award={award} id={`award-detail-${i + 1}`} />)}
      </ul>
    </section>
  );
}

/** "M.S. in X": the degree is bold in the text colour, the major is coloured, "in" stays plain. */
function Degree({ children }: { children: string }) {
  const [, degree, major] = children.match(/^([MB]\.[SE]\.) in (.+)$/) ?? [];
  return major ? <><span className="timeline-degree">{degree}</span> in <span className="timeline-major">{major}</span></> : <>{children}</>;
}

export function Timeline({ id, title, entries, supervisor }: { id: string; title: string; entries: TimelineEntry[]; supervisor?: boolean }) {
  return <section id={id}><h2>{title}</h2><table className="timeline"><tbody>{entries.map(entry => {
    const parts = supervisor ? entry.description.split(' · ') : null;
    return <tr key={entry.title}><td>
      <h3>{entry.url ? (() => { const s = entry.title.lastIndexOf(' · '); return s >= 0 ? <><span className="timeline-role">{entry.title.slice(0, s)}</span> · <a href={entry.url} target="_blank" rel="noopener noreferrer" className="university-link">{entry.title.slice(s + 3)}</a></> : <a href={entry.url} target="_blank" rel="noopener noreferrer" className="university-link">{entry.title}</a>; })() : <UniversityLinks>{entry.title}</UniversityLinks>}</h3>
      {parts && parts.length > 1
        ? <><p><UniversityLinks>{parts[0]}</UniversityLinks></p><p className="timeline-supervisor"><span>Supervisor:</span> {parts.slice(1).join(' · ')}</p></>
        : <p><Degree>{entry.description}</Degree></p>}
    </td><td><div className="timeline-meta">{entry.date}{entry.location && <span className="timeline-location">{entry.location}</span>}{entry.logo && <img className="timeline-logo" src={entry.logo} alt="" />}{entry.renamedTo && <a className="university-link timeline-renamed" href={entry.url} target="_blank" rel="noopener noreferrer">Renamed to {entry.renamedTo}</a>}</div></td></tr>;
  })}</tbody></table></section>;
}

export function FutureDirections() {
  return (
    <section aria-labelledby="future-heading">
      <h2 id="future-heading">Future Directions</h2>
      <div className="future-grid">
        {portfolio.futureDirections.map(dir => (
          <div className="future-card" key={dir.label}>
            <span className="future-label">Direction {dir.label}</span>
            <h3 className="future-title">{dir.title}</h3>
            <p className="future-description">{dir.description}</p>
            <ul className="future-tags">
              {dir.tags.map(tag => <li key={tag}>{tag}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
