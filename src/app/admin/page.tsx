"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, Check, ExternalLink, ShieldCheck } from "lucide-react";
import { PortalSidebar } from "@/components/PortalSidebar";

interface AdminProfileRow {
  id: string;
  slug: string;
  name: string;
  email: string;
  school: string;
  grade: string;
  consentPublic: boolean;
  isBuildemicsResearcher: boolean;
  mentorNote: string;
  projectCount: number;
}

export default function AdminPage() {
  const [profiles, setProfiles] = useState<AdminProfileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/feature")
      .then(async (r) => {
        if (!r.ok) {
          throw new Error("Admin access required. Sign in as Demo Admin.");
        }
        return r.json();
      })
      .then((d) => {
        setProfiles(d.profiles ?? []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  async function toggleResearcher(row: AdminProfileRow) {
    setSavingId(row.id);
    const nextVal = !row.isBuildemicsResearcher;
    const res = await fetch("/api/admin/feature", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profileId: row.id,
        isBuildemicsResearcher: nextVal,
        mentorNote: row.mentorNote,
      }),
    });
    if (res.ok) {
      setProfiles((prev) =>
        prev.map((p) =>
          p.id === row.id ? { ...p, isBuildemicsResearcher: nextVal } : p
        )
      );
    }
    setSavingId(null);
  }

  async function saveMentorNote(row: AdminProfileRow) {
    setSavingId(row.id);
    await fetch("/api/admin/feature", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profileId: row.id,
        isBuildemicsResearcher: row.isBuildemicsResearcher,
        mentorNote: row.mentorNote,
      }),
    });
    setSavingId(null);
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        Loading admin panel...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-8 space-y-3">
          <ShieldCheck className="w-8 h-8 text-[#5C1FD0] mx-auto" />
          <h1 className="text-lg font-bold text-[#252829]">Admin Access Required</h1>
          <p className="text-sm text-slate-500">{error}</p>
          <Link
            href="/login"
            className="inline-block px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#5C1FD0] text-white"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <PortalSidebar userName="Buildemics Admin" userRole="admin">
      <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#252829] flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#5C1FD0]" />
            Buildemics Researcher Admin
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Grant or revoke the featured &ldquo;Buildemics Researcher&rdquo; badge for students who completed a research programme.
          </p>
        </div>
        <Link
          href="/"
          className="text-sm font-semibold text-[#5C1FD0] hover:underline"
        >
          View Public Directory →
        </Link>
      </div>

      <div className="space-y-3">
        {profiles.map((row) => (
          <div
            key={row.id}
            className={`rounded-2xl bg-white border p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              row.isBuildemicsResearcher
                ? "border-[#5C1FD0]/30 bg-[#F4F2FF]/20"
                : "border-slate-200"
            }`}
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-[#252829]">{row.name}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    row.consentPublic
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {row.consentPublic ? "Public" : "Private Draft"}
                </span>
                {row.consentPublic && (
                  <Link
                    href={`/students/${row.slug}`}
                    className="inline-flex items-center gap-1 text-xs text-[#5C1FD0] hover:underline"
                  >
                    /students/{row.slug}
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
              </div>
              <p className="text-xs text-slate-500">
                {row.email} {row.school ? `· ${row.school}` : ""}{" "}
                {row.grade ? `· ${row.grade}` : ""} · {row.projectCount} projects
              </p>
              <div className="flex items-center gap-2 pt-1.5">
                <input
                  type="text"
                  value={row.mentorNote}
                  onChange={(e) =>
                    setProfiles((prev) =>
                      prev.map((p) =>
                        p.id === row.id ? { ...p, mentorNote: e.target.value } : p
                      )
                    )
                  }
                  placeholder="Optional mentor note (e.g. Summer 2026 Cohort · Dr. Rao)"
                  className="w-full md:w-80 px-3 py-1.5 rounded-lg bg-[#F1F5F6] text-xs text-[#252829] focus:bg-white focus:border-[#5C1FD0] border border-transparent focus:outline-none"
                />
                <button
                  onClick={() => saveMentorNote(row)}
                  disabled={savingId === row.id}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-[#252829] cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <button
              onClick={() => toggleResearcher(row)}
              disabled={savingId === row.id}
              className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                row.isBuildemicsResearcher
                  ? "bg-[#5C1FD0] text-white shadow-xs"
                  : "bg-[#F4F2FF] text-[#5C1FD0] border border-[#BA8CEE]/40 hover:border-[#5C1FD0]"
              }`}
            >
              <Award className="w-4 h-4" />
              {row.isBuildemicsResearcher
                ? "Buildemics Researcher ✓"
                : "Grant Researcher Badge"}
            </button>
          </div>
        ))}
      </div>
      </div>
    </PortalSidebar>
  );
}
