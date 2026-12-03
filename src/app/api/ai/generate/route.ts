import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { extractTextFromFile } from "@/lib/pdf-parser";
import { generateStructuredProfile } from "@/lib/ai-extractor";
import type { ProjectDTO } from "@/lib/types";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const contentType = req.headers.get("content-type") || "";
    let resumeText = "";
    let resumeFileName = "";
    let projectNotes = "";
    let manualProjects: ProjectDTO[] = [];

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("resume") as File | null;
      const pastedText = (formData.get("resumeText") as string) || "";
      projectNotes = (formData.get("projectNotes") as string) || "";
      const manualRaw = (formData.get("manualProjects") as string) || "[]";

      try {
        manualProjects = JSON.parse(manualRaw) as ProjectDTO[];
      } catch {
        manualProjects = [];
      }

      if (file && file.size > 0) {
        resumeFileName = file.name;
        const arrayBuf = await file.arrayBuffer();
        const extracted = await extractTextFromFile(
          Buffer.from(arrayBuf),
          file.name
        );
        resumeText = [extracted, pastedText].filter(Boolean).join("\n\n");
      } else {
        resumeText = pastedText;
      }
    } else {
      const body = (await req.json()) as {
        resumeText?: string;
        projectNotes?: string;
        manualProjects?: ProjectDTO[];
      };
      resumeText = body.resumeText || "";
      projectNotes = body.projectNotes || "";
      manualProjects = body.manualProjects || [];
    }

    if (!resumeText.trim() && !projectNotes.trim() && manualProjects.length === 0) {
      return NextResponse.json(
        { error: "Please upload a resume PDF, paste resume text, or add a project first." },
        { status: 400 }
      );
    }

    // Store raw resume text on profile for reference
    if (resumeText.trim() || resumeFileName) {
      await prisma.profile.updateMany({
        where: { userId: user.id },
        data: {
          rawResumeText: resumeText.slice(0, 15000),
          ...(resumeFileName ? { resumeFileName } : {}),
        },
      });
    }

    const generated = await generateStructuredProfile({
      resumeText,
      projectNotes,
      existingName: user.name,
      manualProjects,
    });

    return NextResponse.json({
      generated,
      extractedChars: resumeText.length,
      resumeFileName,
    });
  } catch (err) {
    console.error("AI generate error:", err);
    return NextResponse.json(
      { error: "Failed to generate profile from uploads." },
      { status: 500 }
    );
  }
}
