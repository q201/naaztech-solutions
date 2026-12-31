import type { BlogSeed } from './types';

export const engineeringBlogs: BlogSeed[] = [
  {
    slug: 'migrating-express-to-nextjs-postgres',
    title: 'Complete Guide to Migrating Legacy Express/JSON Apps to Next.js 15 & PostgreSQL',
    excerpt:
      'Step-by-step playbook for moving a flat-file Express website to Next.js 15 App Router, TypeScript, Prisma ORM, and PostgreSQL without losing SEO rankings or customer data.',
    categorySlug: 'engineering',
    coverIcon: '🏗️',
    coverImage: '/images/blogs/nextjs-postgres.svg',
    tags: ['Next.js', 'PostgreSQL', 'Prisma', 'Migration', 'Full-Stack'],
    authorName: 'Quasim Ali',
    authorRole: 'Founder & CEO',
    readTime: '9 min read',
    featured: true,
    content: `Starting a company website with Express and local JSON files is fast and pragmatic. But as soon as you add user accounts, blogs, digital products, and an admin panel, flat JSON storage turns into a bottleneck: concurrent writes risk corruption, relational queries become messy, and static HTML pages miss dynamic SEO and server-side rendering.

Here is the exact migration roadmap we used on NaazTech Solutions to transition cleanly to Next.js 15, TypeScript, Prisma, and PostgreSQL.

## Phase 1: Design a Relational Schema First

Audit every existing JSON file (\`services.json\`, \`messages.json\`, \`orders.json\`, \`users.json\`) and model explicit relationships in \`prisma/schema.prisma\`:

- Use \`enum UserRole { CUSTOMER ADMIN }\` for strict role safety.
- Add foreign keys (\`userId\`, \`categoryId\`, \`serviceId\`) with sensible \`onDelete\` behavior (\`SetNull\` for historical orders, \`Cascade\` for session tokens).
- Index slugs, email fields, and common list filters (\`@@index([published, createdAt])\`).

## Phase 2: Build Idempotent Seed & Migration Scripts

Never migrate production data manually through SQLGUIs. Write TypeScript seed scripts using \`upsert\` keyed on unique slugs or IDs so they can be safely re-run multiple times without creating duplicates. Preserve original inquiry dates, customer emails, and order references verbatim.

## Phase 3: Port Pages to App Router Server Components

Move public marketing pages into Server Components so data loads straight from PostgreSQL on the server with zero client waterfall:

- Convert static HTML meta tags to Next.js \`Metadata\` exports and \`generateMetadata\` for dynamic slugs.
- Replace static \`public/sitemap.xml\` and \`public/robots.txt\` files with dynamic \`src/app/sitemap.ts\` and \`src/app/robots.ts\`.
- Keep interactive pieces (filter bars, forms, search, admin tables) inside small \`'use client'\` components.

## Phase 4: Replace Ad-Hoc Auth with NextAuth v4

Swap custom file-based token checks for NextAuth with Prisma Adapter, bcrypt-hashed passwords, JWT session callbacks carrying \`role\`, and server-side guards (\`getServerSession\`) on every protected page and API route.

## Phase 5: Preserve Existing URLs & SEO Equity

Keep existing slug structures identical wherever possible. For legacy \`.html\` URLs (\`/about.html\`, \`/contact.html\`), configure permanent 301 redirects in \`next.config.mjs\` so search engines transfer ranking signals seamlessly.

## Conclusion

Migrating incrementally from Express + JSON to Next.js 15 + PostgreSQL unlocks strong type safety, reliable concurrent data storage, dynamic SEO, and a much faster developer experience. Plan the schema first, write idempotent migration scripts, and verify every URL redirect before flipping traffic.`,
  },
  {
    slug: 'clean-rest-app-router-apis-zod',
    title: 'Designing Clean Next.js App Router APIs with Zod Validation & Proper Error Handling',
    excerpt:
      'Establish consistent JSON contracts, strict runtime input validation, predictable HTTP status codes, and safe error logging across all your API endpoints.',
    categorySlug: 'engineering',
    coverIcon: '🧩',
    tags: ['API Design', 'Zod', 'TypeScript', 'Next.js', 'Backend'],
    authorName: 'Quasim Ali',
    authorRole: 'Founder & CEO',
    readTime: '7 min read',
    content: `TypeScript only protects you at compile time. Once a request arrives over HTTP from a browser or webhook, \`req.json()\` can contain missing fields, wrong types, oversized strings, or malicious payloads.

Consistent API conventions make both frontend integration and debugging dramatically easier.

## 1. Validate Every Input with Zod

Define a concise schema at the top of each route handler:

- Trim whitespace from user-entered strings.
- Enforce sensible \`min\` and \`max\` lengths and proper email/URL formats.
- Use \`safeParse\` so invalid payloads return a clean \`400 Bad Request\` with the first actionable error message instead of throwing an unhandled exception.

## 2. Use a Predictable Response Envelope

Stick to one consistent shape across the entire project:

- Success: \`{ success: true, data, message? }\`
- Error: \`{ success: false, message }\`

Frontend components can handle every mutation uniformly without guessing whether an endpoint returns \`error\`, \`err\`, \`msg\`, or raw text.

## 3. Return Accurate HTTP Status Codes

- \`200 OK\` for reads and updates
- \`201 Created\` for newly created resources
- \`400 Bad Request\` for validation failures
- \`401 Unauthorized\` when not logged in
- \`403 Forbidden\` when logged in without required role
- \`404 Not Found\` when a record does not exist
- \`500 Internal Server Error\` for unexpected server exceptions

## 4. Keep Internal Details Out of Client Errors

Log full error stacks on the server with the route name (\`console.error('POST /api/admin/blogs error:', err)\`), but return a friendly, generic message to the browser. Never leak database connection strings, SQL snippets, or stack traces to end users.

## Conclusion

Combining Zod runtime validation, a uniform JSON response contract, clean status codes, and shared auth helpers turns ad-hoc route handlers into a maintainable, rock-solid backend layer.`,
  },
  {
    slug: 'typescript-patterns-prevent-production-bugs',
    title: 'TypeScript Patterns That Prevent Production Bugs in Full-Stack Teams',
    excerpt:
      'Move beyond basic type annotations with discriminated unions, exhaustive checks, strict null handling, and shared DTO types between Prisma, APIs, and React.',
    categorySlug: 'engineering',
    coverIcon: '🔷',
    tags: ['TypeScript', 'Code Quality', 'Engineering', 'Full-Stack'],
    authorName: 'Quasim Ali',
    authorRole: 'Founder & CEO',
    readTime: '7 min read',
    content: `Most teams adopt TypeScript and still ship avoidable runtime errors because they fall back on \`any\`, loose optional flags, or duplicated interface definitions that drift out of sync with the database.

Here are the highest-value TypeScript habits that keep production codebases calm and predictable.

## 1. Replace Boolean Soup with Discriminated Unions

Instead of juggling \`isLoading\`, \`isError\`, and \`data\` simultaneously (which allows impossible states like \`isLoading: true\` with an error message), model explicit states:

\`type AsyncState<T> = { status: 'idle' } | { status: 'loading' } | { status: 'error'; message: string } | { status: 'success'; data: T };\`

Now TypeScript forces every consumer to handle each state cleanly before accessing \`data\`.

## 2. Derive Types from Your Single Source of Truth

- Let Prisma generate database entity types automatically.
- Use \`z.infer<typeof schema>\` so request types always match Zod validation rules.
- Serialize \`Date\` fields explicitly with \`.toISOString()\` at the Server Component → Client Component boundary so runtime props match declared types identically.

## 3. Avoid Blind Type Assertions (\`as\`)

Using \`as SomeType\` silences the compiler without verifying the data at runtime. Reserve type assertions for narrowed edge cases and prefer Zod parsing or custom type guards when crossing network boundaries.

## 4. Keep Strict Mode & CI Typechecks Enabled

Run \`npx tsc --noEmit\` in CI on every commit. A 5-second typecheck catches renamed props, missing required fields, and broken imports across the entire repo immediately.

## Conclusion

Good TypeScript design models your business rules cleanly so invalid states simply cannot compile. Combine strict mode, derived types, and discriminated unions to eliminate entire classes of production bugs.`,
  },
  {
    slug: 'building-rbac-safely-nextauth-server-components',
    title: 'Building Role-Based Access Control (RBAC) Safely with NextAuth & Server Components',
    excerpt:
      'Design rock-solid admin and customer separation using NextAuth JWT callbacks, server-side guards, isolated admin portals, and defense-in-depth API authorization.',
    categorySlug: 'engineering',
    coverIcon: '🔐',
    tags: ['RBAC', 'NextAuth', 'Security', 'Next.js', 'Architecture'],
    authorName: 'Quasim Ali',
    authorRole: 'Founder & CEO',
    readTime: '8 min read',
    content: `Almost every SaaS platform, agency site, or digital store needs at least two roles: **CUSTOMER** and **ADMIN**. Implementing RBAC poorly — such as trusting client-side role checks or hiding admin links in CSS — leaves sensitive operations exposed.

Here is the clean, defense-in-depth RBAC pattern used in NaazTech Solutions.

## 1. Store Roles in the Database with an Enum

Use a strict Prisma enum (\`enum UserRole { CUSTOMER ADMIN }\`) defaulting every newly registered account to \`CUSTOMER\`. Never accept a \`role\` field from public signup endpoints.

## 2. Propagate Role Through NextAuth Callbacks

Inside \`authOptions.callbacks\`:

- Copy \`user.role\` onto the JWT token inside the \`jwt\` callback on sign-in.
- Copy \`token.role\` onto \`session.user.role\` inside the \`session\` callback.
- Augment TypeScript module definitions in \`src/types/next-auth.d.ts\` so \`session.user.role\` is fully typed everywhere.

## 3. Gate Pages AND Every API Route Separately

Create one reusable server helper (\`requireAdmin()\`) that checks both \`session?.user?.id\` (returning \`401\`) and \`session.user.role === 'ADMIN'\` (returning \`403\`). Call it as the very first line in every \`/api/admin/*\` handler — regardless of whether the UI page already checks the session.

## 4. Isolate the Admin Experience

Render a dedicated standalone login screen directly at \`/admin\` when an unauthenticated or non-admin visitor opens it. Hide public marketing navigation and footers so the admin console looks and behaves like a true internal operations tool.

## Conclusion

Layered RBAC is straightforward when centralized: database enums, typed NextAuth callbacks, a single \`requireAdmin()\` helper, and server-gated UI routes protect every sensitive workflow reliably.`,
  },
  {
    slug: 'technical-debt-refactoring-playbook',
    title: 'Technical Debt & Refactoring Playbook: When to Rewrite vs. Incrementally Improve',
    excerpt:
      'Make smarter engineering decisions under deadline pressure by categorizing technical debt, protecting critical flows, and avoiding risky big-bang rewrites.',
    categorySlug: 'engineering',
    coverIcon: '🛠️',
    tags: ['Refactoring', 'Architecture', 'Tech Debt', 'Leadership'],
    authorName: 'Quasim Ali',
    authorRole: 'Founder & CEO',
    readTime: '7 min read',
    content: `Not all messy code deserves an immediate rewrite. Startups that rewrite working products prematurely lose months of momentum, while teams that ignore critical debt grind to a halt under cascading bugs.

Use this practical framework to decide what to fix now, what to schedule, and what to leave alone.

## Classify Debt by Business Impact

- **Interest-bearing debt**: Code in a module you edit every week (e.g., an overgrown 1,500-line dashboard component). Extract focused sub-components early because every future change pays a tax.
- **Dormant debt**: An older helper script that runs cleanly and rarely changes. Leave it alone until requirements actually touch it.
- **Risk debt**: Missing validation, unprotected endpoints, or unbacked databases. Fix immediately before adding new features.

## Prefer the Strangler Fig Pattern Over Big-Bang Rewrites

Instead of freezing feature delivery for three months to rewrite everything, replace one slice at a time while keeping the live app shippable:

- Carve new features into clean modular components (like separating \`DigitalProductsAdmin.tsx\` from \`AdminDashboard.tsx\`).
- Wrap legacy storage behind typed service functions before swapping the underlying database.
- Verify every slice with \`tsc --noEmit\`, build checks, and route smoke tests.

## Track Debt Transparently in Your Roadmap

Keep a short "Repo Hygiene & Debt" section right inside your central \`TODO.md\` so stakeholders see cleanup tasks alongside user-facing features (like untracking build artifacts, hardening passwords, and consolidating API helpers).

## Conclusion

Healthy codebases evolve steadily. Refactor code that actively slows your team down, fix security risks immediately, and keep every change small, verifiable, and shippable.`,
  },
];
