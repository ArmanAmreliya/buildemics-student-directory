"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  FolderPlus,
  Loader2,
  Lock,
  Plus,
  Save,
  Shield,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  ExternalLink,
} from "lucide-react";
import type { FullProfileDTO, ProfileLinks, ProjectDTO, PublicProfileDTO } from "@/lib/types";
import { ProfileCard } from "./ProfileCard";

const SAMPLE_MESSY_RESUME = `ARMAN AMRELIYA
Software Engineer | Ahmedabad, India | armanamreliya33@gmail.com
LDCE Ahmedabad - GTU(CE) 2023-27 (CPI 8.34)
https://github.com/ArmanAmreliya | https://linkedin.com/in/ArmanAmreliya

PROJECTS
- AIcruiter | Full-Stack Lead Engineer | https://aicruiter.me
  Built an AI-powered recruitment platform using Next.js, GraphQL, WebSockets, and Prisma/PostgreSQL.
- Vendor Bridge | Software Engineer
  Role-based procurement ERP using React.js supporting 4+ core workflow stages from RFQ to invoice auditing.

SKILLS
TypeScript, JavaScript, Next.js, React.js, Python, Java, C++, Node.js, GraphQL, PostgreSQL, Docker, AWS, Generative AI`;

const SUBJECT_SUGGESTIONS = [
  "Artificial Intelligence",
  "Computer Science",
  "Climate & Sustainability",
  "Biotechnology & Medicine",
  "Robotics & Hardware",
  "Physics & Astronomy",
  "Economics & Social Impact",
];

