import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toPublicProfile } from "@/lib/profile-mapper";
import { semanticSearchProfiles } from "@/lib/semantic-search";
import { ensureSeeded } from "@/lib/seed-helper";

export async function GET(req: Request) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const skill = searchParams.get("skill")?.trim().toLowerCase() || "";
    const subject = searchParams.get("subject")?.trim().toLowerCase() || "";
    const grade = searchParams.get("grade")?.trim().toLowerCase() || "";
    const featuredOnly = searchParams.get("featured") === "true";

    const rows = await prisma.profile.findMany({
      where: {
        consentPublic: true,
        ...(featuredOnly ? { isBuildemicsResearcher: true } : {}),
      },
      include: {
        projects: true,
        user: { select: { email: true } },
      },
      orderBy: [
        { isBuildemicsResearcher: "desc" },
        { updatedAt: "desc" },
      ],
    });

    let profiles = rows.map(toPublicProfile);

    if (skill) {
      profiles = profiles.filter((p) =>
        p.skills.some((s) => s.toLowerCase() === skill)
      );
    }

    if (subject) {
      profiles = profiles.filter((p) =>
        p.subjects.some((s) => s.toLowerCase() === subject)
      );
    }

    if (grade) {
      profiles = profiles.filter(
        (p) => (p.grade || "").toLowerCase() === grade
      );
    }

    if (q) {
      profiles = semanticSearchProfiles(profiles, q);
    }

    return NextResponse.json({ profiles, total: profiles.length });
  } catch (err) {
    console.error("Directory API error:", err);
    return NextResponse.json(
      { error: "Failed to load directory" },
      { status: 500 }
    );
  }
}
