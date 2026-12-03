import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  BookOpen,
  ExternalLink,
  FolderGit2,
  Github,
  Globe,
  Linkedin,
  Mail,
  MapPin,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { toPublicProfile } from "@/lib/profile-mapper";
import { ensureSeeded } from "@/lib/seed-helper";
import { ShareButton } from "@/components/ShareButton";
import { FlowingThreads } from "@/components/FlowingThreads";

export const dynamic = "force-dynamic";

async function getPublicProfileBySlug(slug: string) {
  await ensureSeeded();
  const row = await prisma.profile.findFirst({
    where: { slug },
    include: { projects: true, user: { select: { email: true } } },
  });
  if (!row) return null;
  if (!row.consentPublic) {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.id !== row.userId) {
      return null;
    }
  }
  return toPublicProfile(row);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getPublicProfileBySlug(slug);
  if (!profile) {
    return { title: "Profile Not Found" };
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://buildemics-student-directory-rho.vercel.app";
  const canonical = `${siteUrl}/students/${profile.slug}`;
  const description = `${profile.headline}${profile.skills.length ? ` · Skills: ${profile.skills.slice(0, 5).join(", ")}` : ""}`;

  return {
    title: profile.name,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${profile.name} — Buildemics Student Directory`,
      description,
      url: canonical,
      type: "profile",
    },
    twitter: {
      card: "summary_large_image",
      title: `${profile.name} — Buildemics Student Directory`,
      description,
    },
  };
}

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = await getPublicProfileBySlug(slug);

  if (!profile) {
    notFound();
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://buildemics-student-directory-rho.vercel.app";
  const profileUrl = `${siteUrl}/students/${profile.slug}`;

  const sameAs = [
    profile.links.github,
    profile.links.linkedin,
    profile.links.website,
    profile.links.scholar,
  ].filter(Boolean);

  // schema.org/Person JSON-LD for AI Search Engines & Crawlers
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: profileUrl,
    description: profile.bio || profile.headline,
    jobTitle: profile.isBuildemicsResearcher
      ? "Buildemics Student Researcher"
      : "Student Researcher & Builder",
    ...(profile.school
      ? {
          affiliation: {
            "@type": "EducationalOrganization",
            name: profile.school,
          },
        }
      : {}),
    ...(profile.location
      ? {
          homeLocation: {
            "@type": "Place",
            name: profile.location,
          },
        }
      : {}),
    ...(profile.email ? { email: profile.email } : {}),
    knowsAbout: [...profile.subjects, ...profile.skills],
    ...(sameAs.length > 0 ? { sameAs } : {}),
    ...(profile.isBuildemicsResearcher
      ? { award: "Buildemics Researcher" }
      : {}),
    ...(profile.projects.length > 0
      ? {
          mainEntityOfPage: profile.projects.map((p) => ({
            "@type": "CreativeWork",
            name: p.title,
            description: p.description,
            ...(p.url ? { url: p.url } : {}),
          })),
        }
      : {}),
  };

  const initials = profile.name
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto w-full max-w-[1160px] px-4 py-7 sm:px-6 lg:px-10 lg:py-10 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />

      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/#directory"
          className="inline-flex min-h-10 items-center gap-1.5 text-[15px] font-semibold text-[#5C1FD0] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to directory
        </Link>
      </div>

      {/* Hero Profile Card matching student_profile_ui.html */}
      <section
        className="relative overflow-hidden rounded-[22px] bg-white shadow-[0_0_0_1px_#e4e4ea]"
        aria-label="Profile header"
      >
        {/* 150px Lavender Header with Flowing Threads & Status Pill */}
        <div className="relative h-[150px] overflow-hidden bg-[#F4F2FF]">
          <FlowingThreads variant="hero" />
          <span className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[13px] font-semibold shadow-[0_8px_24px_-8px_rgba(47,26,163,.25)] sm:right-6 sm:top-[22px] sm:text-[14px]">
            <span
              className={`size-2 rounded-full ${
                profile.isBuildemicsResearcher ? "bg-[#5C1FD0]" : "bg-[#BA8CEE]"
              }`}
            />
            {profile.isBuildemicsResearcher
              ? "Buildemics Researcher"
              : "Student Researcher"}
          </span>
        </div>

        {/* Overlapping Arch Avatar + Profile Header Info */}
        <div className="relative -mt-[118px] flex flex-wrap items-end gap-5 px-5 pb-7 sm:gap-9 sm:px-10">
          {/* Arch Avatar */}
          <div className="relative h-[240px] w-[200px] sm:h-[268px] sm:w-[224px] flex-none">
            <div
              className={`absolute inset-x-6 bottom-0 top-6 overflow-hidden rounded-t-[84px] flex items-center justify-center text-[52px] font-semibold tracking-[-0.03em] text-white ${
                profile.isBuildemicsResearcher ? "bg-[#2F1AA3]" : "bg-[#5C1FD0]"
              }`}
            >
              {initials}
            </div>
          </div>

          {/* Info & Action Pills */}
          <div className="flex min-w-[min(100%,300px)] flex-1 flex-col gap-3.5 pb-1.5">
            <div>
              <h1 className="m-0 text-[clamp(30px,3.4vw,44px)] font-semibold leading-[1.05] tracking-[-0.035em] text-[#252829]">
                {profile.name}
              </h1>
              <p className="mt-2 text-[17px] font-medium text-[#5C1FD0]">
                {profile.headline}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {(profile.grade || profile.school) && (
                <span className="flex items-center gap-2 rounded-full bg-[#F4F2FF] py-2 pl-2.5 pr-4 text-[15px]">
                  {profile.grade && (
                    <span className="rounded-full bg-[#5C1FD0] px-2.5 py-0.5 text-[13px] font-semibold tabular-nums text-white">
                      {profile.grade}
                    </span>
                  )}
                  {profile.school && (
                    <span className="font-semibold text-[#252829]">
                      {profile.school}
                    </span>
                  )}
                </span>
              )}
              {profile.location && (
                <span className="flex items-center gap-1.5 text-[15px] text-[#55575F]">
                  <MapPin className="w-4 h-4 text-[#77798A]" />
                  {profile.location}
                </span>
              )}
            </div>

            {profile.isBuildemicsResearcher && profile.mentorNote && (
              <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F4F2FF] px-4 py-1.5 text-[13.5px] font-medium text-[#2F1AA3]">
                <Award className="w-4 h-4 text-[#5C1FD0] shrink-0" />
                <span>{profile.mentorNote}</span>
              </div>
            )}

            <div className="mt-1 flex flex-wrap gap-2.5">
              <ShareButton
                title={`${profile.name} | Buildemics Student Directory`}
                url={profileUrl}
              />
              {profile.links.github && (
                <a
                  href={profile.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-[20px] text-[14.5px] font-semibold text-[#5C1FD0] shadow-[inset_0_0_0_1.5px_#5C1FD0] hover:bg-[#F4F2FF] transition-colors"
                >
                  <Github className="w-4 h-4" />
                  GitHub
                </a>
              )}
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#F4F2FF] px-[20px] text-[14.5px] font-semibold text-[#5C1FD0] hover:bg-[#DCCBFA] transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  Contact
                </a>
              )}
            </div>
          </div>
        </div>

        {/* 3-Column Stats Strip */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,160px),1fr))] border-t border-[#E4E4EA]">
          <div className="px-5 py-5 shadow-[inset_-1px_0_0_#e4e4ea] sm:px-10">
            <div className="text-[28px] font-semibold tabular-nums tracking-[-0.02em] text-[#252829]">
              {profile.projects.length}
            </div>
            <div className="mt-1 text-[14px] text-[#55575F]">
              Projects &amp; Research
            </div>
          </div>
          <div className="px-5 py-5 shadow-[inset_-1px_0_0_#e4e4ea] sm:px-10">
            <div className="text-[28px] font-semibold tabular-nums tracking-[-0.02em] text-[#252829]">
              {profile.skills.length}
            </div>
            <div className="mt-1 text-[14px] text-[#55575F]">
              Technical Skills
            </div>
          </div>
          <div className="px-5 py-5 sm:px-10">
            <div className="text-[28px] font-semibold tabular-nums tracking-[-0.02em] text-[#252829]">
              {profile.subjects.length}
            </div>
            <div className="mt-1 text-[14px] text-[#55575F]">
              Research Subjects
            </div>
          </div>
        </div>
      </section>

      {/* 2-Column Body Layout matching student_profile_ui.html */}
      <div className="flex flex-wrap items-start gap-6">
        {/* Left Main Column */}
        <div className="flex min-w-0 flex-[2_1_560px] flex-col gap-6">
          <section className="rounded-[22px] bg-white p-6 shadow-[0_0_0_1px_#e4e4ea] sm:p-8">
            <h2 className="m-0 text-[22px] font-semibold tracking-[-0.01em] text-[#252829]">
              About
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.65] text-[#44464D] whitespace-pre-line">
              {profile.bio || "No biography added yet."}
            </p>
          </section>

          <section
            className="rounded-[22px] bg-white p-6 shadow-[0_0_0_1px_#e4e4ea] sm:p-8 space-y-5"
            aria-label="Research and projects"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="m-0 text-[22px] font-semibold tracking-[-0.01em] text-[#252829] flex items-center gap-2">
                <FolderGit2 className="w-5 h-5 text-[#5C1FD0]" />
                Research &amp; Projects
              </h2>
              <span className="rounded-full bg-[#F4F2FF] px-3 py-1 text-[12.5px] font-semibold text-[#5C1FD0]">
                {profile.projects.length} total
              </span>
            </div>

            {profile.projects.length === 0 ? (
              <p className="text-[15px] text-[#55575F]">
                No projects listed yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {profile.projects.map((proj, idx) => (
                  <div
                    key={proj.id || idx}
                    className="rounded-[16px] bg-[#F4F2FF] border border-[#E6DFFC] p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#5C1FD0] text-white">
                          {proj.category}
                        </span>
                        {proj.highlight && (
                          <span className="text-[11px] font-semibold text-[#065F46] bg-[#ECFDF5] px-2.5 py-0.5 rounded-full">
                            {proj.highlight}
                          </span>
                        )}
                      </div>

                      <h3 className="text-[16.5px] font-semibold text-[#252829]">
                        {proj.title}
                      </h3>
                      <p className="text-[14px] text-[#44464D] leading-relaxed">
                        {proj.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E4E4EA] flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {proj.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-0.5 rounded-full text-[11.5px] font-medium bg-white text-[#44464D]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      {proj.url && (
                        <a
                          href={proj.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#5C1FD0] hover:underline shrink-0"
                        >
                          Open
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Sidebar Column */}
        <div className="flex min-w-0 flex-[1_1_280px] flex-col gap-6">
          <section className="rounded-[22px] bg-white p-6 shadow-[0_0_0_1px_#e4e4ea] space-y-5">
            <div>
              <h2 className="m-0 text-[18px] font-semibold text-[#252829] mb-3">
                Skills
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-full text-[13px] font-medium bg-[#F1F5F6] text-[#252829]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {profile.subjects.length > 0 && (
              <div className="pt-4 border-t border-[#E4E4EA]">
                <h2 className="m-0 text-[18px] font-semibold text-[#252829] mb-3">
                  Research Areas
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {profile.subjects.map((sub) => (
                    <span
                      key={sub}
                      className="px-3 py-1 rounded-full text-[13px] font-semibold bg-[#F4F2FF] text-[#5C1FD0]"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          {(profile.links.github ||
            profile.links.linkedin ||
            profile.links.scholar ||
            profile.links.website) && (
            <section className="rounded-[22px] bg-white p-6 shadow-[0_0_0_1px_#e4e4ea] space-y-3">
              <h2 className="m-0 text-[18px] font-semibold text-[#252829]">
                Links
              </h2>
              <div className="flex flex-col gap-2">
                {profile.links.github && (
                  <a
                    href={profile.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 rounded-[12px] bg-[#F4F2FF] px-3.5 py-2.5 text-[14px] font-semibold text-[#5C1FD0] hover:bg-[#DCCBFA] transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    GitHub
                  </a>
                )}
                {profile.links.linkedin && (
                  <a
                    href={profile.links.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 rounded-[12px] bg-[#F4F2FF] px-3.5 py-2.5 text-[14px] font-semibold text-[#5C1FD0] hover:bg-[#DCCBFA] transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                    LinkedIn
                  </a>
                )}
                {profile.links.scholar && (
                  <a
                    href={profile.links.scholar}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 rounded-[12px] bg-[#F4F2FF] px-3.5 py-2.5 text-[14px] font-semibold text-[#5C1FD0] hover:bg-[#DCCBFA] transition-colors"
                  >
                    <BookOpen className="w-4 h-4" />
                    Google Scholar
                  </a>
                )}
                {profile.links.website && (
                  <a
                    href={profile.links.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 rounded-[12px] bg-[#F4F2FF] px-3.5 py-2.5 text-[14px] font-semibold text-[#5C1FD0] hover:bg-[#DCCBFA] transition-colors"
                  >
                    <Globe className="w-4 h-4" />
                    Website
                  </a>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
