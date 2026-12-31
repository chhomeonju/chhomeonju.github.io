import { useEffect, useState } from 'react';
import { portfolio } from '../data/portfolio';
import { ProjectCard, ProjectTile } from './Content';
import type { Navigate } from './Content';
import type { PageVersion, Project } from '../types';

const tagOrder = [
  'EEG', 'fMRI', 'ECoG',
  'Encoding', 'Decoding', 'Functional connectivity', 'BCI', 'Imagined Speech', 'Motor Imagery', 'Brain-to-Speech',
  'Foundation Model', 'Cross-Modal Alignment', 'Multimodal', 'Generative AI', 'Representation learning', 'Self-supervised learning', 'Transformer', 'CNN', 'MoE', 'LLM', 'Fine-tuning',
  'Echo State Network', 'GAN', 'NLP', 'BERT', 'KoBART', 'Imitation learning', 'Robotics', 'Web', 'Mobile',
];

type ProjectType = NonNullable<Project['type']>;
const projectTypes: ProjectType[] = ['Research', 'Development'];

export function ProjectsSection({ navigate, version }: { navigate: Navigate; version: PageVersion }) {
  // Version 1 shows cards and starts with every project, version 2 a list that starts with
  // research. A type the visitor picked stays when the version changes.
  const [pickedType, setPickedType] = useState<ProjectType | null>();
  const [pickedTag, setPickedTag] = useState<string | null>(null);
  const activeType = pickedType === undefined ? (version === 1 ? null : 'Research') : pickedType;

  // Coming back from a detail page, version 2 shows the type that contains that project.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    const type = portfolio.projects.find(p => p.id === id)?.type;
    if (!type) return;
    setPickedType(version === 1 ? undefined : type);
    if (version === 2 && type === 'Research') return;
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })));
  }, [version]);

  const typeFiltered = activeType
    ? portfolio.projects.filter(p => p.type === activeType)
    : portfolio.projects;

  const projectTags = new Set(typeFiltered.flatMap(p => p.tags));
  const allTags = [
    ...tagOrder.filter(tag => projectTags.has(tag)),
    ...[...projectTags].filter(tag => !tagOrder.includes(tag)).sort(),
  ];

  const active = pickedTag && projectTags.has(pickedTag) ? pickedTag : null;
  const filtered = active
    ? typeFiltered.filter(p => p.tags.includes(active))
    : typeFiltered;

  const handleTypeChange = (type: ProjectType | null) => {
    setPickedType(type);
    setPickedTag(null);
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
          onClick={() => setPickedTag(null)}
          aria-pressed={active === null}
        >All</button>
        {allTags.map(tag => (
          <button
            key={tag}
            className={`projects-filter-btn${active === tag ? ' active' : ''}`}
            onClick={() => setPickedTag(active === tag ? null : tag)}
            aria-pressed={active === tag}
          >{tag}</button>
        ))}
      </div>
      <div className={version === 1 ? 'project-tiles' : 'project-grid'}>
        {filtered.map(project => version === 1
          ? <ProjectTile key={project.id} project={project} navigate={navigate} />
          : <ProjectCard key={project.id} project={project} navigate={navigate} />)}
      </div>
    </section>
  );
}