export function DashboardClient({
  initialProfile,
}: {
  initialProfile: FullProfileDTO;
}) {
  const [slug, setSlug] = useState(initialProfile.slug);
  const [name, setName] = useState(initialProfile.name);
  const [school, setSchool] = useState(initialProfile.rawSchool);
  const [grade, setGrade] = useState(initialProfile.rawGrade);
  const [location, setLocation] = useState(initialProfile.location);
  const [headline, setHeadline] = useState(initialProfile.headline);
  const [bio, setBio] = useState(initialProfile.bio);
  const [skills, setSkills] = useState<string[]>(initialProfile.skills);
  const [subjects, setSubjects] = useState<string[]>(initialProfile.subjects);
  const [links, setLinks] = useState<ProfileLinks>(initialProfile.links);
  const [projects, setProjects] = useState<ProjectDTO[]>(initialProfile.projects);

  // Consent & Privacy
  const [consentPublic, setConsentPublic] = useState(initialProfile.consentPublic);
  const [hideSchool, setHideSchool] = useState(initialProfile.hideSchool);
  const [hideGrade, setHideGrade] = useState(initialProfile.hideGrade);
  const [hideEmail, setHideEmail] = useState(initialProfile.hideEmail);

  // Upload & AI states
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [projectNotes, setProjectNotes] = useState("");
  const [generating, setGenerating] = useState(false);
  const [aiMessage, setAiMessage] = useState("");

  // Save states
  const [saving, setSaving] = useState(false);
  const [saveBanner, setSaveBanner] = useState("");
  const [errorBanner, setErrorBanner] = useState("");
  const [newSkill, setNewSkill] = useState("");

  async function saveProfile(overrideConsent?: boolean, markAiGenerated = false) {
    setSaving(true);
    setErrorBanner("");
    setSaveBanner("");

    const nextConsent =
      overrideConsent !== undefined ? overrideConsent : consentPublic;

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          school,
          grade,
          location,
          headline,
          bio,
          skills,
          subjects,
          links,
          projects,
          consentPublic: nextConsent,
          hideSchool,
          hideGrade,
          hideEmail,
          aiGenerated: markAiGenerated,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || "Failed to save profile.");
      } else {
        setSlug(data.profile.slug);
        window.dispatchEvent(
          new CustomEvent("buildemics:consent-changed", {
            detail: { slug: nextConsent ? data.profile.slug : null },
          })
        );
        setSaveBanner(
          nextConsent
            ? "Saved & published to the public Buildemics directory!"
            : "Saved as private draft."
        );
      }
    } catch {
      setErrorBanner("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleConsentToggle() {
    const next = !consentPublic;
    setConsentPublic(next);
    await saveProfile(next);
  }

  async function handleAiGenerate() {
    if (!resumeFile && !resumeText.trim() && !projectNotes.trim() && projects.length === 0) {
      setErrorBanner("Upload a PDF resume, paste resume text, or add project notes first.");
      return;
    }

    setGenerating(true);
    setErrorBanner("");
    setAiMessage("");

    try {
      const formData = new FormData();
      if (resumeFile) formData.append("resume", resumeFile);
      formData.append("resumeText", resumeText);
      formData.append("projectNotes", projectNotes);
      formData.append("manualProjects", JSON.stringify(projects));

      const res = await fetch("/api/ai/generate", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || "AI extraction failed.");
        setGenerating(false);
        return;
      }

      const g = data.generated;
      if (g.name) setName(g.name);
      if (g.school) setSchool(g.school);
      if (g.grade) setGrade(g.grade);
      if (g.location) setLocation(g.location);
      if (g.headline) setHeadline(g.headline);
      if (g.bio) setBio(g.bio);
      if (Array.isArray(g.skills) && g.skills.length) setSkills(g.skills);
      if (Array.isArray(g.subjects) && g.subjects.length) setSubjects(g.subjects);
      if (g.links) setLinks((prev) => ({ ...prev, ...g.links }));
      if (Array.isArray(g.projects) && g.projects.length) setProjects(g.projects);

      setAiMessage(
        `AI (${g.provider}) structured your profile! Review & edit below, then click Save Profile.`
      );
    } catch {
      setErrorBanner("Error running AI profile builder.");
    } finally {
      setGenerating(false);
    }
  }

  function addSkill() {
    const trimmed = newSkill.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
    }
    setNewSkill("");
  }

  function toggleSubject(sub: string) {
    setSubjects((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]
    );
  }

  function addEmptyProject() {
    setProjects([
      ...projects,
      {
        title: "",
        description: "",
        category: "Project",
        url: "",
        tags: [],
        highlight: "",
      },
    ]);
  }

  function updateProject(index: number, patch: Partial<ProjectDTO>) {
    setProjects((prev) =>
      prev.map((p, i) => (i === index ? { ...p, ...patch } : p))
    );
  }

  function removeProject(index: number) {
    setProjects((prev) => prev.filter((_, i) => i !== index));
  }

  const previewProfile: PublicProfileDTO = {
    id: initialProfile.id,
    slug,
    name: name || "Your Name",
    email: hideEmail ? undefined : initialProfile.rawEmail,
    school: hideSchool ? undefined : school || undefined,
    grade: hideGrade ? undefined : grade || undefined,
    location,
    headline: headline || "Student Researcher & Builder",
    bio,
    skills,
    subjects,
    links,
    isBuildemicsResearcher: initialProfile.isBuildemicsResearcher,
    mentorNote: initialProfile.mentorNote,
    projects: projects.filter((p) => p.title.trim()),
    updatedAt: new Date().toISOString(),
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#252829] tracking-tight">
            Student Profile Studio
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Upload your resume or projects, let AI build your card, and control what appears publicly.
          </p>
        </div>

        <button
          type="button"
          onClick={() => saveProfile()}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#5C1FD0] text-white hover:bg-[#2F1AA3] disabled:opacity-60 transition-colors shadow-sm cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Profile
        </button>
      </div>

      {/* Status Banners */}
      {saveBanner && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center justify-between gap-3 text-sm text-emerald-800 font-medium">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            {saveBanner}
          </span>
          {consentPublic && (
            <Link
              href={`/students/${slug}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#5C1FD0] hover:underline shrink-0"
            >
              View Live Profile
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      )}

      {errorBanner && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium">
          {errorBanner}
        </div>
      )}

      {/* Step 1: Explicit Consent Gate */}
      <section
        className={`rounded-2xl border p-5 sm:p-6 transition-colors ${
          consentPublic
            ? "bg-[#F4F2FF]/70 border-[#5C1FD0]/30"
            : "bg-white border-slate-200"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {consentPublic ? (
                <Eye className="w-5 h-5 text-[#5C1FD0]" />
              ) : (
                <EyeOff className="w-5 h-5 text-slate-400" />
              )}
              <h2 className="text-base font-bold text-[#252829]">
                Public Directory Consent
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  consentPublic
                    ? "bg-[#5C1FD0] text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {consentPublic ? "Public & LLM-Indexed" : "Private Draft"}
              </span>
            </div>
            <p className="text-sm text-slate-600">
              Show my profile in the Buildemics public directory. Nothing is public without your opt-in, and you can turn this off anytime.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {consentPublic && (
              <Link
                href={`/students/${slug}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#5C1FD0] shadow-[inset_0_0_0_1.5px_#5C1FD0] hover:bg-[#F4F2FF] transition-colors"
              >
                View Public Profile
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}
            <button
              type="button"
              role="switch"
              aria-checked={consentPublic}
              onClick={handleConsentToggle}
              disabled={saving}
              className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                consentPublic ? "bg-[#5C1FD0]" : "bg-slate-300"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition duration-200 ${
                  consentPublic ? "translate-x-6" : "translate-x-0"
                }`}
              />
            </button>
            <span className="text-xs font-semibold text-[#252829] w-16">
              {consentPublic ? "Opted In" : "Hidden"}
            </span>
          </div>
        </div>
      </section>

      {/* Main 2-Column Layout: Editor Left, Live Card Preview Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          {/* Step 2: Upload Resume & AI Extraction */}
          <section className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-[#5C1FD0]" />
                <h2 className="text-base font-bold text-[#252829]">
                  1. Upload Resume (PDF) or Paste Projects
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setResumeText(SAMPLE_MESSY_RESUME)}
                className="text-xs font-semibold text-[#5C1FD0] hover:underline cursor-pointer"
              >
                Load sample messy resume
              </button>
            </div>

            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#BA8CEE]/60 bg-[#F4F2FF]/40 p-5 text-center cursor-pointer hover:border-[#5C1FD0] transition-colors">
              <Upload className="w-6 h-6 text-[#5C1FD0] mb-2" />
              <span className="text-sm font-semibold text-[#252829]">
                {resumeFile
                  ? `Selected: ${resumeFile.name}`
                  : "Drop your Resume PDF here or click to browse"}
              </span>
              <span className="text-xs text-slate-500 mt-0.5">
                Supports .pdf, .txt, .md (parsed securely on server)
              </span>
              <input
                type="file"
                accept=".pdf,.txt,.md"
                className="hidden"
                onChange={(e) => setResumeFile(e.target.files?.[0] ?? null)}
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" />
                  Or paste resume text
                </label>
                <textarea
                  rows={4}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste raw resume text, achievements, or links..."
                  className="w-full rounded-xl bg-[#F1F5F6] p-3 text-xs text-[#252829] focus:bg-white focus:border-[#5C1FD0] border border-transparent focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                  <FolderPlus className="w-3.5 h-3.5" />
                  Project links or short descriptions
                </label>
                <textarea
                  rows={4}
                  value={projectNotes}
                  onChange={(e) => setProjectNotes(e.target.value)}
                  placeholder="Describe any research or coding projects + GitHub/demo URLs..."
                  className="w-full rounded-xl bg-[#F1F5F6] p-3 text-xs text-[#252829] focus:bg-white focus:border-[#5C1FD0] border border-transparent focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleAiGenerate}
                disabled={generating}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold bg-[#5C1FD0] text-white hover:bg-[#4A14B8] disabled:opacity-60 transition-colors shadow-raised cursor-pointer"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    AI is building your card...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#BA8CEE]" />
                    Generate Profile Card with AI
                  </>
                )}
              </button>

              {aiMessage && (
                <span className="text-xs font-medium text-[#5C1FD0] bg-[#F4F2FF] px-3 py-1.5 rounded-lg">
                  {aiMessage}
                </span>
              )}
            </div>
          </section>

          {/* Step 3: Review & Edit Structured Profile */}
          <section className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-5">
            <h2 className="text-base font-bold text-[#252829]">
              2. Review & Edit Profile Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl bg-[#F1F5F6] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#5C1FD0] border border-transparent focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">School</label>
                <input
                  type="text"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder="e.g. National Public School"
                  className="w-full rounded-xl bg-[#F1F5F6] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#5C1FD0] border border-transparent focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Grade / Year</label>
                <input
                  type="text"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  placeholder="e.g. Grade 11"
                  className="w-full rounded-xl bg-[#F1F5F6] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#5C1FD0] border border-transparent focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Bengaluru, India"
                  className="w-full rounded-xl bg-[#F1F5F6] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#5C1FD0] border border-transparent focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600">Headline</label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. AI & Climate Modeling Researcher"
                className="w-full rounded-xl bg-[#F1F5F6] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#5C1FD0] border border-transparent focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600">Bio / Research Summary</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl bg-[#F1F5F6] p-3.5 text-sm focus:bg-white focus:border-[#5C1FD0] border border-transparent focus:outline-none"
              />
            </div>

            {/* Skills Tag Editor */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-600">Skills</label>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((sk) => (
                  <span
                    key={sk}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F4F2FF] text-[#5C1FD0]"
                  >
                    {sk}
                    <button
                      type="button"
                      onClick={() => setSkills(skills.filter((s) => s !== sk))}
                      className="hover:text-red-600 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                  placeholder="Add a skill (press Enter)..."
                  className="flex-1 rounded-xl bg-[#F1F5F6] px-3.5 py-2 text-xs focus:bg-white focus:border-[#5C1FD0] border border-transparent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-[#252829] cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Subjects */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-600">Research Subjects</label>
              <div className="flex flex-wrap gap-1.5">
                {SUBJECT_SUGGESTIONS.map((sub) => {
                  const active = subjects.includes(sub);
                  return (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => toggleSubject(sub)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? "bg-[#5C1FD0] text-white border-[#5C1FD0]"
                          : "bg-white text-slate-600 border-slate-200 hover:border-[#5C1FD0]"
                      }`}
                    >
                      {sub}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* External Links */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <input
                type="url"
                value={links.github || ""}
                onChange={(e) => setLinks({ ...links, github: e.target.value })}
                placeholder="GitHub URL"
                className="rounded-xl bg-[#F1F5F6] px-3.5 py-2 text-xs focus:bg-white focus:border-[#5C1FD0] border border-transparent focus:outline-none"
              />
              <input
                type="url"
                value={links.linkedin || ""}
                onChange={(e) => setLinks({ ...links, linkedin: e.target.value })}
                placeholder="LinkedIn URL"
                className="rounded-xl bg-[#F1F5F6] px-3.5 py-2 text-xs focus:bg-white focus:border-[#5C1FD0] border border-transparent focus:outline-none"
              />
              <input
                type="url"
                value={links.scholar || ""}
                onChange={(e) => setLinks({ ...links, scholar: e.target.value })}
                placeholder="Google Scholar URL"
                className="rounded-xl bg-[#F1F5F6] px-3.5 py-2 text-xs focus:bg-white focus:border-[#5C1FD0] border border-transparent focus:outline-none"
              />
              <input
                type="url"
                value={links.website || ""}
                onChange={(e) => setLinks({ ...links, website: e.target.value })}
                placeholder="Personal Website / Portfolio"
                className="rounded-xl bg-[#F1F5F6] px-3.5 py-2 text-xs focus:bg-white focus:border-[#5C1FD0] border border-transparent focus:outline-none"
              />
            </div>

            {/* Projects Editor */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-[#252829]">
                  Research & Projects ({projects.length})
                </label>
                <button
                  type="button"
                  onClick={addEmptyProject}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F4F2FF] text-[#5C1FD0] hover:bg-[#BA8CEE]/25 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Project
                </button>
              </div>

              {projects.map((proj, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-[#F1F5F6]/80 border border-slate-200/80 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={proj.category}
                      onChange={(e) => updateProject(idx, { category: e.target.value })}
                      className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#5C1FD0]"
                    >
                      <option value="Research">Research</option>
                      <option value="Project">Project</option>
                      <option value="Publication">Publication</option>
                      <option value="Open Source">Open Source</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => removeProject(idx)}
                      className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      aria-label="Remove project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={proj.title}
                    onChange={(e) => updateProject(idx, { title: e.target.value })}
                    placeholder="Project Title"
                    className="w-full rounded-lg bg-white px-3 py-2 text-xs font-semibold focus:border-[#5C1FD0] border border-slate-200 focus:outline-none"
                  />

                  <textarea
                    rows={2}
                    value={proj.description}
                    onChange={(e) => updateProject(idx, { description: e.target.value })}
                    placeholder="What did you build or discover?"
                    className="w-full rounded-lg bg-white px-3 py-2 text-xs focus:border-[#5C1FD0] border border-slate-200 focus:outline-none"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="url"
                      value={proj.url}
                      onChange={(e) => updateProject(idx, { url: e.target.value })}
                      placeholder="Project / GitHub URL"
                      className="rounded-lg bg-white px-3 py-1.5 text-xs focus:border-[#5C1FD0] border border-slate-200 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={proj.highlight || ""}
                      onChange={(e) => updateProject(idx, { highlight: e.target.value })}
                      placeholder="Highlight (e.g. Science Fair Finalist)"
                      className="rounded-lg bg-white px-3 py-1.5 text-xs focus:border-[#5C1FD0] border border-slate-200 focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Step 4: Per-Field Privacy Controls */}
          <section className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#5C1FD0]" />
              <h2 className="text-base font-bold text-[#252829]">
                3. Per-Field Privacy Controls
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Even when your profile is public, you can hide specific personal fields from your public card and LLM endpoints.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F1F5F6] cursor-pointer text-xs font-medium text-[#252829]">
                <input
                  type="checkbox"
                  checked={hideSchool}
                  onChange={(e) => setHideSchool(e.target.checked)}
                  className="accent-[#5C1FD0] h-4 w-4"
                />
                Hide School Name
              </label>
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F1F5F6] cursor-pointer text-xs font-medium text-[#252829]">
                <input
                  type="checkbox"
                  checked={hideGrade}
                  onChange={(e) => setHideGrade(e.target.checked)}
                  className="accent-[#5C1FD0] h-4 w-4"
                />
                Hide Grade
              </label>
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F1F5F6] cursor-pointer text-xs font-medium text-[#252829]">
                <input
                  type="checkbox"
                  checked={hideEmail}
                  onChange={(e) => setHideEmail(e.target.checked)}
                  className="accent-[#5C1FD0] h-4 w-4"
                />
                Hide Email Address
              </label>
            </div>
          </section>
        </div>

        {/* Right Sticky Column: Live Card Preview */}
        <aside className="lg:sticky lg:top-24 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Live Directory Card Preview
            </span>
            {consentPublic ? (
              <Link
                href={`/students/${slug}`}
                className="text-xs font-semibold text-[#5C1FD0] hover:underline"
              >
                Open Public URL →
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                <Lock className="w-3 h-3" />
                Private
              </span>
            )}
          </div>

          <div className={!consentPublic ? "opacity-80" : ""}>
            <ProfileCard profile={previewProfile} />
          </div>

          <button
            type="button"
            onClick={() => saveProfile()}
            disabled={saving}
            className="w-full py-3 rounded-xl text-sm font-semibold bg-[#5C1FD0] text-white hover:bg-[#2F1AA3] disabled:opacity-60 transition-colors shadow-sm cursor-pointer"
          >
            {saving ? "Saving..." : "Save All Changes"}
          </button>
        </aside>
      </div>
    </div>
  );
}
