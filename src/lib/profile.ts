/**
 * Who Kathryn is and what she does: the one source for page metadata,
 * structured data, WebMCP payloads and llms.txt (checked by
 * tests/profile-drift.test.ts, since llms.txt is a static file).
 *
 * Positioning leads with value, matching the LinkedIn profile. Dated job
 * history (past titles, start and end months) belongs in the resume PDF
 * only, so it never has to be updated in more than one place.
 */
const organization = {
  name: 'Data Design Dimension',
  alternateName: 'DADEDA',
  legalName: 'Data, Design & Daughters LLC',
  url: 'https://dadeda.design',
} as const;

const jobTitle = 'Principal & AI Engineer';

export const PROFILE = {
  name: 'Kathryn Hurchla',
  bio: 'Kathryn Hurchla builds digital experiences that redefine our lives, with deep expertise in AI, workflow development, creative production, and business strategy grounded in engineering principles. Her work ranges from agent harnesses and products to model post-training, observability, and evals. Data Design Dimension (DADEDA) is her independent creative technology practice.',
  /** Home page <title>: name first for name searches, then the role. */
  pageTitle: 'Kathryn Hurchla, AI Engineer & Creative Technologist',
  /** Page meta description: search results show about 155 characters. */
  summary:
    'Kathryn Hurchla builds digital experiences that redefine our lives. Deep expertise in AI, workflow development, creative, and strategy grounded in engineering.',
  jobTitle,
  organization,
  /**
   * JSON-LD knowsAbout: what to be found for, current focus first. No limit
   * on length; earlier entries tend to carry more weight with search and AI
   * tools, so past focus areas sit at the end.
   */
  knowsAbout: [
    'AI engineering',
    'AI agents',
    'agent frameworks',
    'context engineering',
    'generative UI',
    'model post-training',
    'LLM observability',
    'evals',
    'WebMCP',
    'creative technology',
    'Python',
    'TypeScript',
    'WebGL',
    'data visualization',
    'design systems',
  ],
  oneLiner: `${jobTitle}, ${organization.name} (${organization.alternateName}).`,
  contactEmail: 'kathryn@dadeda.design',
  siteUrl: 'https://dadeda.design',
  linkedInUrl: 'https://www.linkedin.com/in/kathrynhurchla/',
  gitHubUrl: 'https://github.com/khurchla',
  resumeUrl: '/Kathryn_Hurchla_resume.pdf',
} as const;

/** Titles from past roles. The drift test fails if any appears on the site. */
export const RETIRED_TITLES = [
  'Associate Principal Engineer',
  'Technology Lead',
  'Data Science Lead',
] as const;
