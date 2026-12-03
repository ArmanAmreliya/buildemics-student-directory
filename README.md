# Buildemics Student Public Directory

A searchable, LLM-indexable public directory of Buildemics students built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, and **Prisma**.

## Key Features
1. **Authentication & Instant Demo Access (`/login`)**: Email/password signup & login with HMAC-signed HTTP-only session cookies, plus 1-click Demo Student and Demo Admin buttons.
2. **Explicit Consent Gate (`/dashboard`)**: *"Show my profile in the Buildemics public directory."* Nothing is public (directory, `/students/[slug]`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`) without opt-in; can be toggled off anytime.
3. **PDF Resume & Project Upload + AI Card Builder (`/api/ai/generate`)**: Extracts text from uploaded PDFs/text and structures it into an editable profile (`name`, `school`, `grade`, `headline`, `bio`, `skills`, `subjects`, `projects`, `links`). Supports **OpenAI (`OPENAI_API_KEY`)**, **Google Gemini (`GEMINI_API_KEY`)**, and includes a zero-config **smart deterministic fallback parser**.
4. **Searchable Public Directory (`/`)**: Inspired by `zynd.ai` — interactive cards with **Semantic Search** (e.g., *"students who did climate research"*), multi-facet filters (Subject, Skill, Grade, Buildemics Researcher), and featured researchers ranked first.
5. **Featured Buildemics Researchers (`/admin`)**: Admin panel to grant/revoke the `"Buildemics Researcher"` badge and mentor cohort notes.
6. **Per-Field Privacy Controls**: Independently hide School Name, Grade, or Email Address even when the profile is public.
7. **LLM-Indexable Architecture**:
   - Server-rendered profile pages (`/students/[slug]`) with clean canonical URLs
   - `schema.org/Person` JSON-LD on every profile page + `CollectionPage` JSON-LD on `/`
   - Dynamic `/sitemap.xml`
   - Dynamic `/llms.txt` and `/llms-full.txt` (full Markdown dossiers)
   - AI-crawler-friendly `/robots.txt` (`GPTBot`, `OAI-SearchBot`, `PerplexityBot`, `Google-Extended`, `ClaudeBot`)
   - Dynamic Open Graph preview images (`/students/[slug]/opengraph-image`) + Share button

## Local Development

```bash
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo Credentials
- **Demo Student**: `demo@buildemics.com` / `student2026`
- **Demo Admin**: `admin@buildemics.com` / `buildemics2026`

## Deployment (Vercel / Render / Netlify)
For serverless deployments (e.g. Vercel), switch `provider = "sqlite"` in `prisma/schema.prisma` to `provider = "postgresql"` and set `DATABASE_URL` to a managed Postgres database (Neon, Supabase, or Vercel Postgres), then set `AUTH_SECRET` and `NEXT_PUBLIC_SITE_URL`.
