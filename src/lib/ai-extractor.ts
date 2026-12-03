import crypto from "crypto";
import type { ProfileLinks, ProjectDTO } from "./types";

export interface ExtractedProfile {
  name: string;
  school: string;
  grade: string;
  location: string;
  headline: string;
  bio: string;
  skills: string[];
  subjects: string[];
  links: ProfileLinks;
  projects: ProjectDTO[];
  provider: "openai" | "gemini" | "smart-parser";
}

interface ExtractionInput {
  resumeText: string;
  projectNotes: string;
  existingName?: string;
  manualProjects?: ProjectDTO[];
}

// Server-side in-memory cache to avoid redundant LLM token spend on identical inputs
const extractionCache = new Map<string, ExtractedProfile>();

// Concise prompt optimized for minimal input/output token usage
const COMPACT_PROMPT = `Extract student profile JSON from resume/notes. Rules: concise, factual, no invented URLs/awards.
Schema:
{"name":"","school":"","grade":"","location":"","headline":"8-12 word tagline","bio":"2 crisp sentences","skills":["max 8"],"subjects":["max 3"],"links":{"github":"","linkedin":"","website":"","scholar":""},"projects":[{"title":"","description":"1-2 sentences","category":"Research|Project|Publication|Open Source","url":"","tags":["max 3"],"highlight":""}]}`;

function compactText(raw: string, maxChars: number): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, maxChars);
}

