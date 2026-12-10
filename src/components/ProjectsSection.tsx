import { useState } from 'react';
import { portfolio } from '../data/portfolio';
import { ProjectCard } from './Content';
import type { Navigate } from './Content';

const tagOrder = [
  'EEG', 'fMRI', 'ECoG',
  'Encoding', 'Decoding', 'Functional connectivity', 'BCI', 'Imagined Speech', 'Inner speech', 'Motor Imagery', 'Brain-to-Speech',
  'Foundation Model', 'Representation learning', 'Self-supervised learning', 'LLM fine-tuning',
  'Echo State Network', 'GAN', 'NLP', 'BERT', 'KoBART', 'Web',
];

type ProjectType = 'Research' | 'Development';

export function ProjectsSection({ navigate }: { navigate: Navigate }) {
  const [activeType, setActiveType] = useState<ProjectType | null>('Research');
  const [active, setActive] = useState<string | null>(null);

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

  const researchCount = portfolio.projects.filter(p => p.type === 'Research').length;
  const devCount = portfolio.projects.filter(p => p.type === 'Development').length;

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
            <button
              className={`projects-type-btn${activeType === 'Research' ? ' active' : ''}`}
              onClick={() => handleTypeChange('Research')}
              aria-pressed={activeType === 'Research'}
            >Research <span className="projects-type-count">{researchCount}</span></button>
            <button
              className={`projects-type-btn${activeType === 'Development' ? ' active' : ''}`}
              onClick={() => handleTypeChange('Development')}
              aria-pressed={activeType === 'Development'}
            >Development <span className="projects-type-count">{devCount}</span></button>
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
      <div className="project-grid">
        {filtered.map(project => (
          <ProjectCard key={project.id} project={project} navigate={navigate} />
        ))}
      </div>
    </section>
  );
}
