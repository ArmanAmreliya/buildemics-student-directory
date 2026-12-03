import { prisma } from "./prisma";
import { toPublicProfile } from "./profile-mapper";
import { ensureSeeded } from "./seed-helper";

export function resolvePublicOrigin(reqUrl?: string): string {
  if (reqUrl) {
    try {
      const u = new URL(reqUrl);
      if (!u.hostname.includes("localhost") && !u.hostname.includes("127.0.0.1")) {
        return u.origin;
      }
    } catch {
      // ignore
    }
  }
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (envUrl && !envUrl.includes("localhost") && !envUrl.includes("127.0.0.1")) {
    return envUrl.replace(/\/$/, "");
  }
  if (reqUrl) {
    try {
      return new URL(reqUrl).origin;
    } catch {
      // ignore
    }
  }
  return "https://buildemics-student-directory-rho.vercel.app";
}

export async function buildLlmsTxt(origin: string): Promise<string> {
  await ensureSeeded();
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

  return [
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
  ].join("\n");
}

export async function buildLlmsFullTxt(origin: string): Promise<string> {
  await ensureSeeded();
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
  return header + sections.join("\n");
}
