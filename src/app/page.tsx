import Link from "next/link";
import { ArrowUpRight, Bot, FileText, Lock, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { toPublicProfile } from "@/lib/profile-mapper";
import { ensureSeeded } from "@/lib/seed-helper";
import { DirectoryClient } from "@/components/DirectoryClient";
import { FlowingThreads } from "@/components/FlowingThreads";
import { HeroArchSpotlight } from "@/components/HeroArchSpotlight";
import { HeroGradeButtons } from "@/components/HeroGradeButtons";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureSeeded();

  const rows = await prisma.profile.findMany({
    where: { consentPublic: true },
    include: {
      projects: true,
      user: { select: { email: true } },
    },
    orderBy: [{ isBuildemicsResearcher: "desc" }, { updatedAt: "desc" }],
  });

  const profiles = rows.map(toPublicProfile);
  const researchers = profiles.filter((p) => p.isBuildemicsResearcher);
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://buildemics-student-directory-rho.vercel.app";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Buildemics Student Public Directory",
    description:
      "Public directory of school students mentored by PhDs at Buildemics, showcasing their research, projects, and skills.",
    url: siteUrl,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: profiles.length,
      itemListElement: profiles.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${siteUrl}/students/${p.slug}`,
        name: p.name,
      })),
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. HERO SECTION (bg-dawn + flowing threads + arch spotlight) */}
      <section
        id="top"
        className="relative flex flex-col justify-end overflow-hidden bg-dawn"
        style={{
          minHeight: "calc(100svh - 160px)",
          ["--h1" as string]: "clamp(40px, min(5.2vw, 9svh), 78px)",
        }}
      >
        <FlowingThreads variant="hero" />

        <div className="relative mx-auto grid w-full max-w-shell flex-1 gap-x-6 gap-y-6 px-[clamp(20px,3.5vw,56px)] pt-[clamp(24px,3vw,48px)] lg:grid-cols-[1.12fr_minmax(340px,0.78fr)] lg:grid-rows-[1fr_auto_auto_1fr] lg:pt-6">
          <span className="inline-flex w-fit items-center gap-2 self-end rounded-full bg-white px-4 py-1.5 text-[13.5px] font-semibold text-spark shadow-raised lg:col-start-1 lg:row-start-2">
            <Sparkles className="w-3.5 h-3.5" />
            {profiles.length} Public Profiles · {researchers.length} Buildemics Researchers
          </span>

          <div className="pb-[clamp(32px,5vw,72px)] lg:col-start-1 lg:row-start-3">
            <h1 className="text-balance text-[length:var(--h1)] font-semibold leading-[1] tracking-[-0.045em] text-brand-ink">
              Where student curiosity becomes{" "}
              <em className="font-accent not-italic text-spark">real research.</em>
            </h1>

            <p className="mb-8 mt-6 max-w-[560px] text-pretty text-[clamp(17px,1.25vw,20px)] leading-[1.5] text-ink-body">
              Buildemics pairs school students with working PhD mentors for real
              research. Browse student projects, or upload your resume and let AI
              turn it into an LLM-indexable profile card.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/dashboard"
                className="inline-block rounded-[28px_28px_14px_14px] bg-dusk px-9 py-[18px] text-[16.5px] font-semibold text-white no-underline shadow-[0_16px_36px_-14px_rgba(47,26,163,.6)] transition-transform hover:-translate-y-0.5"
              >
                Build your profile
              </Link>
              <a
                href="#directory"
                className="inline-block rounded-full bg-white px-7 py-3.5 text-[16.5px] font-semibold text-spark no-underline shadow-[inset_0_0_0_1.5px_#5C1FD0] transition-colors hover:bg-off-white"
              >
                Browse directory
              </a>
            </div>

            <HeroGradeButtons />
          </div>

          <HeroArchSpotlight researchers={researchers} />
        </div>
      </section>

      {/* 2. FEATURED COHORT DARK SECTION (bg-night + lilac threads) */}
      <section
        id="featured"
        className="relative overflow-hidden bg-night py-[clamp(64px,8vw,104px)] text-white scroll-mt-24"
      >
        <FlowingThreads variant="night" />

        <div className="relative mx-auto flex max-w-shell flex-wrap items-end justify-between gap-6 px-[clamp(20px,3.5vw,56px)]">
          <div className="max-w-[820px]">
            <p className="mb-3.5 text-[16px] font-semibold text-lilac">
              Featured Buildemics Researchers
            </p>
            <h2 className="text-balance text-[clamp(32px,4.4vw,56px)] font-semibold leading-[1.05] tracking-[-0.035em]">
              They came in curious. They left with{" "}
              <em className="font-accent not-italic text-lilac">
                a project worth citing.
              </em>
            </h2>
          </div>

          <a
            href="#directory"
            className="whitespace-nowrap rounded-full bg-white px-6 py-3 text-[15px] font-semibold text-brand-ink no-underline transition-colors hover:bg-haze"
          >
            Explore all profiles
          </a>
        </div>

        <div className="rail relative mt-12 flex items-stretch overflow-x-auto gap-6 px-[clamp(20px,3.5vw,56px)] pb-4">
          {researchers.map((r) => {
            const initials = r.name
              .trim()
              .split(/\s+/)
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();
            return (
              <Link
                key={r.id}
                href={`/students/${r.slug}`}
                className="group flex w-[min(86vw,380px)] flex-none flex-col rounded-card bg-night-surface p-8 shadow-hairline-dark transition-transform hover:-translate-y-1"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-off-white text-[18px] font-semibold text-spark">
                      {initials}
                    </div>
                    <div>
                      <p className="text-[17px] font-semibold text-white group-hover:text-lilac transition-colors">
                        {r.name}
                      </p>
                      <p className="mt-0.5 text-[13.5px] text-night-muted">
                        {[r.grade, r.subjects[0]].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-lilac shrink-0" />
                </div>

                <p className="mt-7 text-[20px] font-semibold leading-[1.3] tracking-[-0.02em] text-white line-clamp-2">
                  {r.headline}
                </p>
                <p className="mb-7 mt-3 text-[15.5px] leading-[25px] text-night-text line-clamp-3">
                  {r.bio}
                </p>

                {r.projects[0] && (
                  <div className="mt-auto rounded-card-sm bg-night-raised px-5 py-4">
                    <p className="text-[12.5px] font-medium text-lilac">
                      Featured {r.projects[0].category}
                    </p>
                    <p className="mt-1 text-[16px] font-semibold leading-6 text-white line-clamp-2">
                      {r.projects[0].title}
                    </p>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. HOW IT WORKS (Why Buildemics Card Grid Style) */}
      <section
        id="how-it-works"
        className="mx-auto max-w-shell scroll-mt-24 px-[clamp(20px,3.5vw,56px)] pt-[clamp(64px,8vw,104px)]"
      >
        <div>
          <p className="mb-3.5 text-[16px] font-semibold text-spark">
            How the directory works
          </p>
          <h2 className="max-w-[860px] text-balance text-[clamp(32px,4.2vw,52px)] font-semibold leading-[1.07] tracking-[-0.03em] text-brand-ink">
            From messy resume to{" "}
            <em className="font-accent not-italic text-spark">
              structured, citable profile.
            </em>
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(min(100%,250px),1fr))] gap-6">
          <div className="flex flex-col rounded-card bg-white p-8 shadow-hairline">
            <span className="flex h-14 w-14 items-center justify-center rounded-card-sm bg-off-white text-spark">
              <Lock className="w-6 h-6" />
            </span>
            <h3 className="mt-6 text-[21px] font-semibold leading-7 tracking-[-0.01em]">
              Explicit consent first
            </h3>
            <p className="mt-2.5 text-[15.5px] leading-[25px] text-ink-muted">
              Nothing appears publicly until you opt in. Hide your school, grade, or email anytime with per-field privacy controls.
            </p>
          </div>

          <div className="flex flex-col rounded-card bg-white p-8 shadow-hairline">
            <span className="flex h-14 w-14 items-center justify-center rounded-card-sm bg-off-white text-spark">
              <FileText className="w-6 h-6" />
            </span>
            <h3 className="mt-6 text-[21px] font-semibold leading-7 tracking-[-0.01em]">
              Upload PDF or projects
            </h3>
            <p className="mt-2.5 text-[15.5px] leading-[25px] text-ink-muted">
              Drop a resume PDF or paste project links and notes. Messy formatting is parsed cleanly on the server.
            </p>
          </div>

          <div className="flex flex-col rounded-card bg-white p-8 shadow-hairline">
            <span className="flex h-14 w-14 items-center justify-center rounded-card-sm bg-off-white text-spark">
              <Sparkles className="w-6 h-6" />
            </span>
            <h3 className="mt-6 text-[21px] font-semibold leading-7 tracking-[-0.01em]">
              AI structures &amp; you edit
            </h3>
            <p className="mt-2.5 text-[15.5px] leading-[25px] text-ink-muted">
              AI extracts headline, skills, subjects, and project cards—then you review and refine every detail before publishing.
            </p>
          </div>

          <div className="flex flex-col rounded-card bg-white p-8 shadow-hairline">
            <span className="flex h-14 w-14 items-center justify-center rounded-card-sm bg-off-white text-spark">
              <Bot className="w-6 h-6" />
            </span>
            <h3 className="mt-6 text-[21px] font-semibold leading-7 tracking-[-0.01em]">
              LLM-indexable by default
            </h3>
            <p className="mt-2.5 text-[15.5px] leading-[25px] text-ink-muted">
              Every profile is server-rendered with schema.org Person JSON-LD, dynamic OG images, sitemap.xml, and llms.txt.
            </p>
          </div>
        </div>
      </section>

      {/* 4. SEARCHABLE PUBLIC DIRECTORY */}
      <section
        id="directory"
        className="mx-auto max-w-shell scroll-mt-24 px-[clamp(20px,3.5vw,56px)] pt-[clamp(64px,8vw,104px)]"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2.5 text-[16px] font-semibold text-spark">
              Public Directory
            </p>
            <h2 className="text-balance text-[clamp(30px,3.8vw,48px)] font-semibold leading-[1.08] tracking-[-0.03em] text-brand-ink">
              Browse students by{" "}
              <em className="font-accent not-italic text-spark">
                research, skills &amp; projects.
              </em>
            </h2>
          </div>
        </div>

        <DirectoryClient initialProfiles={profiles} />
      </section>

      {/* 5. BOTTOM DUSK CTA BANNER */}
      <section className="mx-auto max-w-shell px-[clamp(20px,3.5vw,56px)] py-[clamp(64px,8vw,104px)]">
        <div className="relative overflow-hidden rounded-card bg-dusk px-[clamp(24px,4vw,64px)] py-[clamp(40px,6vw,84px)]">
          <FlowingThreads variant="dusk" />
          <div className="relative max-w-[720px]">
            <h2 className="text-balance text-[clamp(32px,4.8vw,64px)] font-semibold leading-[1.03] tracking-[-0.04em] text-white">
              Show the world{" "}
              <em className="font-accent not-italic text-brand-deep">
                what you have built.
              </em>
            </h2>
            <p className="mb-8 mt-5 max-w-[540px] text-[19px] leading-[1.55] text-white">
              Log in, toggle consent, upload your resume or projects, and publish
              your interactive profile card in under two minutes.
            </p>
            <div className="flex flex-wrap gap-3.5">
              <Link
                href="/dashboard"
                className="rounded-full bg-white px-7 py-3.5 text-[16px] font-semibold text-spark no-underline transition-colors hover:bg-off-white"
              >
                Create your profile
              </Link>
              <Link
                href="/login"
                className="rounded-full px-7 py-3.5 text-[16px] font-semibold text-white no-underline shadow-[inset_0_0_0_1.5px_rgba(255,255,255,.7)] transition-colors hover:bg-white/10"
              >
                Demo login
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
