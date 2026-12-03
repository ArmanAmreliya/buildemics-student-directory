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

  const sections = rows.map((row) => {
    const p = toPublicProfile(row);
    const lines = [
      `## ${p.name}${p.isBuildemicsResearcher ? " [Buildemics Researcher]" : ""}`,
      `Profile URL: ${origin}/students/${p.slug}`,
      `Headline: ${p.headline}`,
      p.school ? `School: ${p.school}` : null,
      p.grade ? `Grade: ${p.grade}` : null,
      p.location ? `Location: ${p.location}` : null,
      p.email ? `Email: ${p.email}` : null,
      p.mentorNote ? `Buildemics Mentorship: ${p.mentorNote}` : null,
      p.subjects.length ? `Subjects: ${p.subjects.join(", ")}` : null,
      p.skills.length ? `Skills: ${p.skills.join(", ")}` : null,
      p.bio ? `\nBio:\n${p.bio}` : null,
      p.projects.length
        ? `\nProjects & Research:\n${p.projects
            .map(
              (pr) =>
                `- **${pr.title}** (${pr.category}): ${pr.description}${pr.highlight ? ` [Highlight: ${pr.highlight}]` : ""}${pr.url ? ` (${pr.url})` : ""}`
            )
            .join("\n")}`
        : null,
      "",
      "---",
      "",
    ];
    return lines.filter((l) => l !== null).join("\n");
  });

  const header = `# Buildemics Student Public Directory — Full Dossiers\n\nTotal public profiles: ${rows.length}\n\n---\n\n`;

  return new NextResponse(header + sections.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=60, s-maxage=60",
    },
  });
}
