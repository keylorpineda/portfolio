// The reel: one chapter per project, in viewing order. Text lives in copy-en.ts / copy-es.ts;
// this file holds what does not change with the language.

export type Lang = 'en' | 'es';

export type Film = { src: string; loop: string; poster: string; length: string };
/** A still used when a project has no film yet. `byLang` stills exist once per language. */
export type Still = { src: string; byLang?: boolean };

export type Chapter = {
  id: ChapterId;
  name: string;
  tint: string;
  film?: Film;
  stills?: Still[];
  main: string;
  /** The Spanish page links here instead, when the project has a Spanish demo. */
  mainEs?: string;
  code?: string;
  stack: string[];
};

export type ChapterId = 'booth' | 'rag' | 'headgate' | 'sg' | 'cq' | 'hc' | 'sb';

const film = (id: string, length: string): Film => ({
  src: `/films/${id}.mp4`,
  loop: `/films/${id}-loop.mp4`,
  poster: `/films/${id}-poster.jpg`,
  length,
});

export const CHAPTERS: Chapter[] = [
  {
    id: 'booth',
    name: 'Booth',
    tint: '#6d66f5',
    film: film('booth', '0:55'),
    main: 'https://booth-tawny.vercel.app/s/cafe-demo',
    mainEs: 'https://booth-tawny.vercel.app/s/panaderia-demo',
    code: 'https://github.com/keylorpineda/booth',
    stack: ['React', 'TypeScript', 'NestJS', 'Prisma', 'PostgreSQL', 'Gemini', 'Playwright'],
  },
  {
    id: 'rag',
    name: 'Research Engine',
    tint: '#3fa98c',
    film: film('research', '0:55'),
    main: 'https://research-engine-omega.vercel.app',
    code: 'https://github.com/keylorpineda/RAG-Research-Engine',
    stack: ['Python', 'FastAPI', 'pgvector', 'Angular', 'Cohere', 'Groq', 'Docker'],
  },
  {
    id: 'sg',
    name: 'SGRH',
    tint: '#4f8cff',
    stills: [1, 2, 3].map((n) => ({ src: `/img/projects/sg-${n}-{lang}-dark.webp`, byLang: true })),
    main: 'https://github.com/2834kendall/Celulares_Alex_Frontend',
    stack: ['Next.js', 'React', 'Supabase', 'PostgreSQL', 'MediaPipe'],
  },
  {
    id: 'cq',
    name: 'ColonQuest',
    tint: '#f2b134',
    stills: [1, 2, 3].map((n) => ({ src: `/img/projects/cq-${n}.webp` })),
    main: 'https://github.com/keylorpineda/ColonQuest/releases/latest',
    code: 'https://github.com/keylorpineda/ColonQuest',
    stack: ['Unity', 'C#', 'FastAPI', 'Meta AI'],
  },
  {
    id: 'sb',
    name: 'Super Brunca',
    tint: '#e0533b',
    stills: [{ src: '/img/projects/sb-1-dark.webp' }],
    main: 'https://github.com/keylorpineda/SuperBruncaBD',
    stack: ['Oracle 21c', 'Data Guard', 'RMAN', 'PL/SQL'],
  },
  {
    id: 'hc',
    name: 'HealthyCropping',
    tint: '#17b877',
    stills: ['models', 'field', 'gradcam'].map((n) => ({ src: `/img/hc-${n}-dark.webp` })),
    main: 'https://github.com/keylorpineda/healthycropping',
    code: 'https://github.com/keylorpineda/healthycropping/blob/develop/docs/MODEL_CARD.md',
    stack: ['React Native', 'Expo', 'TensorFlow Lite', 'Python', 'FastAPI', 'SQLite'],
  },
  {
    id: 'headgate',
    name: 'Headgate',
    tint: '#2fd3b0',
    film: film('headgate', '1:35'),
    main: 'https://github.com/headgate-hq/headgate',
    stack: ['Go', 'MCP', 'Cedar', 'Kubernetes'],
  },
];

export const stillSrc = (s: Still, lang: Lang) => (s.byLang ? s.src.replace('{lang}', lang) : s.src);
