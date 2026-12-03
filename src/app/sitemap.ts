import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed-helper";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await ensureSeeded();
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://buildemics-student-directory-rho.vercel.app";

  const profiles = await prisma.profile.findMany({
    where: { consentPublic: true },
    select: { slug: true, updatedAt: true, isBuildemicsResearcher: true },
    orderBy: { updatedAt: "desc" },
  });

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    ...profiles.map((p) => ({
      url: `${baseUrl}/students/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: p.isBuildemicsResearcher ? 0.9 : 0.8,
    })),
  ];
}
