import { useEffect, useState } from 'react';
import { About, Activities, Awards, Competencies, GitHubCard, Patents, Presentations, ProjectCard, Publications, ResearchInterests, Timeline, TechnicalSkills } from './components/Content';
import { ResearchTimeline } from './components/ResearchTimeline';
import { HeroBrain } from './components/HeroBrain';
import { FloatingTOC } from './components/FloatingTOC';
import { ProjectsSection } from './components/ProjectsSection';
import type { ProjectView } from './components/ProjectsSection';
import { CustomCursor } from './components/CustomCursor';
import { News } from './components/News';
import { ProjectPage } from './components/ProjectPage';
import { PosterPage } from './components/PosterPage';
import { portfolio } from './data/portfolio';
import { sections, useSectionNavigation } from './hooks/useSectionNavigation';
import { Moon, Sun } from 'lucide-react';

export default function App({ projectId, posterSlug }: { projectId?: string; posterSlug?: string } = {}) {
  const presentation = portfolio.presentations.find(p => p.poster && p.poster.slug === posterSlug);
  if (presentation) return <PosterPage presentation={presentation} />;
  const project = portfolio.projects.find(project => project.id === projectId);
  return project ? <ProjectPage project={project} /> : <HomePage />;
}

function HomePage() {
  const navigation = useSectionNavigation();

  const [dark, setDark] = useState(false);
  const [projectView, setProjectView] = useState<ProjectView>('cards');

  useEffect(() => {
    try { if (localStorage.getItem('project-view') === 'list') setProjectView('list'); } catch { /* ignore */ }
  }, []);

  // The view only changes the projects, so bring them on screen when it is switched.
  const toggleProjectView = () => {
    const next = projectView === 'cards' ? 'list' : 'cards';
    setProjectView(next);
    try { localStorage.setItem('project-view', next); } catch { /* ignore */ }
    navigation.setMenuOpen(false);
    // Drop the project a detail page linked back to, or the new view would scroll to it.
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' })));
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem('theme') === 'dark';
      if (saved) setDark(true);
      document.documentElement.setAttribute('data-theme', saved ? 'dark' : 'light');
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>('section:not(.hero-brain), .mj-paper, .project-card, .research-interest');
    const obs = new IntersectionObserver(
      entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.removeAttribute('data-hidden');
          obs.unobserve(entry.target);
        }
      }),
      { threshold: 0.06, rootMargin: '0px 0px -32px 0px' }
    );
    targets.forEach((el, i) => {
      el.setAttribute('data-hidden', '');
      el.style.transitionDelay = `${Math.min(i % 4 * 60, 180)}ms`;
      obs.observe(el);
    });
    // Stagger each research-interest card (01–04) individually
    document.querySelectorAll<HTMLElement>('.ri-card').forEach((el, i) => {
      el.setAttribute('data-hidden', '');
      el.style.transitionDelay = `${i * 60}ms`;
      obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  const toggleDark = () => {
    setDark(d => {
      const next = !d;
      document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
      try { localStorage.setItem('theme', next ? 'dark' : 'light'); } catch { /* ignore */ }
      return next;
    });
  };

  // Version 1 is the project list, version 2 the project cards. The button shows the current one.
  const [version, otherVersion] = projectView === 'cards' ? ['Ver 2', 'Ver 1'] : ['Ver 1', 'Ver 2'];
  const versionToggle = <button type="button" className="theme-toggle version-toggle" onClick={toggleProjectView} aria-label={`${version}, switch projects to ${otherVersion}`} title={`Switch projects to ${otherVersion}`}>{version}</button>;

  return <><CustomCursor /><main className="homepage" ref={navigation.mainRef}>
    <a className="skip-link" href="#about">Skip to content</a>
    <div ref={navigation.navRef} className={`site-nav${navigation.menuOpen ? ' is-open' : ''}`} onKeyDown={event => {
      if (event.key === 'Escape' && navigation.menuOpen) {
        navigation.setMenuOpen(false);
        navigation.navRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
      }
    }}>
      <a className="site-name" href="/" onClick={event => navigation.navigate(event, '')}>Myeongju Cho</a>
      <div className="mobile-menu"><span>Myeongju Cho</span><div className="mobile-menu-right"><button className="theme-toggle" onClick={toggleDark} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>{dark ? <Sun size={15} /> : <Moon size={15} />}</button>{versionToggle}<button className="menu-toggle" type="button" aria-expanded={navigation.menuOpen} aria-controls="section-navigation" onClick={() => navigation.setMenuOpen(open => !open)}>{navigation.menuOpen ? 'Close menu' : 'Menu'}</button></div></div>
      <nav id="section-navigation" className="section-nav" aria-label="Page sections">
        <a href="/" aria-current={!navigation.active ? 'location' : undefined} onClick={event => navigation.navigate(event, '')}>Home</a>
        {sections.map(([id, label]) => (
          <a key={id} href={`#${id}`}
            aria-current={navigation.active === id ? 'location' : undefined}
            onClick={event => navigation.navigate(event, id)}>{label}</a>
        ))}
      </nav>
      <div className="nav-toggles"><button className="theme-toggle" onClick={toggleDark} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>{dark ? <Sun size={15} /> : <Moon size={15} />}</button>{versionToggle}</div>
    </div>

    <HeroBrain onExplore={event => navigation.navigate(event, 'about')} />
    <FloatingTOC />
    <div className="about-area">
      <About />
      <ResearchInterests />
      <ResearchTimeline />
      <Competencies />
      <News />
      <Timeline id="experience" title="Research Experience" entries={portfolio.experience} supervisor />
      <Timeline id="education" title="Education" entries={portfolio.education} />
      <TechnicalSkills />
    </div>
    <Publications /><Presentations />
    <ProjectsSection navigate={navigation.navigate} view={projectView} />
    <Awards /><Patents /><Activities />
    <footer><p>Copyright ©Myeongju Cho · 2026</p></footer>
  </main></>;
}
