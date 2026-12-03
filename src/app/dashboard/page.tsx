import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugifyName, toFullProfile } from "@/lib/profile-mapper";
import { DashboardClient } from "@/components/DashboardClient";
import { PortalSidebar } from "@/components/PortalSidebar";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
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

  const fullProfile = toFullProfile(profile);

  return (
    <PortalSidebar
      userName={fullProfile.name}
      userRole={user.role}
      grade={fullProfile.rawGrade}
      publicSlug={fullProfile.consentPublic ? fullProfile.slug : null}
    >
      <DashboardClient initialProfile={fullProfile} />
    </PortalSidebar>
  );
}
