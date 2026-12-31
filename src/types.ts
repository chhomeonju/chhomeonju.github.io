export interface ResourceLink { label: string; href: string }
export interface Publication {
  title: string; authors: string; venue: string; abstract?: string; presentation?: string;
  image: string | null; imageAlt: string | null; links: ResourceLink[];
}
export interface Presentation {
  status: string; title: string; authors: string; venue: string; location: string;
  label: string; labelNote?: string; links?: ResourceLink[]; projectId?: string;
  poster?: { slug: string; src: string; thumbnail: string; pdf: string; width: number; height: number; alt: string; note?: string };
}
export interface Project {
  /** Listed with a placeholder only: no detail page yet. */
  comingSoon?: boolean;
  id: string; type?: 'Research' | 'Development'; url?: string; liveUrl?: string; moreLinks?: ResourceLink[]; category: string; name: string; subtitle: string; date: string;
  teaser: string; tags: string[]; goal: string; contributionLabel?: string;
  cardHighlights?: string[]; contributions?: string[]; steps: string[]; code: string | null;
  relatedPublication: { title: string; venue: string; url?: string } | null;
  datasetExperience?: {
    title: string; description: string; source?: ResourceLink;
    datasets: { name: string; task: string }[];
  }[];
  experimentalExperience?: { title: string; description: string; image?: { src: string; alt: string } }[];
  experimentalExperienceLabel?: string;
  heroImages?: { src: string; alt: string; caption?: string }[];
  screenshots?: { src: string; alt: string; caption?: string; description?: string }[];
  screenshotsLabel?: string;
  modelComparison?: { columns: string[]; rows: { cells: string[]; highlight?: boolean }[] };
  resultsNote?: string;
  resultTables?: { title: string; description: string; collapsed?: boolean; columns: string[]; groups: { label: string; rows: { cells: string[]; highlight?: boolean }[] }[] }[];
  relatedExperience?: ResourceLink;
  studyFindings?: { highlights: string[]; scope: string; source: ResourceLink };
  stack: string[];
  image: { src: string; alt: string; caption?: string } | null;
  video?: { src: string; poster: string; label: string; caption?: string; /** Screen recording (16:10) instead of 4:3. */ wide?: boolean };
  cardImage?: { src: string; alt: string; caption?: string };
  tileImage?: { src: string; alt: string };
  cardImages?: { src: string; alt: string }[];
}
export interface Award { date: string; title: string; organization: string; detail: string | null }
export interface TimelineEntry { title: string; description: string; date: string; location?: string; expected?: string; url?: string; logo?: string; renamedTo?: string }
export type NewsCategory = 'Paper' | 'Award' | 'Career' | 'Education' | 'Activity';
export interface NewsItem { date: string; category: NewsCategory; title: string; detail?: string; }
export interface Competency { title: string; description: string; methods: string[]; projects?: string[]; }
export interface FutureDirection { label: string; title: string; description: string; tags: string[]; }
export interface PortfolioData {
  researchInterests: { title: string; description: string; raisedQuestion?: string }[];
  futureDirections: FutureDirection[];
  technicalSkills: { category: string; skills: string[] }[];
  activities: { title: string; role: string; date: string | null; description: string; url?: string }[];
  patents: { title: string; inventors: string[]; date: string; number: string; status: string }[];
  publications: Publication[]; presentations: Presentation[]; projects: Project[];
  awards: Award[]; education: TimelineEntry[]; experience: TimelineEntry[];
  news: NewsItem[];
  competencies: Competency[];
}

/** The two versions of the homepage that the button in the navigation switches between. */
export type PageVersion = 1 | 2;
