import { ImageResponse } from "next/og";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/profile-mapper";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = await prisma.profile.findFirst({
    where: { slug, consentPublic: true },
  });

  if (!profile) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#F1F5F6",
            color: "#252829",
            fontSize: 44,
            fontWeight: 700,
          }}
        >
          Buildemics Student Directory
        </div>
      ),
      size
    );
  }

  const skills = safeJsonParse<string[]>(profile.skills, []).slice(0, 5);
  const meta = [
    profile.hideGrade ? null : profile.grade,
    profile.hideSchool ? null : profile.school,
  ]
    .filter(Boolean)
    .join(" · ");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#F1F5F6",
          padding: "56px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                background: "linear-gradient(135deg, #5C1FD0, #2F1AA3)",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: 800,
              }}
            >
              B
            </div>
            <div style={{ fontSize: "24px", fontWeight: 700, color: "#252829" }}>
              Buildemics Student Directory
            </div>
          </div>

          {profile.isBuildemicsResearcher && (
            <div
              style={{
                padding: "10px 22px",
                borderRadius: "999px",
                background: "linear-gradient(135deg, #5C1FD0, #2F1AA3)",
                color: "white",
                fontSize: "20px",
                fontWeight: 700,
              }}
            >
              Buildemics Researcher
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            background: "white",
            padding: "44px",
            borderRadius: "28px",
            border: "2px solid #E2E8F0",
          }}
        >
          <div style={{ fontSize: "52px", fontWeight: 800, color: "#252829" }}>
            {profile.name}
          </div>
          {meta && (
            <div style={{ fontSize: "24px", color: "#64748B", fontWeight: 500 }}>
              {meta}
            </div>
          )}
          <div
            style={{
              fontSize: "30px",
              color: "#5C1FD0",
              fontWeight: 600,
              lineHeight: 1.3,
            }}
          >
            {profile.headline || "Student Researcher & Builder"}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "8px" }}>
            {skills.map((sk) => (
              <div
                key={sk}
                style={{
                  padding: "8px 18px",
                  borderRadius: "10px",
                  background: "#F4F2FF",
                  color: "#5C1FD0",
                  fontSize: "20px",
                  fontWeight: 600,
                }}
              >
                {sk}
              </div>
            ))}
          </div>
        </div>

        <div style={{ fontSize: "20px", color: "#64748B", display: "flex", justifyContent: "space-between" }}>
          <span>buildemics.com · Student Public Profile</span>
          <span>/students/{profile.slug}</span>
        </div>
      </div>
    ),
    size
  );
}
