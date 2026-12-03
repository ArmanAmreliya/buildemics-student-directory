# Buildemics Student Public Directory

A searchable, LLM-indexable public directory where Buildemics students log in, opt in via explicit consent, upload a resume (PDF) or projects, and let AI generate an interactive profile card.

- **Live Demo**: [https://buildemics-student-directory-rho.vercel.app](https://buildemics-student-directory-rho.vercel.app)
- **Demo Student**: `demo@buildemics.com` / `student2026`
- **Demo Admin**: `admin@buildemics.com` / `buildemics2026`

## Key Features
- **Consent-First Privacy**: Profiles stay private until *"Show my profile in the Buildemics public directory"* is enabled, with per-field toggles for School, Grade, and Email.
- **AI Card Builder**: Extracts structured profiles (`name`, `school`, `grade`, `headline`, `bio`, `skills`, `subjects`, `projects`, `links`) from PDF resumes and project notes using Gemini (`gemini-2.0-flash`) with a deterministic fallback.
- **Featured Researchers**: `"Buildemics Researcher"` badge shown first in the directory, managed via `/admin`.
- **Semantic Search & Filters**: Natural-language search (e.g., *"students who did climate research"*) plus Subject, Skill, and Grade filters.
- **LLM-Indexable**: Server-rendered `/students/[slug]` pages, `schema.org/Person` JSON-LD, dynamic OG images, `/sitemap.xml`, `/robots.txt`, `/llms.txt`, and `/llms-full.txt`.

## Quick Start

```bash
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```
