import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import App from '../src/App';
import { ProjectsSection } from '../src/components/ProjectsSection';
import { portfolio } from '../src/data/portfolio';
import { Awards, Competencies, posterHref, Presentations, ProjectCard, Publications, projectHref } from '../src/components/Content';

test('all existing sections and project permalinks are present in initial HTML', () => {
  const html = renderToStaticMarkup(<App />);
  for (const id of ['about', 'publications', 'patents', 'presentations', 'projects', 'activities', 'awards', 'education', 'experience']) assert.ok(html.includes(`id="${id}"`));
  for (const project of portfolio.projects.filter(p => p.type === 'Research')) assert.ok(html.includes(`id="${project.id}"`));
  assert.equal(portfolio.publications.length, 4);
  assert.equal(portfolio.presentations.length, 4);
  assert.equal(portfolio.projects.length, 16);
  for (const label of ['Research', 'Development']) assert.ok(html.includes(`>${label} <span class="projects-type-count">`));
  assert.ok(html.includes('Copyright ©Myeongju Cho'));
});

test('publication figures resolve locally and only the paper in preparation has no image', () => {
  const html = renderToStaticMarkup(<Publications version={2} />);
  assert.equal((html.match(/<img /g) ?? []).length, 3);
  assert.equal((html.match(/Coming soon/g) ?? []).length, 1);
  assert.deepEqual(portfolio.publications.filter(p => !p.image).map(p => p.venue), ['To be submitted · 49th Annual International Conference of the IEEE Engineering in Medicine and Biology Society (EMBC), 2027']);
  for (const publication of portfolio.publications) if (publication.image) assert.ok(existsSync(`public/${publication.image}`));
  // The paper that is not submitted yet must not show its abstract.
  assert.deepEqual(portfolio.publications.map(p => Boolean(p.abstract)), [false, true, true, true]);
  assert.equal((html.match(/class="abstract-toggle"/g) ?? []).length, 3);
  assert.ok(!html.includes('<dialog'));
  assert.equal((renderToStaticMarkup(<Publications version={1} />).match(/<dialog /g) ?? []).length, 3);
  assert.ok(html.includes('IEEE BCI 2027'));
  assert.equal((html.match(/class="oral-badge">Oral Presentation</g) ?? []).length, 1);
  assert.ok(html.includes('IEEE CW 2024'));
});

test('preview-only controls and removed explanatory copy stay absent', () => {
  const html = renderToStaticMarkup(<App />);
  for (const text of ['Submission information from CV', '그림 선택', '그림 없이 보기', '클릭하여 확대', 'TL;DR', '3 manuscripts &amp; papers']) assert.ok(!html.includes(text));
});

test('project cards link to separate detail pages and expose their key contribution', () => {
  for (const project of portfolio.projects.filter(p => !p.comingSoon)) {
    const html = renderToStaticMarkup(<ProjectCard project={project} navigate={() => {}} />);
    assert.ok(html.includes(`href="${projectHref(project)}"`));
    assert.ok(!html.includes('<details'));
  }
  const html = renderToStaticMarkup(<ProjectCard project={portfolio.projects.find(p => p.id === 'project-blpm')!} navigate={() => {}} />);
  assert.ok(html.includes('<strong>semantic embedding prediction</strong>'));
  assert.ok(!html.includes('project-workflow'));
});

test('PaperSeason links to its website and to both repositories', () => {
  const project = portfolio.projects.find(p => p.id === 'project-paperseason')!;
  for (const html of [renderToStaticMarkup(<ProjectCard project={project} navigate={() => {}} />), renderToStaticMarkup(<App projectId={project.id} />)]) {
    for (const href of ['openprojectarchive.github.io/PaperSeason-Web/', 'github.com/OpenProjectArchive/PaperSeason-Web', 'github.com/OpenProjectArchive/PaperSeason-App']) assert.ok(html.includes(`href="https://${href}"`));
  }
});

test('every detail page renders the full content and a working return link', () => {
  for (const project of portfolio.projects.filter(p => !p.comingSoon)) {
    const html = renderToStaticMarkup(<App projectId={project.id} />);
    assert.ok(html.includes(`href="index.html#${project.id}"`));
    assert.ok(html.includes('id="overview"'));
    if (project.contributions?.length) assert.ok(html.includes('id="contributions"'));
    assert.ok(html.includes('id="approach"'));
    assert.ok(html.includes(`href="${projectHref(project)}#overview"`));
    assert.ok(!html.includes('research-interests-heading'));
    for (const contribution of (project.contributions ?? [])) assert.ok(html.includes(contribution.replaceAll('&', '&amp;').replaceAll("'", '&#x27;')));
  }
});

