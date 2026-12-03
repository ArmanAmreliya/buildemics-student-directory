import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toPublicProfile } from "@/lib/profile-mapper";
import { ensureSeeded } from "@/lib/seed-helper";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  await ensureSeeded();
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;

  const rows = await prisma.profile.findMany({
    where: { consentPublic: true },
    include: { projects: true, user: { select: { email: true } } },
    orderBy: [{ isBuildemicsResearcher: "desc" }, { updatedAt: "desc" }],
  });

  const profiles = rows.map(toPublicProfile);
  const researchers = profiles.filter((p) => p.isBuildemicsResearcher);
  const others = profiles.filter((p) => !p.isBuildemicsResearcher);

  const formatLine = (p: ReturnType<typeof toPublicProfile>) => {
    const meta = [p.grade, p.school, p.location].filter(Boolean).join(" · ");
    const proj = p.projects.map((pr) => pr.title).join("; ");
    return `- [${p.name}](${origin}/students/${p.slug}): ${p.headline}${meta ? ` (${meta})` : ""}${p.skills.length ? ` | Skills: ${p.skills.slice(0, 5).join(", ")}` : ""}${proj ? ` | Projects: ${proj}` : ""}`;
  };

  const lines = [
    "# Buildemics Student Public Directory",
    "",
    "> Buildemics pairs school students with PhD mentors for real research projects. This directory lists students who have explicitly consented to share their research, projects, and skills publicly.",
    "",
    `- [Public Directory](${origin}/): Searchable student directory`,
    `- [Full Profiles Markdown](${origin}/llms-full.txt): Complete structured student dossiers for LLM ingestion`,
    `- [Sitemap](${origin}/sitemap.xml): XML sitemap of all public student profiles`,
    "",
    "## Featured Buildemics Researchers",
    ...researchers.map(formatLine),
    "",
    "## Student Builders & Researchers",
    ...others.map(formatLine),
    "",
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=60, s-maxage=60",
    },
  });
}