export async function generateStructuredProfile(
  input: ExtractionInput
): Promise<ExtractedProfile> {
  const cleanResume = compactText(input.resumeText, 4500);
  const cleanNotes = compactText(input.projectNotes, 1500);
  const manualJson =
    input.manualProjects && input.manualProjects.length > 0
      ? JSON.stringify(input.manualProjects.slice(0, 4))
      : "";

  const combinedInput = [
    cleanResume ? `RESUME:\n${cleanResume}` : "",
    cleanNotes ? `PROJECTS:\n${cleanNotes}` : "",
    manualJson ? `EXISTING_PROJECTS:\n${manualJson}` : "",
    input.existingName ? `NAME: ${input.existingName}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const cacheKey = crypto
    .createHash("sha256")
    .update(combinedInput)
    .digest("hex");

  const cached = extractionCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  // 1. Server-side Gemini API (token-optimized)
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: COMPACT_PROMPT }] },
            contents: [{ parts: [{ text: combinedInput }] }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.1,
              maxOutputTokens: 700,
            },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text) as Omit<ExtractedProfile, "provider">;
          const result: ExtractedProfile = {
            ...normalizeExtracted(parsed, input),
            provider: "gemini",
          };
          extractionCache.set(cacheKey, result);
          return result;
        }
      } else {
        console.error("Gemini API HTTP error:", res.status);
      }
    } catch (err) {
      console.error("Gemini extraction failed, falling back:", err);
    }
  }

  // 2. Optional OpenAI fallback if configured
  if (process.env.OPENAI_API_KEY) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.1,
          max_tokens: 700,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: COMPACT_PROMPT },
            { role: "user", content: combinedInput },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const content = data.choices?.[0]?.message?.content;
        if (content) {
          const parsed = JSON.parse(content) as Omit<ExtractedProfile, "provider">;
          const result: ExtractedProfile = {
            ...normalizeExtracted(parsed, input),
            provider: "openai",
          };
          extractionCache.set(cacheKey, result);
          return result;
        }
      }
    } catch (err) {
      console.error("OpenAI extraction failed, falling back:", err);
    }
  }

  // 3. Deterministic Smart Parser (zero-token fallback)
  const fallback = smartFallbackExtract(input);
  extractionCache.set(cacheKey, fallback);
  return fallback;
}

function normalizeExtracted(
  raw: Partial<ExtractedProfile>,
  input: ExtractionInput
): Omit<ExtractedProfile, "provider"> {
  const manual = input.manualProjects ?? [];
  const projects =
    Array.isArray(raw.projects) && raw.projects.length > 0
      ? raw.projects.slice(0, 4)
      : manual;

  return {
    name: raw.name?.trim() || input.existingName || "Student Researcher",
    school: raw.school?.trim() || "",
    grade: raw.grade?.trim() || "",
    location: raw.location?.trim() || "",
    headline: raw.headline?.trim() || "Student Researcher & Builder",
    bio: raw.bio?.trim() || "",
    skills: Array.isArray(raw.skills) ? raw.skills.slice(0, 8) : [],
    subjects: Array.isArray(raw.subjects) ? raw.subjects.slice(0, 3) : [],
    links: raw.links ?? {},
    projects: projects.map((p) => ({
      title: p.title || "Untitled Project",
      description: p.description || "",
      category: p.category || "Project",
      url: p.url || "",
      tags: Array.isArray(p.tags) ? p.tags.slice(0, 4) : [],
      highlight: p.highlight || "",
    })),
  };
}

const KNOWN_SKILLS = [
  "Python", "TypeScript", "JavaScript", "React", "Next.js", "Node.js", "PyTorch",
  "TensorFlow", "Scikit-learn", "Machine Learning", "Deep Learning", "NLP",
  "Computer Vision", "Data Science", "SQL", "PostgreSQL", "R", "MATLAB",
  "C++", "Java", "Arduino", "ROS", "Raspberry Pi", "CRISPR", "Bioinformatics",
  "GIS", "QGIS", "Remote Sensing", "Climate Modeling", "LaTeX", "Figma",
  "Docker", "FastAPI", "Pandas", "NumPy", "Hugging Face", "OpenCV",
];

const SUBJECT_RULES: Array<{ subject: string; keywords: string[] }> = [
  { subject: "Computer Science", keywords: ["python", "react", "algorithm", "software", "web", "app", "code", "github", "api"] },
  { subject: "Artificial Intelligence", keywords: ["machine learning", "deep learning", "neural", "llm", "nlp", "pytorch", "tensorflow", "ai", "vision"] },
  { subject: "Climate & Sustainability", keywords: ["climate", "carbon", "solar", "aqi", "air quality", "emission", "weather", "sustainability", "water", "ecology"] },
  { subject: "Biotechnology & Medicine", keywords: ["bio", "crispr", "gene", "protein", "health", "medical", "disease", "diagnostic", "cell", "neuro"] },
  { subject: "Robotics & Hardware", keywords: ["robot", "arduino", "sensor", "drone", "pcb", "embedded", "iot", "hardware", "raspberry"] },
  { subject: "Physics & Astronomy", keywords: ["physics", "quantum", "exoplanet", "astro", "telescope", "optics", "simulation"] },
  { subject: "Economics & Social Impact", keywords: ["economics", "finance", "policy", "education", "literacy", "survey", "urban"] },
];

function smartFallbackExtract(input: ExtractionInput): ExtractedProfile {
  const text = `${input.resumeText}\n${input.projectNotes}`.trim();
  const lower = text.toLowerCase();
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const firstLine = lines[0] ?? "";
  const guessedName =
    input.existingName ||
    (firstLine.length > 2 && firstLine.length < 45 && !firstLine.includes("@")
      ? firstLine.replace(/[^a-zA-Z\s.-]/g, "").trim()
      : "Student Researcher");

  const gradeMatch = text.match(/\b(Grade\s*(?:9|10|11|12)|Class\s*(?:9|10|11|12)|(?:9|10|11|12)th\s*Grade|Undergraduate|Freshman|Sophomore|Junior|Senior)\b/i);
  const grade = gradeMatch ? gradeMatch[0].replace(/Class/i, "Grade") : "";

  const schoolMatch = text.match(/([A-Z][A-Za-z0-9\s&.,'-]{3,45}(?:High School|Public School|Academy|International School|Vidyalaya|Institute|College|School))/);
  const school = schoolMatch ? schoolMatch[1].trim() : "";

  const locMatch = text.match(/\b(Bengaluru|Bangalore|Mumbai|Delhi|New Delhi|Hyderabad|Chennai|Pune|Kolkata|San Francisco|New York|London|Singapore)(?:,\s*[A-Za-z\s]+)?\b/i);
  const location = locMatch ? locMatch[0] : "";

  const skills = KNOWN_SKILLS.filter((s) =>
    lower.includes(s.toLowerCase())
  ).slice(0, 8);

  const subjects = SUBJECT_RULES.filter((rule) =>
    rule.keywords.some((kw) => lower.includes(kw))
  )
    .map((r) => r.subject)
    .slice(0, 3);

  const githubMatch = text.match(/https?:\/\/(?:www\.)?github\.com\/[A-Za-z0-9_.-]+/i);
  const linkedinMatch = text.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_.-]+/i);
  const scholarMatch = text.match(/https?:\/\/scholar\.google\.com\/[^\s)]+/i);
  const otherUrlMatch = text.match(/https?:\/\/(?!(?:www\.)?(?:github|linkedin|scholar\.google)\.com)[^\s)]+/i);

  const links: ProfileLinks = {
    github: githubMatch?.[0] ?? "",
    linkedin: linkedinMatch?.[0] ?? "",
    scholar: scholarMatch?.[0] ?? "",
    website: otherUrlMatch?.[0] ?? "",
  };

  const projects: ProjectDTO[] = [...(input.manualProjects ?? [])];
  if (projects.length === 0 && input.projectNotes.trim()) {
    const chunks = input.projectNotes
      .split(/\n{2,}/)
      .map((c) => c.trim())
      .filter(Boolean);
    for (const chunk of chunks.slice(0, 4)) {
      const [first, ...rest] = chunk.split(/\n/);
      const urlInChunk = chunk.match(/https?:\/\/[^\s)]+/)?.[0] ?? "";
      projects.push({
        title: first.replace(/^[-*•\d.]+\s*/, "").slice(0, 80),
        description: rest.join(" ").trim() || chunk.slice(0, 220),
        category: lower.includes("research") || lower.includes("paper") ? "Research" : "Project",
        url: urlInChunk,
        tags: skills.slice(0, 3),
        highlight: "",
      });
    }
  }

  if (projects.length === 0 && lines.length > 3) {
    const projLines = lines.filter(
      (l) =>
        (l.startsWith("•") || l.startsWith("-") || /project|research|built|developed|created/i.test(l)) &&
        l.length > 25
    );
    if (projLines.length > 0) {
      projects.push({
        title: projLines[0].replace(/^[-*•]\s*/, "").slice(0, 70),
        description: projLines.slice(0, 2).join(" ").replace(/^[-*•]\s*/g, "").slice(0, 240),
        category: /research|paper|study/i.test(projLines[0]) ? "Research" : "Project",
        url: links.github || "",
        tags: skills.slice(0, 3),
        highlight: "",
      });
    }
  }

  const primarySubject = subjects[0] || "STEM Research";
  const topSkills = skills.slice(0, 3).join(", ");
  const headline = `${primarySubject} Builder${topSkills ? ` · ${topSkills}` : ""}`.slice(0, 90);

  const bioParts = [
    `${guessedName} is a ${grade ? `${grade} ` : ""}student${school ? ` at ${school}` : ""} exploring ${subjects.length ? subjects.join(" and ") : "applied technology and research"}.`,
    skills.length ? `Core technical toolkit includes ${skills.slice(0, 5).join(", ")}.` : "",
  ].filter(Boolean);

  return {
    name: guessedName,
    school,
    grade,
    location,
    headline,
    bio: bioParts.join(" "),
    skills,
    subjects: subjects.length ? subjects : ["Computer Science"],
    links,
    projects,
    provider: "smart-parser",
  };
}
