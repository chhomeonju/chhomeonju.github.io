import { useEffect, useState } from 'react';
import type { Presentation } from '../types';
import { portfolio } from '../data/portfolio';
import { Authors, ExternalLink, posterHref, projectHref } from './Content';
import { CustomCursor } from './CustomCursor';
import { Moon, Sun } from 'lucide-react';

export function PosterPage({ presentation: p }: { presentation: Presentation }) {
  const poster = p.poster!;
  const others = portfolio.presentations.filter(other => other.poster && other !== p);
  const project = portfolio.projects.find(project => project.id === p.projectId);

  // Read the saved theme after mount so the first render matches the static HTML.
  const [dark, setDark] = useState(false);

  useEffect(() => {
    try { setDark(localStorage.getItem('theme') === 'dark'); } catch { /* ignore */ }
  }, []);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
    try { localStorage.setItem('theme', next ? 'dark' : 'light'); } catch { /* ignore */ }
  };

  return <><CustomCursor /><main className="project-page poster-page">
    <nav className="project-page-nav" aria-label="Poster navigation"><a className="detail-site-name" href="index.html#about">Myeongju Cho</a><div className="project-page-nav-right"><a href="index.html#presentations">← All posters</a><button className="theme-toggle" onClick={toggleDark} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>{dark ? <Sun size={15} /> : <Moon size={15} />}</button></div></nav>
    <header className="poster-page-header">
      <div className="project-page-meta"><span>{p.venue}</span><span>{p.status} · {p.location}</span></div>
      <h1>{p.title}</h1>
      <p className="poster-page-authors"><Authors>{p.authors}</Authors></p>
      <div className="detail-resources"><ExternalLink href={poster.pdf}>Poster PDF ↗</ExternalLink>{p.links?.map(link => <ExternalLink key={link.href} href={link.href}>{link.label}</ExternalLink>)}{project && <a href={projectHref(project)}>Related project →</a>}</div>
    </header>
    <figure className={`poster-page-figure${poster.height > poster.width ? ' is-portrait' : ''}`}>
      <a href={poster.pdf} target="_blank" rel="noopener noreferrer" aria-label="Open the poster PDF at full size"><img src={poster.src} alt={poster.alt} width={poster.width} height={poster.height} /></a>
      {poster.note && <figcaption>{poster.note}</figcaption>}
    </figure>
    <div className="project-page-bottom"><a href="index.html#presentations">← Back to posters</a><nav className="project-page-neighbors" aria-label="Other posters">{others.map(other => <a key={other.title} href={posterHref(other)}>{other.label} poster →</a>)}</nav></div>
    <footer><p>© 2026 Myeongju Cho<br />All rights reserved.</p></footer>
  </main></>;
}
