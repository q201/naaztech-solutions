import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const SNAPSHOT_DATE = '2027-01-02';

const TRENDS = [
  // ---- UNITED STATES (geo=US) ----
  {
    region: 'US',
    title: 'georgia football',
    searchVolume: '1M+',
    category: 'Sports',
    startedAt: 'Jan 1, 2027 9:30 PM IST',
    growth: '↑ 1,000%+',
    breakdown: ['peach bowl 2027', 'uga vs byu', 'gunner stockton', 'kirby smart', 'mercedes benz stadium'],
    summary:
      'College Football Playoff quarterfinal coverage at the Peach Bowl (Georgia Bulldogs vs. BYU) triggered over 1M searches for live scores, quarterback stats, and broadcast details.',
    takeaway:
      'Sudden 1M+ live-event spikes crush apps that poll SQL directly. Use CDN stale-while-revalidate caching and Redis pub/sub fan-out to stay fast.',
    relatedLink: '/blogs/scaling-live-sports-apps-1m-concurrent-users',
    relatedLabel: 'Read Scaling Guide →',
    hookIdea: '"1M+ people searched Georgia vs BYU in one hour — here is how live sports apps survive that spike without crashing."',
    snapshotDate: SNAPSHOT_DATE,
    featured: true,
  },
  {
    region: 'US',
    title: 'moab',
    searchVolume: '500K+',
    category: 'World News',
    startedAt: 'Jan 2, 2027 6:20 AM IST',
    growth: '↑ 1,000%+',
    breakdown: ['iran news', 'us iran war', 'gbu-43', 'mother of all bombs', 'middle east'],
    summary:
      'Major Middle East escalation news drove widespread US searches for "MOAB" (GBU-43/B Massive Ordnance Air Blast) and live updates on US–Iran developments.',
    takeaway:
      'Breaking news exposes static chatbots immediately. Production RAG pipelines need timestamped chunks, hybrid BM25 + vector search, and strict source citations.',
    relatedLink: '/blogs/realtime-ai-news-alert-pipelines-rag',
    relatedLabel: 'Read Real-Time RAG Guide →',
    hookIdea: '"Why ChatGPT fails on breaking news — and the 5-step RAG architecture that actually stays accurate."',
    snapshotDate: SNAPSHOT_DATE,
    featured: true,
  },
  {
    region: 'US',
    title: 'notre dame fighting irish football',
    searchVolume: '500K+',
    category: 'Sports',
    startedAt: 'Jan 1, 2027 10:40 PM IST',
    growth: '↑ 1,000%+',
    breakdown: ['cotton bowl 2027', 'iowa vs notre dame', 'marcus freeman', 'cfp quarterfinal'],
    summary:
      'Notre Dame vs. Iowa in the Cotton Bowl quarterfinal dominated New Year’s Day sports searches across TV schedules, rosters, and CFP playoff bracket updates.',
    takeaway:
      'Interactive brackets, match trackers, and real-time scoreboards are high-engagement web patterns easily powered by Next.js Server Components + edge caching.',
    relatedLink: '/blogs/scaling-live-sports-apps-1m-concurrent-users',
    relatedLabel: 'Architecture Deep Dive →',
    hookIdea: '"How to build a real-time playoff bracket & score tracker in Next.js without melting your database."',
    snapshotDate: SNAPSHOT_DATE,
    featured: true,
  },
  {
    region: 'US',
    title: 'rose bowl postponement',
    searchVolume: '200K+',
    category: 'Sports',
    startedAt: 'Jan 2, 2027 12:30 AM IST',
    growth: '↑ 1,000%+',
    breakdown: ['rose bowl rain', 'texas vs wake forest', 'pasadena weather', 'rose parade 2027'],
    summary:
      'Severe Pasadena weather sparked 200K+ searches asking whether the 2027 Rose Bowl game (Texas vs. Wake Forest) and parade were delayed or rescheduled.',
    takeaway:
      'Always model event statuses explicitly (SCHEDULED, DELAYED, RESCHEDULED, LIVE, FINAL) instead of simple booleans in booking and event SaaS apps.',
    relatedLink: '/blogs/scaling-live-sports-apps-1m-concurrent-users',
    relatedLabel: 'Learn Event State Design →',
    hookIdea: '"One weather delay breaks thousands of poorly designed event apps — here is the state machine fix."',
    snapshotDate: SNAPSHOT_DATE,
    featured: false,
  },
  {
    region: 'US',
    title: '76ers vs bucks',
    searchVolume: '200K+',
    category: 'Sports',
    startedAt: 'Jan 2, 2027 5:30 AM IST',
    growth: '↑ 500%+',
    breakdown: ['nba', 'mavericks vs rockets', 'bucks vs 76ers'],
    summary:
      'Prime-time NBA matchups (76ers vs. Bucks, alongside Mavericks vs. Rockets) pushed strong box-score, player stats, and streaming searches across the US.',
    takeaway:
      'Short-form stats cards and mobile-first live dashboards convert best when served from a starter kit with auth, caching, and admin tooling ready.',
    relatedLink: '/digital-products/nextjs-prisma-saas-starter-kit',
    relatedLabel: 'Explore SaaS Starter Kit →',
    hookIdea: '"Want to ship a niche sports dashboard SaaS in a weekend? Here is the exact Next.js + Prisma stack."',
    snapshotDate: SNAPSHOT_DATE,
    featured: false,
  },
  {
    region: 'US',
    title: 'spurs vs wizards',
    searchVolume: '200K+',
    category: 'Sports',
    startedAt: 'Jan 2, 2027 2:30 AM IST',
    growth: '↑ 500%+',
    breakdown: ['san antonio spurs', 'washington wizards', 'aj dybantsa', 'dylan harper'],
    summary:
      'Rising young stars (Dylan Harper, AJ Dybantsa) fueled heavy NBA highlight and box-score interest around the Spurs vs. Wizards matchup.',
    takeaway:
      'Highlight clips and player breakdown Reels routinely outperform generic posts. Batch vertical templates once and ship daily.',
    relatedLink: '/digital-products/viral-instagram-shorts-bundle-500',
    relatedLabel: 'Get 500+ Reels Bundle →',
    hookIdea: '"How creators turn trending game highlights into 30 days of viral vertical videos in under an hour."',
    snapshotDate: SNAPSHOT_DATE,
    featured: false,
  },
  {
    region: 'US',
    title: 'costco',
    searchVolume: '200K+',
    category: 'Finance',
    startedAt: 'Jan 1, 2027 8:00 PM IST',
    growth: '↑ 800%+',
    breakdown: ['new years day hours', 'walmart open today', 'are banks open today', 'mail delivery'],
    summary:
      'Holiday hours queries peaked on New Year’s Day as shoppers checked whether Costco, Walmart, Target, banks, and mail carriers were open.',
    takeaway:
      'Predictable annual holiday searches are gold for local SEO — update evergreen "Holiday Hours" pages 2 weeks early with structured schema.',
    relatedLink: '/blogs/turn-google-trends-csv-into-content-with-ai',
    relatedLabel: 'Read Trend SEO Playbook →',
    hookIdea: '"Costco hits 200K+ searches every Jan 1 — here is how smart brands capture predictable seasonal traffic."',
    snapshotDate: SNAPSHOT_DATE,
    featured: false,
  },
  {
    region: 'US',
    title: 'celtics vs jazz',
    searchVolume: '100K+',
    category: 'Sports',
    startedAt: 'Jan 2, 2027 7:10 AM IST',
    growth: '↑ 400%+',
    breakdown: ['paul george injury', 'utah jazz', 'jayson tatum'],
    summary:
      'Injury updates and star-player availability around Celtics vs. Jazz generated 100K+ searches for real-time lineup news.',
    takeaway:
      'Fast push alerts and webhook-driven status updates beat slow email digests when users care about time-sensitive lineup or outage news.',
    relatedLink: '/services#quote-calculator',
    relatedLabel: 'Build a Custom Alert App →',
    hookIdea: '"How real-time alert pipelines notify 50K users in under 2 seconds."',
    snapshotDate: SNAPSHOT_DATE,
    featured: false,
  },
  {
    region: 'US',
    title: 'jetblue plane crash fort lauderdale',
    searchVolume: '100K+',
    category: 'World News',
    startedAt: 'Jan 2, 2027 6:40 AM IST',
    growth: '↑ 1,000%+',
    breakdown: ['jetblue 1784', 'fll airport', 'fort lauderdale ground stop'],
    summary:
      'Reports around JetBlue Flight 1784 and Fort Lauderdale–Hollywood International Airport (FLL) ground stops drove urgent travel and aviation searches.',
    takeaway:
      'Exact identifiers like flight numbers ("JetBlue 1784") and airport codes ("FLL") prove why hybrid search (BM25 + vectors) is essential in AI apps.',
    relatedLink: '/blogs/realtime-ai-news-alert-pipelines-rag',
    relatedLabel: 'Why Hybrid Search Wins →',
    hookIdea: '"Vector-only AI fails on exact names & flight numbers — hybrid search fixes it in 10 lines."',
    snapshotDate: SNAPSHOT_DATE,
    featured: true,
  },
  {
    region: 'US',
    title: 'box truck explosion nyc',
    searchVolume: '50K+',
    category: 'World News',
    startedAt: 'Jan 1, 2027 10:50 PM IST',
    growth: '↑ 700%+',
    breakdown: ['east village explosion', 'manhattan', 'propane tank', 'nyc news'],
    summary:
      'An East Village box-truck explosion in Manhattan drew 50K+ searches from residents and national news readers seeking safety updates.',
    takeaway:
      'Local alert apps must deduplicate multi-source reports and cite verified sources before sending notifications to prevent misinformation.',
    relatedLink: '/digital-products/production-rag-ai-ebook',
    relatedLabel: 'Get Production RAG Playbook →',
    hookIdea: '"How AI news aggregators filter rumors from verified breaking alerts."',
    snapshotDate: SNAPSHOT_DATE,
    featured: false,
  },
  {
    region: 'US',
    title: 'al-nassr vs al-hilal',
    searchVolume: '50K+',
    category: 'Sports',
    startedAt: 'Jan 1, 2027 9:10 PM IST',
    growth: '↑ 600%+',
    breakdown: ['saudi pro league', 'al-nassr standings', 'gabriel martinelli'],
    summary:
      'The marquee Saudi Pro League rivalry trended simultaneously in BOTH the US (50K+) and India (200K+), making it one of today’s top global overlaps.',
    takeaway:
      'Global overlap topics are ideal for dual-region sites — pair international USD pricing with localized India INR checkout to capture both audiences.',
    relatedLink: '/blogs/scaling-live-sports-apps-1m-concurrent-users',
    relatedLabel: 'Read Global Scaling Guide →',
    hookIdea: '"One match trending in BOTH the US and India — how global apps localize currency & speed."',
    snapshotDate: SNAPSHOT_DATE,
    featured: true,
  },
  {
    region: 'US',
    title: 'leeds vs everton',
    searchVolume: '50K+',
    category: 'Sports',
    startedAt: 'Jan 2, 2027 12:20 AM IST',
    growth: '↑ 400%+',
    breakdown: ['leeds united', 'everton', 'noah okafor', 'sean longstaff'],
    summary:
      'English football fans searched standings, match highlights, and player updates for Leeds United vs. Everton.',
    takeaway:
      'Programmatic SEO pages for fixtures and standings work best with clean metadata, JSON-LD schema, and fast server-side rendering.',
    relatedLink: '/blogs/turn-google-trends-csv-into-content-with-ai',
    relatedLabel: 'Read Content Workflow →',
    hookIdea: '"How clean SEO structure helps small sites rank during busy match weekends."',
    snapshotDate: SNAPSHOT_DATE,
    featured: false,
  },
  {
    region: 'US',
    title: 'brendan dassey',
    searchVolume: '50K+',
    category: 'Entertainment',
    startedAt: 'Jan 2, 2027 12:20 AM IST',
    growth: '↑ 500%+',
    breakdown: ['making a murderer', 'steven avery', 'tony evers'],
    summary:
      'Renewed legal discussion around Brendan Dassey (of Netflix’s Making a Murderer) and Wisconsin Governor Tony Evers drove 50K+ searches.',
    takeaway:
      'Deep-dive explainer formats retain readers 3× longer than thin summaries — use clear timelines, FAQs, and contextual links.',
    relatedLink: '/digital-products/chatgpt-claude-business-prompt-pack',
    relatedLabel: 'Get 1,000+ AI Prompts →',
    hookIdea: '"Why long-form explainers beat short news blurbs for SEO retention in 2027."',
    snapshotDate: SNAPSHOT_DATE,
    featured: false,
  },
  {
    region: 'US',
    title: 'social security payroll rules 2027',
    searchVolume: '20K+',
    category: 'Finance',
    startedAt: 'Jan 1, 2027 7:20 PM IST',
    growth: '↑ 300%+',
    breakdown: ['2027 payroll changes', 'tax rules', 'hr compliance'],
    summary:
      'Employers, freelancers, and HR teams searched for updated 2027 Social Security payroll thresholds and withholding rules taking effect in January.',
    takeaway:
      'Versioned tax tables and clean dual-currency invoicing turn painful annual compliance updates into a 2-minute config change.',
    relatedLink: '/blogs/2027-payroll-tax-automation-saas-guide',
    relatedLabel: 'Read 2027 Payroll Guide →',
    hookIdea: '"2027 payroll rules just kicked in — stop hard-coding tax rates in your invoices."',
    snapshotDate: SNAPSHOT_DATE,
    featured: true,
  },
  {
    region: 'US',
    title: 'starry night vandalized',
    searchVolume: '20K+',
    category: 'World News',
    startedAt: 'Jan 2, 2027 6:40 AM IST',
    growth: '↑ 600%+',
    breakdown: ['van gogh', 'moma nyc', 'paint thrown'],
    summary:
      'Reports of paint thrown at Van Gogh’s The Starry Night at MoMA in New York quickly spread across social feeds and news searches.',
    takeaway:
      'Visual stories win on carousels and thumbnails — pair clear headlines with cohesive brand templates for higher click-through rates.',
    relatedLink: '/digital-products/canva-carousel-thumbnail-mega-kit',
    relatedLabel: 'Get 120+ Canva Kit →',
    hookIdea: '"High-CTR carousel design rules that stop the scroll on breaking visual stories."',
    snapshotDate: SNAPSHOT_DATE,
    featured: false,
  },

  // ---- INDIA (geo=IN) ----
  {
    region: 'IN',
    title: 'bhuvneshwar kumar',
    searchVolume: '200K+',
    category: 'Sports',
    startedAt: '8 hours ago',
    growth: '↑ 1,000%',
    breakdown: ['rinku singh', 'prashant veer', 'priyam garg'],
    summary:
      'Indian cricket news involving Bhuvneshwar Kumar, Rinku Singh, Prashant Veer, and Priyam Garg surged past 200K+ searches in the past 24 hours.',
    takeaway:
      'Cricket drives India’s sharpest mobile traffic bursts. Optimize Core Web Vitals, lightweight bundles, and mobile-first UX to convert Indian users.',
    relatedLink: '/blogs/scaling-live-sports-apps-1m-concurrent-users',
    relatedLabel: 'Read Scaling Guide →',
    hookIdea: '"200K+ cricket fans hit search at once — 3 mobile performance rules every Indian app needs."',
    snapshotDate: SNAPSHOT_DATE,
    featured: true,
  },
  {
    region: 'IN',
    title: 'al-nassr vs al-hilal',
    searchVolume: '200K+',
    category: 'Sports',
    startedAt: '20 hours ago',
    growth: '↑ 1,000%',
    breakdown: ['al-nassr vs al hilal sfc standings', 'saudi pro league'],
    summary:
      'Saudi Pro League clash Al-Nassr vs. Al-Hilal pulled 200K+ searches in India while also trending in the US (50K+).',
    takeaway:
      'Cross-region sports spikes are a reminder to keep checkout effortless in India (Razorpay UPI/QR) while offering global transfers abroad.',
    relatedLink: '/blogs/scaling-live-sports-apps-1m-concurrent-users',
    relatedLabel: 'Read Global Architecture →',
    hookIdea: '"Why global hits need BOTH Razorpay (India) and Wise/Payoneer (International) on day one."',
    snapshotDate: SNAPSHOT_DATE,
    featured: true,
  },
  {
    region: 'IN',
    title: 'iulia vantur',
    searchVolume: '200K+',
    category: 'Entertainment',
    startedAt: '23 hours ago',
    growth: '↑ 1,000%',
    breakdown: ['salman khan news', 'iulia vantur salman khan'],
    summary:
      'Bollywood headlines mentioning Iulia Vantur and Salman Khan drove high entertainment search volume across India.',
    takeaway:
      'Skip celebrity gossip on a tech/agency domain — instead study *headline clarity* and *thumbnail curiosity* for your own educational content.',
    relatedLink: '/blogs/turn-google-trends-csv-into-content-with-ai',
    relatedLabel: 'Read Trend Filtering Guide →',
    hookIdea: '"Never chase celebrity clicks on a tech site — steal their headline hooks instead."',
    snapshotDate: SNAPSHOT_DATE,
    featured: false,
  },
  {
    region: 'IN',
    title: 'cm kamal yojana status (सीएम कमल योजना)',
    searchVolume: '100K+',
    category: 'Finance',
    startedAt: '23 hours ago',
    growth: '↑ 1,000%',
    breakdown: ['uttar pradesh', 'up cm kamal yojana status check online'],
    summary:
      'High search demand in Uttar Pradesh for checking CM Kamal Yojana eligibility and online application status.',
    takeaway:
      'People love simple step-by-step status checkers and bilingual Hindi/English guides — a huge opportunity for clean civic & fintech web apps.',
    relatedLink: '/blogs/2027-payroll-tax-automation-saas-guide',
    relatedLabel: 'Read Compliance SaaS Guide →',
    hookIdea: '"Why simple mobile-friendly status portals get 100K+ searches in Tier-2/3 India."',
    snapshotDate: SNAPSHOT_DATE,
    featured: true,
  },
  {
    region: 'IN',
    title: 'iran',
    searchVolume: '100K+',
    category: 'World News',
    startedAt: '13 hours ago',
    growth: '↑ 1,000%',
    breakdown: ['iran news', 'us iran news', 'iran war'],
    summary:
      'India saw a 100K+ surge in searches around Iran and US–Iran news, overlapping directly with the US "MOAB" trend (500K+).',
    takeaway:
      'Global geopolitical spikes fuel demand for fast, cited, hallucination-free AI summaries built on production RAG pipelines.',
    relatedLink: '/blogs/realtime-ai-news-alert-pipelines-rag',
    relatedLabel: 'Read Real-Time RAG Guide →',
    hookIdea: '"Iran news is spiking in India AND the US — here is how cited AI news tools stay reliable."',
    snapshotDate: SNAPSHOT_DATE,
    featured: true,
  },
  {
    region: 'IN',
    title: 'mahhi vij',
    searchVolume: '50K+',
    category: 'Entertainment',
    startedAt: '23 hours ago',
    growth: '↑ 800%',
    breakdown: ['mahhi vij father'],
    summary:
      'Entertainment and family news around TV actor Mahhi Vij trended across India with 50K+ searches.',
    takeaway:
      'Keep your site laser-focused on your niche; curate only high-signal business, tech, and content-creation angles for SEO authority.',
    relatedLink: '/digital-products/canva-carousel-thumbnail-mega-kit',
    relatedLabel: 'Browse Brand Templates →',
    hookIdea: '"How topical authority beats random viral traffic for SaaS & agency websites."',
    snapshotDate: SNAPSHOT_DATE,
    featured: false,
  },
  {
    region: 'IN',
    title: 'dubai news',
    searchVolume: '20K+',
    category: 'World News',
    startedAt: '9 hours ago',
    growth: '↑ 1,000%',
    breakdown: ['dubai', 'dubai attack', 'uae news'],
    summary:
      'Indian readers closely tracked breaking news out of Dubai and the wider UAE alongside Middle East updates.',
    takeaway:
      'Travel, diaspora, and cross-border business audiences depend on reliable real-time updates and clear regional context.',
    relatedLink: '/blogs/realtime-ai-news-alert-pipelines-rag',
    relatedLabel: 'Read Alert Pipeline Guide →',
    hookIdea: '"How modern travel & news apps send verified regional alerts without spam."',
    snapshotDate: SNAPSHOT_DATE,
    featured: false,
  },
];

async function main() {
  await prisma.trendItem.deleteMany({ where: { snapshotDate: SNAPSHOT_DATE } });
  const res = await prisma.trendItem.createMany({ data: TRENDS });
  console.log(`Seeded ${res.count} rich trend items for snapshot ${SNAPSHOT_DATE}.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
