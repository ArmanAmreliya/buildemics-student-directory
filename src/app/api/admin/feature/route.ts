import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const profiles = await prisma.profile.findMany({
    include: {
      user: { select: { email: true } },
      projects: { select: { id: true, title: true } },
    },
    orderBy: [
      { isBuildemicsResearcher: "desc" },
      { updatedAt: "desc" },
    ],
  });

  return NextResponse.json({
    profiles: profiles.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      email: p.user.email,
      school: p.school,
      grade: p.grade,
      consentPublic: p.consentPublic,
      isBuildemicsResearcher: p.isBuildemicsResearcher,
      mentorNote: p.mentorNote,
      projectCount: p.projects.length,
    })),
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { profileId, isBuildemicsResearcher, mentorNote } = (await req.json()) as {
    profileId: string;
    isBuildemicsResearcher: boolean;
    mentorNote?: string;
  };

  if (!profileId) {
    return NextResponse.json({ error: "profileId is required" }, { status: 400 });
  }

  const updated = await prisma.profile.update({
    where: { id: profileId },
    data: {
      isBuildemicsResearcher: Boolean(isBuildemicsResearcher),
      ...(mentorNote !== undefined ? { mentorNote: mentorNote.trim() } : {}),
    },
  });

  return NextResponse.json({ profile: updated });
}