test('project figures are optional and all configured resources exist', () => {
  const project = portfolio.projects.find(p => p.id === 'project-eeg-llm')!;
  assert.ok(project.image);
  assert.ok(!project.stack.includes('PyTorch'));
  const html = renderToStaticMarkup(<ProjectCard project={project} navigate={() => {}} />);
  assert.ok(html.includes('class="project-visual project-visual-image"'));
  assert.ok(html.includes('OpenAI API'));
  for (const p of portfolio.projects) if (p.image) assert.ok(existsSync(`public/${p.image.src}`));
  for (const p of portfolio.projects) if (p.video) for (const src of [p.video.src, p.video.poster]) assert.ok(existsSync(`public/${src}`));
});

test('poster cards open a detail page that shows the poster itself', () => {
  const cards = renderToStaticMarkup(<Presentations />);
  const posters = portfolio.presentations.filter(p => p.poster);
  assert.ok(cards.includes('15th International Winter Conference on Brain-Computer Interface<small>Coming soon</small>'));
  assert.equal(posters.length, 3);
  for (const p of posters) {
    const { slug, src, thumbnail, pdf } = p.poster!;
    for (const file of [src, thumbnail, pdf]) assert.ok(existsSync(`public${file}`));
    assert.ok(cards.includes(`href="${posterHref(p)}"`));
    const page = renderToStaticMarkup(<App posterSlug={slug} />);
    assert.ok(page.includes(`src="${src}"`));
    // The poster itself opens the PDF, so no separate PDF button is shown.
    assert.equal(page.split(`href="${pdf}"`).length - 1, 1);
    assert.ok(!cards.includes(pdf));
    assert.ok(page.includes('href="index.html#presentations"'));
  }
});

test('every award carries its reason behind an accessible toggle', () => {
  const html = renderToStaticMarkup(<Awards />);
  assert.equal((html.match(/aria-expanded="false"/g) ?? []).length, portfolio.awards.length);
  portfolio.awards.forEach((award, i) => {
    assert.ok(award.detail);
    assert.ok(html.includes(`aria-controls="award-detail-${i + 1}"`));
    assert.ok(html.includes(`id="award-detail-${i + 1}"`));
  });
});

test('every research experience shows a lab logo that exists', () => {
  for (const entry of portfolio.experience) assert.ok(entry.logo && existsSync(`public${entry.logo}`));
});

test('university names link to their official sites', () => {
  const html = renderToStaticMarkup(<App />);
  for (const [name, url] of [['Korea University', 'https://www.korea.ac.kr/sites/ko/index.do'], ['Pukyong National University', 'https://www.pknu.ac.kr/main']])
    assert.ok(html.includes(`<h3><a href="${url}" class="university-link" target="_blank" rel="noopener noreferrer">${name}</a></h3>`));
});

test('conference entries are oral or poster and repository-specific stacks stay distinct', () => {
  for (const p of portfolio.presentations) assert.match(p.status, /^(Oral|Poster) · /);
  assert.ok(portfolio.projects.find(p => p.id === 'project-tada')!.stack.includes('PyTorch'));
  assert.ok(!portfolio.projects.find(p => p.id === 'project-inner-speech')!.stack.includes('PyTorch'));
});

test('study dates match the owner clarification and the patent remains an application', () => {
  for (const [title, date] of [
    ['Neuroscience Study Group', 'Jul. 2023 – Aug. 2023'],
    ['MATLAB for Neuroscience Study Group', 'Jan. 2024 – Feb. 2024'],
    ['AI Study Group', 'Mar. 2025 – Jun. 2025'],
  ]) assert.equal(portfolio.activities.find(activity => activity.title === title)?.date, date);
  assert.equal(portfolio.patents.length, 1);
  assert.match(portfolio.patents[0].status, /application · Filed/i);
});

test('the page opens in version 1, and version 2 lists the competencies one per row', () => {
  const html = renderToStaticMarkup(<App />);
  assert.ok(html.includes('class="hero-points"'));
  assert.ok(!html.includes('class="hero-brain"'));
  const row = renderToStaticMarkup(<Competencies version={2} />), grid = renderToStaticMarkup(<Competencies version={1} />);
  assert.equal((row.match(/class="cs-row"/g) ?? []).length, portfolio.competencies.length);
  assert.equal((grid.match(/class="cs-tab"/g) ?? []).length, portfolio.competencies.length);
});

test('projects are cards in version 1 and a list in version 2', () => {
  const [cards, list] = ([1, 2] as const).map(version => renderToStaticMarkup(<ProjectsSection navigate={() => {}} version={version} />));
  assert.ok(cards.includes('class="project-tiles"') && !cards.includes('class="project-grid"'));
  assert.ok(list.includes('class="project-grid"') && !list.includes('class="project-tiles"'));
});

test('the version switch names both versions and marks the current one', () => {
  const html = renderToStaticMarkup(<App />);
  assert.ok(html.includes('aria-pressed="false">Ver 2</button>') || html.includes('aria-pressed="false">Ver <!-- -->2</button>'));
  assert.match(html, /aria-pressed="true">Ver (<!-- -->)?1<\/button>/);
});
