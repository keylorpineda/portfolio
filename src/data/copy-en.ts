import type { ChapterId } from './chapters';

export type ChapterCopy = {
  kind: string;
  status: string;
  line: string; // the one sentence shown over the film
  desc: string;
  role?: string;
  steps: [string, string][];
  nums: [string, string][];
  main: string;
  code?: string;
};

export const en = {
  meta: {
    title: 'Keylor Pineda · Software developer',
    description:
      'Software developer in Costa Rica. I build complete products, from the database and the API to the interface and the model that makes them useful. Watch them work.',
  },
  skip: 'Skip to the work',
  lang: { label: 'Language', other: 'Español', href: '/es/' },
  opening: {
    eyebrow: 'Software developer · San José, Costa Rica',
    name: ['Keylor', 'Pineda'],
    line: 'I build software you can watch work.',
    lede: 'Complete products, from the database and the API to the interface and the model that makes them useful. Seven of them below, three with their own film.',
    watch: 'Play the reel',
    scroll: 'Scroll to begin',
  },
  index: 'Chapters',
  film: { watch: 'Watch the film', close: 'Close the film', sound: 'With sound' },
  chapter: { open: 'Open', code: 'Code', stack: 'Built with' },
  chapters: {
    booth: {
      kind: 'Web app for small shops',
      status: 'Live demo',
      line: 'Orders, not chats.',
      desc: 'Small shops already sell through WhatsApp, one chat at a time. Booth gives each store one link with its catalog and keeps orders, payments and stock together.',
      steps: [
        ['One link per store', 'Shoppers open the link, browse the catalog and build a cart. Nothing to install, no account.'],
        ['Orders, not chats', 'The cart becomes a clean WhatsApp message and stock is reserved atomically.'],
        ['Receipts checked by AI', 'Gemini reads the transfer receipt and says whether amount and recipient match.'],
      ],
      nums: [['Multi', 'tenant, each store isolated'], ['2', 'languages, any currency'], ['360 px', 'tested end to end']],
      main: 'Open the demo',
      code: 'Code',
    },
    rag: {
      kind: 'AI search over your own documents',
      status: 'Live demo · benchmarked in CI',
      line: 'Answers you can check.',
      desc: 'Ask your documents in English or Spanish and get answers that cite the exact passage. When the evidence is not there, it says so instead of guessing.',
      steps: [
        ['Answers with receipts', 'Every claim cites a numbered passage; citations to passages the model never saw are removed.'],
        ['It knows when to stop', 'Hybrid search, a reranker and a calibrated threshold that stops it when evidence is weak.'],
        ['Measured on every change', 'An 82-question benchmark runs in CI and fails the build if quality drops.'],
      ],
      nums: [['0.88', 'Recall@5 with reranking'], ['88%', 'of unanswerable questions refused'], ['10 ms', 'to search 50,000 chunks']],
      main: 'Open the demo',
      code: 'Code',
    },
    headgate: {
      kind: 'Security gateway for AI agents · open source',
      status: 'In development',
      line: 'Stop prompt injection at the tool call.',
      desc: 'An AI agent reads web pages, issues and logs, and anything it reads can try to give it orders. Headgate sits between the agent and its tools and checks where every argument came from before an action runs.',
      steps: [
        ['Origin, not identity', 'Tools return opaque references, so the gateway knows which values came from untrusted text.'],
        ['Policies decide', 'Cedar policies allow, deny or ask a human per argument origin; approvals are single-use and bound to the action.'],
        ['Fail-closed and auditable', 'When anything is uncertain it blocks, and every decision lands in a hash-chained audit log.'],
      ],
      nums: [['MCP', 'proxy written in Go'], ['Cedar', 'policies as code'], ['Public', 'spec and threat model from day one']],
      main: 'Read the spec',
    },
    sg: {
      kind: 'HR management system for a real client · team of four',
      status: 'In production',
      line: 'Clock in with your face.',
      role: 'My part: the attendance module, with its face-recognition kiosk.',
      desc: 'A multi-company platform for Celulares Alex and Infinity CR: employee records and contracts, scheduling, attendance, payroll, recruitment and evaluations, scoped by company, branch, role and permission.',
      steps: [
        ['All in order', 'Employees, contracts, schedules and dashboards in one place, separated by company and branch.'],
        ['Face punch at the kiosk', 'Face and liveness check; the person picks the punch and it is saved atomically, retries never duplicate.'],
        ['Ten modules, one system', 'Attendance, scheduling, absences, payroll, recruitment, evaluations, dashboards, branches and users.'],
      ],
      nums: [['587', 'commits by a team of four, with Scrum'], ['10', 'connected modules'], ['RLS', 'row-level security in Supabase']],
      main: 'Code',
    },
    cq: {
      kind: 'AI finance simulator · Meta Global AI Developer Hackathon 2026',
      status: 'Windows download',
      line: 'Three months on minimum wage.',
      desc: 'Live three months on the Costa Rican minimum wage while people try to sell you things: hidden-cost installments, the minimum payment, the street lender and the pyramid. The AI tells the story; the engine keeps the books.',
      steps: [
        ['Every decision is a story', 'You decide, Muse Spark narrates, the engine computes the exact colones, and you negotiate by voice.'],
        ['Made from here', '2026 minimum wage, social security, income tax and the legal rate cap of Law 9859, with sources.'],
        ['From player to classroom', 'The server records which questions you asked before signing, so a teacher sees it in Class Mode.'],
      ],
      nums: [['827', 'commits, the most active project'], ['₡', 'every colón computed by the engine, never by the AI'], ['$0.06', 'cost of a full run']],
      main: 'Download for Windows',
      code: 'Code',
    },
    hc: {
      kind: 'Android app with on-device machine learning',
      status: 'In development',
      line: 'A diagnosis without signal.',
      desc: 'Detects coffee, cacao and banana diseases from a phone photo, offline, for farms where the signal drops.',
      steps: [
        ['Diagnosis without signal', 'Each crop has its own MobileNetV3 model running on the phone with TensorFlow Lite.'],
        ['Real field photos', 'Public datasets, deduplicated and split by plant so no leaf leaks between training and test.'],
        ['It shows where it looks', 'Grad-CAM maps show which part of the leaf drove each prediction.'],
      ],
      nums: [['0.97', 'banana test Macro-F1'], ['6 MB', 'per model, float16'], ['3', 'crops, one model each']],
      main: 'Read the code',
      code: 'Model card',
    },
    sb: {
      kind: 'Database · Universidad Nacional',
      status: 'Course project',
      line: 'A failover that lost no sale.',
      desc: 'Oracle 21c with real high availability across two computers: real-time Data Guard, RMAN backups, and a failover that lost no sale.',
      steps: [
        ['Two machines, one database', 'A physical standby kept in sync in real time with Data Guard.'],
        ['Backups that run themselves', 'RMAN backups and eleven scheduled jobs, with no one watching.'],
        ['Tested by pulling the plug', 'The primary went down mid-sale and the standby took over without losing it.'],
      ],
      nums: [['3.76 M', 'citizen records loaded'], ['11', 'scheduled jobs'], ['0', 'sales lost in failover']],
      main: 'See the repository',
    },
  } satisfies Record<ChapterId, ChapterCopy>,
  closing: {
    toolsTitle: 'Toolbox',
    toolsSub: 'Everything above was built with these, grouped by where they live.',
    cats: { front: 'Frontend & mobile', back: 'Backend & data', ai: 'AI & ML', cloud: 'Cloud & DevOps', quality: 'Quality' } as Record<string, string>,
    certsSub: 'Cloud and AI fundamentals, verified by the companies that issue them.',
    certsTitle: 'Certifications',
    verify: 'Verify',
    certs: [
      ['oracle', 'OCI Certified Architect Associate', 'Oracle, 2026'],
      ['oracle', 'OCI Certified AI Foundations Associate', 'Oracle, 2026'],
      ['google', 'Google Cloud Computing Foundations', 'Google, 2026'],
      ['aws', 'Advanced generative AI on AWS', 'Amazon Web Services, 2025'],
    ] as [string, string, string][],
    title: ["Let's build something", 'that really works.'],
    sub: 'Have a project, a role or a question about something I built? I reply within a day, in English or Spanish.',
    copy: 'Copy email',
    copied: 'Copied',
    footer: 'Designed and built by Keylor Pineda in San José, Costa Rica.',
    top: 'Back to the start',
  },
};

export type Copy = typeof en;
