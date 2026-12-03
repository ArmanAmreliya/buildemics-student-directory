# Buildemics Student Public Directory — Project Plan & Architecture

> **Assignment**: Buildemics Tech Intern Assignment  
> **Deadline**: Thursday, 3 December 2026, 11:59 PM IST  
> **Stack**: Next.js 15 (App Router, TypeScript), Tailwind CSS, Prisma + SQLite (Postgres-ready), Server-Side AI Extraction (OpenAI / Gemini + Smart Fallback)

---

## 1. Core Objectives & Requirements Checklist

### Must-Have Features
- [x] **Authentication & Session Management**: Email/password signup & login + 1-click Demo Student & Demo Admin login for instant evaluation.
- [x] **Explicit Consent Gate**: Clear opt-in toggle — *"Show my profile in the Buildemics public directory."* Nothing is public (directory, `/students/[slug]`, `sitemap.xml`, `llms.txt`) without consent; can be toggled off anytime.
- [x] **Resume (PDF) & Project Upload**: Drag-and-drop PDF resume upload (server-side text extraction) + multi-project builder (title, links, descriptions, tags).
- [x] **AI Profile Builder**: LLM reads uploaded resume & projects and generates a structured, editable profile (`name`, `school`, `grade`, `headline`, `bio`, `skills`, `subjects`, `projects`, `links`). Includes an intelligent deterministic fallback parser if no LLM API key is configured.
- [x] **Interactive Public Directory (`/`)**: Clean, searchable, filterable (by skill, subject, grade, researcher status) directory inspired by `zynd.ai`, featuring interactive cards that open full profile pages.
- [x] **Featured Students ("Buildemics Researcher")**: Alumni badge shown first in directory results, with an Admin Panel (`/admin`) to toggle the badge.
- [x] **LLM-Indexable Architecture**:
  - Server-rendered profile pages (`/students/[slug]`) with clean URLs
  - `schema.org/Person` JSON-LD on every profile page + `CollectionPage` JSON-LD on `/`
  - Dynamic `/sitemap.xml`
  - Dynamic `/llms.txt` and `/llms-full.txt`
  - AI-crawler-friendly `/robots.txt` (`GPTBot`, `PerplexityBot`, `Google-Extended`, `ClaudeBot`, `OAI-SearchBot`)
- [x] **Buildemics Brand System**:
  - `Spark` `#5C1FD0` (Primary buttons, links, accents)
  - `Deep` `#2F1AA3` (Dark sections, gradient end)
  - `Lilac` `#BA8CEE` (Highlights, gradient start)
  - `Ink` `#252829` (Text)
  - `Chalk` `#F1F5F6` (Page background)
  - `Lavender` `#F4F2FF` (Tinted cards & surfaces)
  - Typeface: `Inter`

### Nice-to-Have Features (All Included)
- [x] **Semantic Search**: Natural-language query matching (e.g., *"students who did climate research"*) using concept expansion + weighted relevance scoring.
- [x] **Per-Field Privacy Controls**: Individual toggles to hide `school`, `grade`, or `email` on public profiles.
- [x] **Share Button & Dynamic OG Image**: One-click share/copy link + dynamically generated Open Graph preview image (`/students/[slug]/opengraph-image`) per student.
- [x] **Rich Seed Data**: 10 realistic student profiles (4 featured Buildemics Researchers + 6 student builders).

---

## 2. Architecture & File Structure

```text
buildemics-directory/
├── prisma/
│   ├── schema.prisma          # User, Profile, Project models
│   └── seed.ts                # 10 sample student profiles + demo accounts
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Inter font, Chalk background, Header/Footer
│   │   ├── page.tsx           # Public Directory (SSR + interactive search/filters)
│   │   ├── login/page.tsx     # Sign in / Sign up + 1-click demo accounts
│   │   ├── dashboard/page.tsx # Student workspace: Consent, Upload, AI Generate, Edit, Privacy
│   │   ├── admin/page.tsx     # Admin panel to toggle "Buildemics Researcher" badge
│   │   ├── students/[slug]/
│   │   │   ├── page.tsx       # SSR Public Profile + JSON-LD schema.org/Person
│   │   │   └── opengraph-image.tsx # Dynamic OG preview card
│   │   ├── llms.txt/route.ts  # Concise LLM directory index
│   │   ├── llms-full.txt/route.ts # Full markdown profiles for AI crawlers
│   │   ├── sitemap.ts         # Dynamic XML sitemap of consented profiles
│   │   ├── robots.ts          # Explicit AI bot permissions
│   │   └── api/
│   │       ├── auth/          # login, signup, logout, me
│   │       ├── profile/       # GET/PUT profile, consent & privacy toggles
│   │       ├── ai/generate/   # PDF parse + LLM structured profile extraction
│   │       ├── directory/     # Search (keyword + semantic) & filter endpoint
│   │       └── admin/feature/ # Toggle Buildemics Researcher flag
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── DirectoryClient.tsx
│   │   ├── ProfileCard.tsx
│   │   ├── ResearcherBadge.tsx
│   │   ├── ShareButton.tsx
│   │   └── DashboardClient.tsx
│   └── lib/
│       ├── prisma.ts          # Singleton Prisma client + auto-seed helper
│       ├── auth.ts            # HMAC-signed session cookies + password hashing
│       ├── ai-extractor.ts    # OpenAI / Gemini / Smart Fallback resume & project parser
│       ├── semantic-search.ts # Concept-aware semantic & keyword ranking
│       └── pdf-parser.ts      # Server-side PDF text extraction
└── PROJECT_PLAN.md
```

---

## 3. Execution Order
1. Scaffold Next.js 15 + Tailwind CSS + Prisma project in `C:\Users\275760\Downloads\buildemics-directory`.
2. Configure Prisma schema (`User`, `Profile`, `Project`) and seed 10 rich student profiles.
3. Implement core libraries (`auth.ts`, `pdf-parser.ts`, `ai-extractor.ts`, `semantic-search.ts`).
4. Build API routes (auth, profile CRUD, AI generation, directory search, admin).
5. Build Brand-aligned UI: Navbar, Public Directory (`/`), Interactive Profile Cards, SSR Profile Page (`/students/[slug]`), Dynamic OG Image, Student Dashboard (`/dashboard`), Login (`/login`), Admin (`/admin`).
6. Implement LLM-indexing endpoints (`/llms.txt`, `/llms-full.txt`, `/sitemap.xml`, `/robots.txt`, JSON-LD).
7. Verify build (`npm run build`), run dev server, and test all end-to-end flows.
