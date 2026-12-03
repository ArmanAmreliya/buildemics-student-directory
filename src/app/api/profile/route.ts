import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { slugifyName, toFullProfile } from "@/lib/profile-mapper";
import type { ProfileLinks, ProjectDTO } from "@/lib/types";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let profile = await prisma.profile.findUnique({
    where: { userId: user.id },
    include: { projects: true, user: { select: { email: true } } },
  });

  if (!profile) {
    const baseSlug = slugifyName(user.name);
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.profile.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }
    profile = await prisma.profile.create({
      data: {
        userId: user.id,
        slug,
        name: user.name,
        consentPublic: false,
        hideEmail: true,
      },
      include: { projects: true, user: { select: { email: true } } },
    });
  }

  return NextResponse.json({ profile: toFullProfile(profile) });
}

export async function PUT(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      school?: string;
      grade?: string;
      location?: string;
      headline?: string;
      bio?: string;
      skills?: string[];
      subjects?: string[];
      links?: ProfileLinks;
      projects?: ProjectDTO[];
      consentPublic?: boolean;
      hideSchool?: boolean;
      hideGrade?: boolean;
      hideEmail?: boolean;
      aiGenerated?: boolean;
    };

    const existing = await prisma.profile.findUnique({
      where: { userId: user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Update slug if name changed significantly and still owned by user
    let slug = existing.slug;
    if (body.name && body.name.trim() !== existing.name) {
      const candidate = slugifyName(body.name);
      const conflict = await prisma.profile.findUnique({
        where: { slug: candidate },
      });
      if (!conflict || conflict.id === existing.id) {
        slug = candidate;
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (Array.isArray(body.projects)) {
        await tx.project.deleteMany({ where: { profileId: existing.id } });
        if (body.projects.length > 0) {
          await tx.project.createMany({
            data: body.projects.map((p) => ({
              profileId: existing.id,
              title: (p.title || "Untitled Project").trim(),
              description: (p.description || "").trim(),
              category: p.category || "Project",
              url: (p.url || "").trim(),
              tags: JSON.stringify(Array.isArray(p.tags) ? p.tags : []),
              highlight: (p.highlight || "").trim(),
            })),
          });
        }
      }

      return tx.profile.update({
        where: { id: existing.id },
        data: {
          slug,
          name: body.name?.trim() ?? existing.name,
          school: body.school !== undefined ? body.school.trim() : existing.school,
          grade: body.grade !== undefined ? body.grade.trim() : existing.grade,
          location: body.location !== undefined ? body.location.trim() : existing.location,
          headline: body.headline !== undefined ? body.headline.trim() : existing.headline,
          bio: body.bio !== undefined ? body.bio.trim() : existing.bio,
          skills:
            body.skills !== undefined
              ? JSON.stringify(body.skills)
              : existing.skills,
          subjects:
            body.subjects !== undefined
              ? JSON.stringify(body.subjects)
              : existing.subjects,
          links:
            body.links !== undefined
              ? JSON.stringify(body.links)
              : existing.links,
          consentPublic:
            typeof body.consentPublic === "boolean"
              ? body.consentPublic
              : existing.consentPublic,
          hideSchool:
            typeof body.hideSchool === "boolean"
              ? body.hideSchool
              : existing.hideSchool,
          hideGrade:
            typeof body.hideGrade === "boolean"
              ? body.hideGrade
              : existing.hideGrade,
          hideEmail:
            typeof body.hideEmail === "boolean"
              ? body.hideEmail
              : existing.hideEmail,
          aiGeneratedAt: body.aiGenerated ? new Date() : existing.aiGeneratedAt,
        },
        include: { projects: true, user: { select: { email: true } } },
      });
    });

    return NextResponse.json({ profile: toFullProfile(updated) });
  } catch (err) {
    console.error("Update profile error:", err);
    return NextResponse.json(
      { error: "Failed to save profile." },
      { status: 500 }
    );
  }
}
