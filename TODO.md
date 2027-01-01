# ⚡ NaazTech Solutions — Central Roadmap & TODO List

Central tracking document for NaazTech Solutions development phases, completed milestones, and upcoming feature implementations.

---

## 🎯 Current Status Summary
- **Current Architecture**: Next.js 15 (App Router) + React 19 + TypeScript + Prisma + PostgreSQL (Supabase/external `DATABASE_URL`) + NextAuth v4
- **Business Model**: Service-Based Agency (AI & RAG, Web & Mobile, LMS, Enterprise SaaS, Cloud & DevOps, E-Commerce) + planned **Digital Products Store**
- **Pricing Model**: Requirement-Based Custom Quotes for Services; fixed INR (₹) / USD pricing for Digital Products
- **Git Branch**: `main` (`q201/naaztech-solutions`)
- **Deployment Status**: Configured for Render (`render.yaml` + GitHub Actions CI/CD)

### 💳 Payment Options Status (Recorded for Reference)
- **Payoneer** — Approved / Active (International buyers: bank transfer, invoice, no Stripe dependency)
- **Wise** — Active subscription (available for international transfers/invoices)
- **Skydo** — Active subscription (available for international transfers/invoices)
- **Razorpay** — Wired in code (UPI, Indian Cards, NetBanking); awaiting live/test API keys in Render
- **Stripe** — Wired in code (International Cards); **pending account verification**

---

## ✅ Completed Milestones

### Phase 1 — Core Foundation & Rebrand
- [x] **Service-Based Architecture Pivot**: Converted catalog to 6 core IT & AI Software Engineering Services.
- [x] **Requirement-Based Pricing & INR Localization**: Custom quote estimates with ₹ / INR localization.
- [x] **Contact, Brand & SEO**: Rebranded to NaazTech Solutions (`naaztechsolutions.in`), logo kit assets, Google Search Console verification, dynamic `robots.ts` and `sitemap.ts`.
- [x] **GitHub & CI/CD**: Renamed repo to `q201/naaztech-solutions`, configured `.github/workflows/ci-cd.yml` and `render.yaml`.
- [x] **Timezone & Inquiries**: IST (`Asia/Kolkata`) timestamps and preserved customer inquiry dataset.

### Phase 2 — Next.js 15 Migration, Auth, Blogs & Standalone Admin Console
- [x] **Full Next.js 15 + PostgreSQL (Prisma) Migration**: Replaced legacy Express + JSON storage with Prisma schema (`User`, `Account`, `Session`, `Service`, `Order`, `Message`, `BlogCategory`, `BlogPost`).
- [x] **Customer Authentication & Profile (`/login`, `/register`, `/profile`)**: NextAuth v4 credentials + optional Google OAuth, role-based sessions (`CUSTOMER` / `ADMIN`).
- [x] **Blogs Module (`/blogs`, `/blogs/[slug]`, `/blogs/category/[slug]`)**: Category filtering, dynamic metadata, sidebar recents.
- [x] **Standalone Admin Console (`/admin`)**:
  - [x] Hidden public `Navbar` & `Footer` on `/admin`.
  - [x] Dedicated dark-themed **Admin Sign In** screen at `/admin` (no redirect to public `/login`).
  - [x] Left-hand vertical sidebar navigation with mobile drawer and live count badges.
  - [x] Complete CRUD operations & APIs for Blog Posts, Categories, Services, Messages, Orders, and Users (with search/filter and self-delete guard).

---

## 🚀 Phase 3 — Big Additions (Planned)

### 1. 🛍️ Digital Products Store (`/digital-products` + Header Nav Button)
Add a dedicated **Digital Products** link in the main header (`Navbar` & mobile menu + `Footer`) leading to a full storefront for downloadable digital assets.

