import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function calcReadingTime(html) {
  const words = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function buildExcerpt(html, max = 175) {
  const text = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length <= max ? text : `${text.slice(0, max).trimEnd()}...`;
}

async function main() {
  console.log('Seeding INKBLOG database...');

  // Clean existing records in reverse dependency order for deterministic re-seeding
  await prisma.commentLike.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.blogPostTag.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.category.deleteMany();
  await prisma.userProfile.deleteMany();
  await prisma.user.deleteMany();

  const adminPasswordHash = await bcrypt.hash('Admin@123456', 10);
  const userPasswordHash = await bcrypt.hash('User@123456', 10);

  const usersData = [
    {
      name: 'Elena Vance',
      username: 'admin',
      email: 'admin@inkblog.dev',
      password: adminPasswordHash,
      role: 'ADMIN',
      profile: {
        bio: 'Editor-in-Chief & Platform Architect at INKBLOG. Curating essays on software craftsmanship, calm technology, and digital publishing.',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
        website: 'https://inkblog.dev',
        location: 'Bengaluru, India',
      },
    },
    {
      name: 'Arjun Mehta',
      username: 'arjun_mehta',
      email: 'arjun@inkblog.dev',
      password: userPasswordHash,
      role: 'USER',
      profile: {
        bio: 'Principal Systems Engineer writing about distributed architectures, PostgreSQL internals, and resilient backend design.',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
        website: 'https://arjunmehta.dev',
        location: 'Hyderabad, India',
      },
    },
    {
      name: 'Meera Nair',
      username: 'meera_nair',
      email: 'meera@inkblog.dev',
      password: userPasswordHash,
      role: 'USER',
      profile: {
        bio: 'Staff Product Designer exploring editorial typography, accessible design systems, and thoughtful human-computer interaction.',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
        website: 'https://meeranair.design',
        location: 'Kochi, India',
      },
    },
    {
      name: 'Kabir Sharma',
      username: 'kabir_sharma',
      email: 'kabir@inkblog.dev',
      password: userPasswordHash,
      role: 'USER',
      profile: {
        bio: 'Applied AI Researcher & Full-Stack Builder. Turning complex machine learning concepts into clear, practical engineering guides.',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
        website: 'https://kabirsharma.io',
        location: 'Pune, India',
      },
    },
    {
      name: 'Ananya Rao',
      username: 'ananya_rao',
      email: 'ananya@inkblog.dev',
      password: userPasswordHash,
      role: 'USER',
      profile: {
        bio: 'Engineering Manager & Tech Essayist sharing lessons on developer productivity, technical writing, and sustainable team culture.',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        website: 'https://ananyarao.blog',
        location: 'Chennai, India',
      },
    },
    {
      name: 'Rohan Verma',
      username: 'rohan_verma',
      email: 'rohan@inkblog.dev',
      password: userPasswordHash,
      role: 'USER',
      profile: {
        bio: 'Bootstrapped founder and product builder documenting early-stage startup lessons, customer discovery, and web performance.',
        avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80',
        website: 'https://rohanverma.co',
        location: 'Mumbai, India',
      },
    },
  ];

  const users = [];
  for (const u of usersData) {
    const created = await prisma.user.create({
      data: {
        name: u.name,
        username: u.username,
        email: u.email,
        password: u.password,
        role: u.role,
        profile: { create: u.profile },
      },
    });
    users.push(created);
  }

  const categoriesData = [
    { name: 'Technology', slug: 'technology', description: 'Deep dives into modern software tools, cloud platforms, and emerging tech.' },
    { name: 'Software Engineering', slug: 'software-engineering', description: 'Architecture patterns, clean code, databases, and scalable systems.' },
    { name: 'Design & UX', slug: 'design-ux', description: 'Editorial typography, interface craft, accessibility, and user research.' },
    { name: 'AI & Machine Learning', slug: 'ai-machine-learning', description: 'Practical AI engineering, LLM workflows, and applied data science.' },
    { name: 'Productivity', slug: 'productivity', description: 'Deep work habits, note-taking systems, and mindful digital workflows.' },
    { name: 'Career & Growth', slug: 'career-growth', description: 'Engineering leadership, mentorship, interviews, and long-term career craft.' },
    { name: 'Startups', slug: 'startups', description: 'Product strategy, early-stage execution, and lessons from building.' },
    { name: 'Culture & Writing', slug: 'culture-writing', description: 'Long-form essays on creativity, communication, and storytelling.' },
  ];

  const categories = {};
  for (const c of categoriesData) {
    categories[c.slug] = await prisma.category.create({ data: c });
  }

  const tagNames = [
    'React',
    'Node.js',
    'PostgreSQL',
    'Architecture',
    'UI/UX',
    'TypeScript',
    'System Design',
    'Editorial',
    'Prisma',
    'AI',
    'Career',
    'CSS',
    'Security',
    'Leadership',
    'Open Source',
    'Web Performance',
  ];

  const tags = {};
  for (const name of tagNames) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    tags[name] = await prisma.tag.create({ data: { name, slug } });
  }

  const postsInput = [
    {
      title: 'Designing Calm Editorial Interfaces That Respect the Reader',
      subtitle: 'Why generous whitespace, restrained color palettes, and crisp typographic hierarchy outperform noisy dashboards.',
      slug: 'designing-calm-editorial-interfaces-that-respect-the-reader',
      categorySlug: 'design-ux',
      authorIndex: 2,
      isFeatured: true,
      viewsCount: 1840,
      daysAgo: 1,
      coverImage: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80',
      tagList: ['UI/UX', 'Editorial', 'CSS'],
      content: `
        <p>Great digital publications feel invisible. When a reader lands on a long-form article, the interface should step aside and allow the prose, structure, and ideas to breathe.</p>
        <h2>The Discipline of Typographic Restraint</h2>
        <p>Line length, vertical rhythm, and contrast do more heavy lifting than decorative gradients ever could. Keeping article prose between 62 and 72 characters per line prevents eye fatigue across desktop and tablet screens.</p>
        <blockquote>Typography is what language looks like when it respects the reader's time and attention.</blockquote>
        <h2>Color as Quiet Wayfinding</h2>
        <p>Instead of competing with the story, deep navy ink paired with warm off-white surfaces creates natural contrast. Accent indigo works best when reserved for interactive affordances such as links, primary actions, and active navigation states.</p>
        <ul>
          <li>Limit primary page surfaces to two neutral tones.</li>
          <li>Use consistent 8px spacing multiples for predictable rhythm.</li>
          <li>Test reading comfort at both 375px mobile and 1440px desktop viewports.</li>
        </ul>
      `,
    },
    {
      title: 'PostgreSQL Indexing Strategies Every Backend Engineer Should Master',
      subtitle: 'From B-Tree composite indexes to partial indexes and query plan inspection with EXPLAIN ANALYZE.',
      slug: 'postgresql-indexing-strategies-every-backend-engineer-should-master',
      categorySlug: 'software-engineering',
      authorIndex: 1,
      isFeatured: true,
      viewsCount: 2420,
      daysAgo: 2,
      coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
      tagList: ['PostgreSQL', 'Architecture', 'System Design'],
      content: `
        <p>Most API latency problems are disguised database indexing problems. Adding an index blindly can slow down writes, while missing a single composite index can force sequential scans across millions of rows.</p>
        <h2>Lead With Your Filter and Sort Columns</h2>
        <p>Consider a blogging feed that filters by <code>status = 'PUBLISHED'</code> and orders by <code>publishedAt DESC</code>. A composite index on <code>(status, publishedAt)</code> lets PostgreSQL satisfy both the filter and ordering in a single index scan.</p>
        <pre><code>CREATE INDEX idx_posts_status_published
ON "BlogPost" ("status", "publishedAt" DESC);</code></pre>
        <h2>Verify Assumptions With EXPLAIN ANALYZE</h2>
        <p>Never optimize in the dark. Running <code>EXPLAIN (ANALYZE, BUFFERS)</code> reveals actual row estimates, shared buffer hits, and whether the planner actually chose your index.</p>
      `,
    },
    {
      title: 'Building Production-Ready REST APIs with Express, Zod, and Prisma',
      subtitle: 'A practical blueprint for clean controller-service separation, strict schema validation, and centralized error handling.',
      slug: 'building-production-ready-rest-apis-with-express-zod-and-prisma',
      categorySlug: 'software-engineering',
      authorIndex: 1,
      isFeatured: true,
      viewsCount: 1960,
      daysAgo: 3,
      coverImage: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
      tagList: ['Node.js', 'Prisma', 'Security'],
      content: `
        <p>Express gives teams remarkable freedom, which makes architectural discipline essential as an application grows beyond a handful of endpoints.</p>
        <h2>Validate at the Boundary</h2>
        <p>Every incoming request body should pass through a Zod schema middleware before touching a controller. When invalid payloads fail early with structured field errors, downstream services stay lean and predictable.</p>
        <h2>Centralize Error Translation</h2>
        <p>Instead of scattering try/catch blocks with duplicate status codes across route handlers, wrap async controllers and map operational errors, Zod failures, and Prisma unique constraint violations in one central middleware.</p>
      `,
    },
    {
      title: 'The Art of Writing Technical Documentation People Actually Read',
      subtitle: 'How clear structure, concrete examples, and empathy transform internal engineering wikis and public READMEs.',
      slug: 'the-art-of-writing-technical-documentation-people-actually-read',
      categorySlug: 'culture-writing',
      authorIndex: 4,
      isFeatured: false,
      viewsCount: 1320,
      daysAgo: 4,
      coverImage: 'https://images.unsplash.com/photo-1456324504439-367cee3b3c32?auto=format&fit=crop&w=1200&q=80',
      tagList: ['Editorial', 'Leadership', 'Career'],
      content: `
        <p>Documentation fails when it describes how the author remembers building a system rather than how a newcomer needs to understand it.</p>
        <h2>Start With the Mental Model</h2>
        <p>Before listing twenty configuration flags, spend two paragraphs explaining what problem the system solves, its core entities, and how data flows from request to storage.</p>
        <blockquote>Clarity is kindness at scale: one well-written guide saves dozens of repetitive interruptions.</blockquote>
      `,
    },
    {
      title: 'Practical Evaluation Loops for LLM-Powered Applications',
      subtitle: 'Moving past vibe-checking prompts toward deterministic test suites, latency budgets, and human-in-the-loop review.',
      slug: 'practical-evaluation-loops-for-llm-powered-applications',
      categorySlug: 'ai-machine-learning',
      authorIndex: 3,
      isFeatured: false,
      viewsCount: 1750,
      daysAgo: 5,
      coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
      tagList: ['AI', 'System Design', 'Architecture'],
      content: `
        <p>Shipping an AI prototype takes an afternoon. Making it dependable across edge cases, ambiguous user inputs, and model upgrades requires disciplined evaluation.</p>
        <h2>Build a Golden Dataset Early</h2>
        <p>Collect thirty to fifty real-world examples—especially the tricky ones where formatting or reasoning broke—and run automated assertions after every prompt or retrieval change.</p>
      `,
    },
    {
      title: 'State Architecture in Modern React: Redux Toolkit Without Boilerplate',
      subtitle: 'Separating server-fetched entities, authentication state, and ephemeral UI controls in growing frontend apps.',
      slug: 'state-architecture-in-modern-react-redux-toolkit-without-boilerplate',
      categorySlug: 'technology',
      authorIndex: 0,
      isFeatured: false,
      viewsCount: 1510,
      daysAgo: 6,
      coverImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=1200&q=80',
      tagList: ['React', 'Architecture', 'Web Performance'],
      content: `
        <p>Global state should earn its place. Form inputs and modal toggles belong close to components, while session identity, active filters, and shared caches thrive in predictable Redux slices.</p>
        <h2>Keep Async Thunks Focused</h2>
        <p>Pair Axios interceptors for token injection and error normalization with clean slice reducers so components stay declarative and easy to test.</p>
      `,
    },
    {
      title: 'Zero-Trust Authorization: Why Frontend Role Checks Are Never Enough',
      subtitle: 'Designing server-side ownership checks, JWT verification, and role-based access control that hold up under scrutiny.',
      slug: 'zero-trust-authorization-why-frontend-role-checks-are-never-enough',
      categorySlug: 'software-engineering',
      authorIndex: 1,
      isFeatured: false,
      viewsCount: 1680,
      daysAgo: 7,
      coverImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
      tagList: ['Security', 'Node.js', 'Architecture'],
      content: `
        <p>Hiding an Edit or Admin button in React improves UX, not security. Any client can craft a direct HTTP request with curl or Postman.</p>
        <h2>Derive Identity Strictly From Verified Tokens</h2>
        <p>Never read <code>authorId</code> or <code>userId</code> from a request body. Verify the JWT signature on the server, re-check account status in the database, and enforce record ownership before updating or deleting any resource.</p>
      `,
    },
    {
      title: 'Deep Work Habits for Software Engineers in Async Teams',
      subtitle: 'Structuring unbroken maker blocks, batching code reviews, and writing context-rich updates that reduce meetings.',
      slug: 'deep-work-habits-for-software-engineers-in-async-teams',
      categorySlug: 'productivity',
      authorIndex: 4,
      isFeatured: false,
      viewsCount: 1190,
      daysAgo: 8,
      coverImage: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80',
      tagList: ['Leadership', 'Career', 'Editorial'],
      content: `
        <p>Context switching carries a hidden tax. A five-minute chat interruption during a complex debugging session often costs twenty minutes of mental re-loading.</p>
        <h2>Protect Morning Architecture Blocks</h2>
        <p>Reserve the first two hours of the day for high-cognitive engineering work, and batch pull request reviews and Slack threads into predictable afternoon windows.</p>
      `,
    },
    {
      title: 'From Side Project to First 1,000 Users: Lessons in Distribution',
      subtitle: 'Why shipping quietly rarely works—and how writing helpful tutorials builds durable organic momentum.',
      slug: 'from-side-project-to-first-1000-users-lessons-in-distribution',
      categorySlug: 'startups',
      authorIndex: 5,
      isFeatured: false,
      viewsCount: 1410,
      daysAgo: 9,
      coverImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
      tagList: ['Open Source', 'Editorial', 'Career'],
      content: `
        <p>Builders love polishing features in private, yet early traction almost always comes from talking directly to people experiencing the problem today.</p>
        <h2>Teach the Problem Before Pitching the Product</h2>
        <p>Publishing honest breakdowns of real engineering trade-offs earns trust far faster than promotional announcements.</p>
      `,
    },
    {
      title: 'Accessible Color Contrast and Keyboard Flows in Editorial Web Apps',
      subtitle: 'Practical WCAG habits that make blogs effortless to navigate for screen readers, keyboard users, and mobile readers.',
      slug: 'accessible-color-contrast-and-keyboard-flows-in-editorial-web-apps',
      categorySlug: 'design-ux',
      authorIndex: 2,
      isFeatured: false,
      viewsCount: 980,
      daysAgo: 10,
      coverImage: 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=1200&q=80',
      tagList: ['UI/UX', 'CSS', 'Web Performance'],
      content: `
        <p>Accessibility is not a final polish pass; it is structural engineering for the web. Semantic headings, visible focus rings, and 4.5:1 text contrast benefit every reader on bright screens and small phones alike.</p>
      `,
    },
    {
      title: 'Optimizing Core Web Vitals Without Over-Engineering Your Stack',
      subtitle: 'Image sizing, font loading, route-level code splitting, and eliminating layout shift in Vite + React apps.',
      slug: 'optimizing-core-web-vitals-without-over-engineering-your-stack',
      categorySlug: 'technology',
      authorIndex: 5,
      isFeatured: false,
      viewsCount: 1290,
      daysAgo: 11,
      coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
      tagList: ['Web Performance', 'React', 'CSS'],
      content: `
        <p>Fast websites feel trustworthy. Before introducing complex caching layers, inspect your largest cover images, lazy-load below-the-fold media, and split heavy editor routes with <code>React.lazy</code>.</p>
      `,
    },
    {
      title: 'Mentoring Junior Developers Through Thoughtful Code Reviews',
      subtitle: 'Replacing terse nitpicks with clear reasoning, questions, and appreciation for clean design choices.',
      slug: 'mentoring-junior-developers-through-thoughtful-code-reviews',
      categorySlug: 'career-growth',
      authorIndex: 4,
      isFeatured: false,
      viewsCount: 1120,
      daysAgo: 12,
      coverImage: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
      tagList: ['Leadership', 'Career', 'Open Source'],
      content: `
        <p>A pull request review is one of the highest-leverage teaching moments on an engineering team. Distinguish blocking correctness issues from optional stylistic suggestions so authors build confidence and ownership.</p>
      `,
    },
    {
      title: 'Designing Rich Text Editors on the Web With Tiptap and ProseMirror',
      subtitle: 'How schema-driven documents prevent messy HTML while giving writers a fluid, distraction-free toolbar.',
      slug: 'designing-rich-text-editors-on-the-web-with-tiptap-and-prosemirror',
      categorySlug: 'technology',
      authorIndex: 0,
      isFeatured: false,
      viewsCount: 1075,
      daysAgo: 13,
      coverImage: 'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?auto=format&fit=crop&w=1200&q=80',
      tagList: ['React', 'UI/UX', 'Editorial'],
      content: `
        <p>Legacy contenteditable boxes break unpredictably across browsers. Tiptap builds on ProseMirror's structured document model so headings, blockquotes, lists, and code blocks remain clean and predictable.</p>
      `,
    },
    {
      title: 'Retrieving Signal From Noise: Building Hybrid Search in PostgreSQL',
      subtitle: 'Combining full-text search vectors with trigram matching to help readers discover archived stories.',
      slug: 'retrieving-signal-from-noise-building-hybrid-search-in-postgresql',
      categorySlug: 'ai-machine-learning',
      authorIndex: 3,
      isFeatured: false,
      viewsCount: 940,
      daysAgo: 14,
      coverImage: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1200&q=80',
      tagList: ['PostgreSQL', 'AI', 'System Design'],
      content: `
        <p>Before provisioning a separate search cluster, remember how capable PostgreSQL already is. Case-insensitive filtering, indexed slugs, and clean pagination carry content platforms surprisingly far.</p>
      `,
    },
    {
      title: 'Why Small, Focused Engineering Teams Ship Faster Than Giant Orgs',
      subtitle: 'Reducing coordination overhead through clear domain boundaries and high-trust ownership.',
      slug: 'why-small-focused-engineering-teams-ship-faster-than-giant-orgs',
      categorySlug: 'startups',
      authorIndex: 5,
      isFeatured: false,
      viewsCount: 1620,
      daysAgo: 15,
      coverImage: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
      tagList: ['Leadership', 'Architecture', 'Career'],
      content: `
        <p>Velocity rarely scales linearly with headcount. Teams of four to six engineers who own a product end-to-end eliminate handoff queues and make sharper architectural decisions.</p>
      `,
    },
    {
      title: 'Securing File Uploads in Node.js: MIME Checks, Limits, and Storage Paths',
      subtitle: 'Protecting media endpoints against oversized payloads, path traversal, and dangerous file extensions.',
      slug: 'securing-file-uploads-in-nodejs-mime-checks-limits-and-storage-paths',
      categorySlug: 'software-engineering',
      authorIndex: 1,
      isFeatured: false,
      viewsCount: 1210,
      daysAgo: 16,
      coverImage: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80',
      tagList: ['Security', 'Node.js', 'System Design'],
      content: `
        <p>Allowing users to upload cover images and avatars adds richness to a community platform, provided every upload passes strict MIME validation, extension allowlisting, randomized filenames, and byte size caps.</p>
      `,
    },
    {
      title: 'How to Build a Sustainable Weekly Writing Habit Alongside Full-Time Coding',
      subtitle: 'Capturing ideas during daily debugging, outlining in ten minutes, and shipping imperfect first drafts.',
      slug: 'how-to-build-a-sustainable-weekly-writing-habit-alongside-coding',
      categorySlug: 'productivity',
      authorIndex: 4,
      isFeatured: false,
      viewsCount: 890,
      daysAgo: 17,
      coverImage: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80',
      tagList: ['Editorial', 'Career', 'Productivity'],
      content: `
        <p>You do not need four quiet hours on Sunday to write well. Keep a running scratchpad of bugs you solved and architectural choices you debated—every real problem makes an engaging article.</p>
      `,
    },
    {
      title: 'The Quiet Return of Server-First Thinking in Web Architecture',
      subtitle: 'Balancing rich client interactivity with clear API contracts and lean data payloads.',
      slug: 'the-quiet-return-of-server-first-thinking-in-web-architecture',
      categorySlug: 'technology',
      authorIndex: 0,
      isFeatured: false,
      viewsCount: 1030,
      daysAgo: 18,
      coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
      tagList: ['Architecture', 'React', 'Web Performance'],
      content: `
        <p>Modern web teams are rediscovering simplicity: push heavy filtering, sorting, and pagination to PostgreSQL, keep REST payloads focused, and reserve client JavaScript for responsive editing and interaction.</p>
      `,
    },
    {
      title: 'Designing Comment Threads That Spark Constructive Conversation',
      subtitle: 'How chronological clarity, edit history, and thoughtful moderation transform community discussions.',
      slug: 'designing-comment-threads-that-spark-constructive-conversation',
      categorySlug: 'culture-writing',
      authorIndex: 2,
      isFeatured: false,
      viewsCount: 1340,
      daysAgo: 19,
      coverImage: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
      tagList: ['UI/UX', 'Editorial', 'Open Source'],
      content: `
        <p>Comments turn a static publication into a living salon. Clear attribution, single-level replies, edit controls for authors, and swift moderation tools keep discussions welcoming and high-signal.</p>
      `,
    },
    {
      title: 'Preparing for Senior Software Engineer Interviews Without Burning Out',
      subtitle: 'Focusing on system trade-offs, communication clarity, and real production stories over memorizing trivia.',
      slug: 'preparing-for-senior-software-engineer-interviews-without-burning-out',
      categorySlug: 'career-growth',
      authorIndex: 4,
      isFeatured: false,
      viewsCount: 1890,
      daysAgo: 20,
      coverImage: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=80',
      tagList: ['Career', 'System Design', 'Leadership'],
      content: `
        <p>Senior interviews test judgment under ambiguity. Practice explaining why you chose a particular database constraint, how you handled a production incident, and what you would simplify next time.</p>
      `,
    },
    // Two realistic DRAFT posts for author dashboards
    {
      title: 'Draft: Rate Limiting and Abuse Prevention Patterns for Public APIs',
      subtitle: 'Work-in-progress notes on sliding windows, Redis counters, and graceful 429 responses.',
      slug: 'draft-rate-limiting-and-abuse-prevention-patterns',
      categorySlug: 'software-engineering',
      authorIndex: 1,
      status: 'DRAFT',
      isFeatured: false,
      viewsCount: 0,
      daysAgo: 1,
      coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
      tagList: ['Security', 'Node.js'],
      content: `
        <p>Draft outline covering IP-based rate limiting on login endpoints, token buckets, and clear Retry-After headers.</p>
      `,
    },
    {
      title: 'Draft: Micro-Interactions That Make Reading Feel Effortless',
      subtitle: 'Exploring subtle progress indicators, copy-link feedback, and distraction-free editor modes.',
      slug: 'draft-micro-interactions-that-make-reading-feel-effortless',
      categorySlug: 'design-ux',
      authorIndex: 2,
      status: 'DRAFT',
      isFeatured: false,
      viewsCount: 0,
      daysAgo: 2,
      coverImage: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80',
      tagList: ['UI/UX', 'CSS'],
      content: `
        <p>Notes for an upcoming essay on subtle editorial transitions without visual clutter.</p>
      `,
    },
  ];

  const createdPosts = [];
  for (const p of postsInput) {
    const status = p.status || 'PUBLISHED';
    const publishedAt =
      status === 'PUBLISHED'
        ? new Date(Date.now() - p.daysAgo * 24 * 60 * 60 * 1000)
        : null;

    const validTags = (p.tagList || []).filter((t) => tags[t]);

    const created = await prisma.blogPost.create({
      data: {
        title: p.title,
        slug: p.slug,
        subtitle: p.subtitle,
        excerpt: buildExcerpt(p.content),
        content: p.content.trim(),
        coverImage: p.coverImage,
        status,
        isFeatured: Boolean(p.isFeatured),
        viewsCount: p.viewsCount || 0,
        authorId: users[p.authorIndex].id,
        categoryId: categories[p.categorySlug].id,
        readingTime: calcReadingTime(p.content),
        publishedAt,
        tags: {
          create: validTags.map((tagName) => ({
            tag: { connect: { id: tags[tagName].id } },
          })),
        },
      },
    });
    createdPosts.push(created);
  }

  // Create realistic threaded comments + likes on top published articles
  const sampleComments = [
    {
      postIndex: 0,
      authorIndex: 1,
      content: 'The point about keeping prose between 62 and 72 characters per line resonates strongly. It immediately improves long-form readability on wide monitors.',
    },
    {
      postIndex: 0,
      authorIndex: 4,
      content: 'Deep navy on warm off-white is such an underrated pairing. Much easier on the eyes than pure #000 on #FFF.',
    },
    {
      postIndex: 1,
      authorIndex: 3,
      content: 'EXPLAIN (ANALYZE, BUFFERS) saved us from a 1.8-second query bottleneck last sprint. Great breakdown of composite index column ordering!',
    },
    {
      postIndex: 1,
      authorIndex: 0,
      content: 'Concise and practical. Would love a follow-up covering GIN indexes for JSONB and full-text search vectors.',
    },
    {
      postIndex: 2,
      authorIndex: 5,
      content: 'Centralizing Prisma P2002 error mapping in one Express error middleware cleaned up half of our route files.',
    },
    {
      postIndex: 4,
      authorIndex: 1,
      content: 'Building a 40-example golden eval set before tweaking prompts is probably the highest-ROI habit in AI engineering right now.',
    },
    {
      postIndex: 6,
      authorIndex: 4,
      content: 'Great reminder that deriving user identity from verified JWT claims on the server is non-negotiable.',
    },
    {
      postIndex: 18,
      authorIndex: 0,
      content: 'Chronological clarity + author edit/delete controls really do elevate the tone of technical discussions.',
    },
  ];

  const createdTopComments = [];
  for (const c of sampleComments) {
    const comment = await prisma.comment.create({
      data: {
        content: c.content,
        authorId: users[c.authorIndex].id,
        blogPostId: createdPosts[c.postIndex].id,
      },
    });
    createdTopComments.push(comment);
  }

  // Add nested replies
  if (createdTopComments[0]) {
    await prisma.comment.create({
      data: {
        content: 'Totally agree, Arjun! Pairing max-w-prose with generous line-height makes technical essays feel like a printed journal.',
        authorId: users[2].id,
        blogPostId: createdPosts[0].id,
        parentId: createdTopComments[0].id,
      },
    });
  }

  if (createdTopComments[2]) {
    await prisma.comment.create({
      data: {
        content: 'Appreciate that, Kabir! A follow-up on GIN and partial indexes is already in my drafts.',
        authorId: users[1].id,
        blogPostId: createdPosts[1].id,
        parentId: createdTopComments[2].id,
      },
    });
  }

  // Add sample comment likes
  if (createdTopComments[0] && createdTopComments[2]) {
    await prisma.commentLike.createMany({
      data: [
        { userId: users[0].id, commentId: createdTopComments[0].id },
        { userId: users[2].id, commentId: createdTopComments[0].id },
        { userId: users[1].id, commentId: createdTopComments[2].id },
        { userId: users[4].id, commentId: createdTopComments[2].id },
      ],
    });
  }

  console.log(
    `Seeded ${users.length} users, ${Object.keys(categories).length} categories, ${Object.keys(tags).length} tags, ${createdPosts.length} blog posts, and threaded comments.`
  );
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
