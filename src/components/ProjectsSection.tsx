import { useEffect, useState } from 'react';
import { portfolio } from '../data/portfolio';
import { ProjectCard, ProjectTile } from './Content';
import type { Navigate } from './Content';
import type { Project } from '../types';

const tagOrder = [
  'EEG', 'fMRI', 'ECoG',
  'Encoding', 'Decoding', 'Functional connectivity', 'BCI', 'Imagined Speech', 'Inner speech', 'Motor Imagery', 'Brain-to-Speech',
  'Foundation Model', 'Representation learning', 'Self-supervised learning', 'LLM fine-tuning',
  'Echo State Network', 'GAN', 'NLP', 'BERT', 'KoBART', 'Imitation learning', 'Robotics', 'Web', 'Mobile',
];

export type ProjectView = 'cards' | 'list';

type ProjectType = NonNullable<Project['type']>;
const projectTypes: ProjectType[] = ['Research', 'Development'];

export function ProjectsSection({ navigate, view }: { navigate: Navigate; view: ProjectView }) {
  const [activeType, setActiveType] = useState<ProjectType | null>('Research');
  const [active, setActive] = useState<string | null>(null);

  // The list starts with every project, the cards with research. Coming back from a
  // detail page, the cards show the type that contains that project.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    const type = portfolio.projects.find(p => p.id === id)?.type;
    setActiveType(view === 'list' ? null : type ?? 'Research');
    setActive(null);
    if (!type || (view === 'cards' && type === 'Research')) return;
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })));
  }, [view]);

  const typeFiltered = activeType
    ? portfolio.projects.filter(p => p.type === activeType)
    : portfolio.projects;

  const projectTags = new Set(typeFiltered.flatMap(p => p.tags));
  const allTags = [
    ...tagOrder.filter(tag => projectTags.has(tag)),
    ...[...projectTags].filter(tag => !tagOrder.includes(tag)).sort(),
  ];

  const filtered = active
    ? typeFiltered.filter(p => p.tags.includes(active))
    : typeFiltered;

  const handleTypeChange = (type: ProjectType | null) => {
    setActiveType(type);
    setActive(null);
  };

  return (
    <section id="projects">
      <div className="projects-heading">
        <div className="projects-heading-top">
          <h2>Projects</h2>
          <div className="projects-type-filter" role="group" aria-label="Filter by type">
            <button
              className={`projects-type-btn${activeType === null ? ' active' : ''}`}
              onClick={() => handleTypeChange(null)}
              aria-pressed={activeType === null}
            >All <span className="projects-type-count">{portfolio.projects.length}</span></button>
            {projectTypes.map(type => <button
              key={type}
              className={`projects-type-btn${activeType === type ? ' active' : ''}`}
              onClick={() => handleTypeChange(type)}
              aria-pressed={activeType === type}
            >{type} <span className="projects-type-count">{portfolio.projects.filter(p => p.type === type).length}</span></button>)}
          </div>
        </div>
        <p>Research and applied work, from neuroimaging research to applied language modeling.</p>
      </div>
      <div className="projects-filter" role="group" aria-label="Filter by keyword">
        <button
          className={`projects-filter-btn${active === null ? ' active' : ''}`}
          onClick={() => setActive(null)}
          aria-pressed={active === null}
        >All</button>
        {allTags.map(tag => (
          <button
            key={tag}
            className={`projects-filter-btn${active === tag ? ' active' : ''}`}
            onClick={() => setActive(t => t === tag ? null : tag)}
            aria-pressed={active === tag}
          >{tag}</button>
        ))}
      </div>
      <div className={view === 'list' ? 'project-grid' : 'project-tiles'}>
        {filtered.map(project => view === 'list'
          ? <ProjectCard key={project.id} project={project} navigate={navigate} />
          : <ProjectTile key={project.id} project={project} navigate={navigate} />)}
      </div>
    </section>
  );
}