#### Recommended Product Categories
1. **eBooks & Guides** (`ebooks-guides`) — PDF/EPUB technical handbooks, AI playbooks, career & business guides.
2. **PPT & Pitch Decks** (`ppt-pitch-decks`) — Editable PowerPoint, Keynote, and Google Slides templates (startup pitch decks, agency proposals, business reports).
3. **Instagram Reels & Shorts Bundles** (`reels-shorts-bundles`) — Ready-to-post vertical video packs, hooks, captions, and editable templates (Canva/CapCut/Premiere).
4. **AI Prompt Packs & Automations** (`ai-prompt-packs`) — Curated ChatGPT/Claude prompt libraries, RAG workflow blueprints, n8n/Make automation JSONs.
5. **Code Boilerplates & Starter Kits** (`code-boilerplates`) — Production-ready Next.js SaaS starters, REST/Prisma API kits, admin dashboard templates.
6. **Notion & Productivity Templates** (`notion-templates`) — Agency OS, client CRM, content calendars, habit/finance trackers.
7. **Social Media & Canva Kits** (`social-media-kits`) — Carousel templates, thumbnails, brand identity kits, story packs.
8. **Spreadsheets & Business Toolkits** (`business-toolkits`) — Excel/Google Sheets calculators, invoice templates, SOPs, project estimation sheets.

#### Technical Implementation Checklist
- [x] **Database Schema (`prisma/schema.prisma`)**:
  - [x] `DigitalProductCategory` (`id`, `slug`, `name`, `icon`, `description`, `sortOrder`)
  - [x] `DigitalProduct` (`id`, `slug`, `title`, `tagline`, `description`, `categoryId`, `priceInr`, `compareAtPriceInr`, `format` e.g. PDF/PPTX/ZIP/MP4, `fileSize`, `previewImages[]`, `highlights[]`, `downloadUrl`, `licenseType`, `downloadsCount`, `featured`, `published`)
  - [x] `DigitalOrder` (`id`, `userId?`, `buyerName`, `buyerEmail`, `productId`, `amountInr`, `paymentProvider`, `paymentId`, `status`, `downloadToken`, `downloadLimit`, `downloadsUsed`, `expiresAt`)
- [x] **Header & Navigation**:
  - [x] Add **Digital Products** link (`/digital-products`) to `src/components/Navbar.tsx` (desktop + mobile) and `src/components/Footer.tsx`.
  - [x] Add dynamic routes to `src/app/sitemap.ts`.
- [x] **Storefront Pages**:
  - [x] `/digital-products` — Hero banner, category filter pills, search/sort bar, product cards with price (₹), format badge, and quick preview.
  - [x] `/digital-products/category/[slug]` — Category landing page with SEO metadata.
  - [x] `/digital-products/[slug]` — Product detail page with preview gallery, "What's Included" list, license info, FAQ, and Buy / Instant Download CTA.
  - [ ] `/digital-products/thank-you` — Post-purchase confirmation & download page (optional once live Razorpay checkout is enabled).
- [x] **Admin Console Integration (`/admin`)**:
  - [x] Add **Digital Products**, **Product Categories**, and **Digital Orders** tabs in the left vertical sidebar.
  - [x] Full CRUD forms + image/file URL management + **Digital Orders** tracking table.
- [ ] **Payments & Secure Delivery**:
  - [ ] Integrate **Razorpay** (INR/UPI/cards) with webhook verification + optional Stripe for international buyers.
  - [ ] Signed/time-limited download API (`GET /api/digital-products/download/[token]`) with download count tracking.
  - [x] Add **My Downloads** section inside `/profile` for logged-in buyers.
- [x] **Seed Data**:
  - [x] Seed all 8 product categories and sample products across eBooks, PPT decks, Insta Shorts bundles, Prompt Packs, and Boilerplates.

---

### 2. 📚 Long-Form Blog Expansion (5 In-Depth Blogs Per Category = 25 Total)

**Status**: ✅ **25/25 published long-form posts seeded** (`prisma/seed-blogs-25.ts`) across all 5 categories (5 posts each, expanded the 3 original short posts + added 22 new in-depth articles).

**Quality Standard for Every Post**:
- Target length: **1,200–1,800 words** (6–10 min read) — not short summaries.
- Structure: Hook intro → Table of Contents / key points → 4–6 detailed `##` sections with real examples, checklists, or code snippets → Common pitfalls → Actionable conclusion + CTA.
- Proper SEO excerpt, tags, accurate `readTime`, and category-matched cover SVG/image.

