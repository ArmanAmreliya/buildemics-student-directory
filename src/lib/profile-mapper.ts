import type { Profile, Project, User } from "@prisma/client";
import type { FullProfileDTO, ProfileLinks, PublicProfileDTO } from "./types";

type ProfileWithRelations = Profile & {
  projects: Project[];
  user: Pick<User, "email">;
};

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function toPublicProfile(p: ProfileWithRelations): PublicProfileDTO {
  const skills = safeJsonParse<string[]>(p.skills, []);
  const subjects = safeJsonParse<string[]>(p.subjects, []);
  const links = safeJsonParse<ProfileLinks>(p.links, {});

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    email: p.hideEmail ? undefined : p.user.email,
    school: p.hideSchool ? undefined : p.school || undefined,
    grade: p.hideGrade ? undefined : p.grade || undefined,
    location: p.location,
    headline: p.headline,
    bio: p.bio,
    skills,
    subjects,
    links,
    isBuildemicsResearcher: p.isBuildemicsResearcher,
    mentorNote: p.mentorNote,
    projects: p.projects.map((proj) => ({
      id: proj.id,
      title: proj.title,
      description: proj.description,
      category: proj.category,
      url: proj.url,
      tags: safeJsonParse<string[]>(proj.tags, []),
      highlight: proj.highlight || undefined,
    })),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export function toFullProfile(p: ProfileWithRelations): FullProfileDTO {
  const pub = toPublicProfile(p);
  return {
    ...pub,
    userId: p.userId,
    rawSchool: p.school,
    rawGrade: p.grade,
    rawEmail: p.user.email,
    resumeFileName: p.resumeFileName,
    consentPublic: p.consentPublic,
    hideSchool: p.hideSchool,
    hideGrade: p.hideGrade,
    hideEmail: p.hideEmail,
    aiGeneratedAt: p.aiGeneratedAt ? p.aiGeneratedAt.toISOString() : null,
  };
}

export function slugifyName(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 48);
  return base || "student";
}