#### Planned Topics by Category

**AI & RAG (`ai-rag`) — 0/5 long-form complete**
- [ ] *Expand*: `building-production-rag-pipelines` — Production RAG Pipeline Architecture (chunking, embeddings, hybrid search, reranking, evaluation).
- [ ] Hybrid Search vs. Vector-Only Search: Choosing the Right Retrieval Strategy for Enterprise AI.
- [ ] Evaluating LLM & RAG Quality: Practical Metrics, Test Datasets, and Regression Checks.
- [ ] Building Multi-Agent AI Workflows for Business Operations (with Real Use Cases).
- [ ] Controlling AI API Costs: Caching, Prompt Optimization, Model Routing & Token Budgets.

**Cloud & DevOps (`cloud-devops`) — 0/5 long-form complete**
- [ ] Zero-Downtime CI/CD Pipelines with GitHub Actions and Render for Next.js Apps.
- [ ] Dockerizing Full-Stack Node.js & Next.js Applications for Production Stability.
- [ ] PostgreSQL Performance Tuning, Indexing & Backup Strategies on Supabase/Cloud DBs.
- [ ] Application Monitoring, Structured Logging & Alerting on a Startup Budget.
- [ ] Cloud Security Essentials: Secrets Management, Rate Limiting, HTTPS & Least-Privilege Access.

**Engineering (`engineering`) — 0/5 long-form complete**
- [ ] *Expand*: `migrating-express-to-nextjs-postgres` — Complete Guide to Migrating Legacy Express/JSON Apps to Next.js 15 & PostgreSQL.
- [ ] Designing Clean REST & App Router APIs with Zod Validation and Proper Error Handling.
- [ ] TypeScript Patterns That Prevent Production Bugs in Full-Stack Teams.
- [ ] Building Role-Based Access Control (RBAC) Safely with NextAuth & Server Components.
- [ ] Technical Debt & Refactoring Playbook: When to Rewrite vs. Incrementally Improve.

**SaaS & Platforms (`saas-platforms`) — 0/5 long-form complete**
- [ ] *Expand*: `scaling-edtech-lms-platforms` — Designing & Scaling Modern EdTech LMS Platforms for Thousands of Learners.
- [ ] Multi-Tenant SaaS Architecture in PostgreSQL: Row-Level Security vs. Schema Isolation.
- [ ] Designing High-Converting Admin Dashboards & Internal Operations Portals.
- [ ] Subscription Billing, Usage Limits & Razorpay/Stripe Integration Architecture for SaaS.
- [ ] From MVP to First 100 Paying Customers: Technical & Product Decisions That Matter.

**Web & Mobile (`web-mobile`) — 0/5 long-form complete**
- [ ] Next.js 15 App Router Performance Guide: Server Components, Caching & Core Web Vitals.
- [ ] Technical SEO Checklist for Modern Web Apps (Metadata, Sitemaps, JSON-LD & Speed).
- [ ] Responsive UI/UX Engineering: Designing Fast Interfaces for Mobile-First Users in India.
- [ ] Building Progressive Web Apps (PWAs) vs. Native Mobile Apps: Cost & ROI Comparison.
- [ ] Authentication, Forms & Accessibility Best Practices for Conversion-Focused Websites.

---

## 🔧 Ongoing / Backlog (From Earlier Roadmap)
- [x] **Interactive Quote Calculator**: Select service packages, scope & add-ons on `/services#quote-calculator` (`POST /api/quote`).
- [x] **Automated Email Notifications (Resend REST helper)**:
  - [x] Instant confirmation email & admin alert on contact/quote form submission and digital product orders (`src/lib/email.ts`, activates automatically when `RESEND_API_KEY` is set).
- [x] **Repo Hygiene**: Untracked `tsconfig.tsbuildinfo` and added it to `.gitignore`.
- [ ] **Admin Password Hardening**: Replace `change-me-in-production` in `.env` and production environment variables.
- [ ] **Live Razorpay / Stripe Keys**: Connect live payment gateway webhooks for automated digital product checkout.

---

*Last Updated: 2026-12-31 | Maintained by q201*
