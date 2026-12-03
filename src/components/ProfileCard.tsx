import Link from "next/link";
import { ArrowUpRight, FolderGit2, GraduationCap, MapPin, Sparkles } from "lucide-react";
import type { PublicProfileDTO } from "@/lib/types";
import { ResearcherBadge } from "./ResearcherBadge";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function ProfileCard({ profile }: { profile: PublicProfileDTO }) {
  const topProject = profile.projects[0];
  const metaParts = [profile.grade, profile.school].filter(Boolean);

  return (
    <Link
      href={`/students/${profile.slug}`}
      className={`group flex flex-col justify-between rounded-[22px] bg-white p-6 transition-all duration-200 hover:-translate-y-1 ${
        profile.isBuildemicsResearcher
          ? "border-2 border-[#5C1FD0]/30 hover:border-[#5C1FD0] shadow-[0_10px_28px_-18px_rgba(92,31,208,0.28)]"
          : "border border-[#E4E4EA] hover:border-[#BA8CEE] shadow-[0_6px_20px_-16px_rgba(37,40,41,0.18)]"
      }`}
    >
      <div>
        {/* Top Row: Solid Avatar + Name & Meta */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`h-12 w-12 shrink-0 rounded-full flex items-center justify-center font-semibold text-sm tracking-tight ${
                profile.isBuildemicsResearcher
                  ? "bg-[#5C1FD0] text-white"
                  : "bg-[#F4F2FF] text-[#5C1FD0] border border-[#DCCBFA]"
              }`}
            >
              {getInitials(profile.name)}
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-[#252829] text-[18px] leading-snug truncate group-hover:text-[#5C1FD0] transition-colors">
                {profile.name}
              </h3>
              {metaParts.length > 0 && (
                <p className="text-[13px] text-[#77798A] flex items-center gap-1 truncate mt-0.5">
                  <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{metaParts.join(" · ")}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Badge, Location & Semantic Match Row */}
        {(profile.isBuildemicsResearcher || profile.location || profile.matchReason) && (
          <div className="flex flex-wrap items-center gap-1.5 mt-3.5">
            {profile.isBuildemicsResearcher && <ResearcherBadge size="sm" />}
            {profile.location && (
              <span className="inline-flex items-center gap-1 text-[11.5px] text-[#55575F] bg-[#F1F5F6] px-2.5 py-0.5 rounded-full">
                <MapPin className="w-3 h-3 text-[#77798A]" />
                {profile.location}
              </span>
            )}
            {profile.matchReason && (
              <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#5C1FD0] bg-[#F4F2FF] px-2.5 py-0.5 rounded-full">
                <Sparkles className="w-3 h-3" />
                {profile.matchReason}
              </span>
            )}
          </div>
        )}

        {/* Headline */}
        <p className="mt-3.5 text-[15px] text-[#44464D] font-medium leading-[23px] line-clamp-2">
          {profile.headline || "Student Researcher & Builder"}
        </p>

        {/* Top Project Preview (Solid Lavender Tint) */}
        {topProject && (
          <div className="mt-4 rounded-[14px] bg-[#F4F2FF] border border-[#E6DFFC] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold uppercase tracking-wider text-[#5C1FD0]">
                <FolderGit2 className="w-3.5 h-3.5" />
                {topProject.category}
              </span>
              {profile.projects.length > 1 && (
                <span className="text-[11.5px] text-[#77798A] font-medium">
                  +{profile.projects.length - 1} more
                </span>
              )}
            </div>
            <p className="mt-1 text-[14px] font-semibold text-[#252829] line-clamp-1">
              {topProject.title}
            </p>
            <p className="mt-0.5 text-[13px] text-[#55575F] line-clamp-2 leading-5">
              {topProject.description}
            </p>
          </div>
        )}
      </div>

      {/* Solid Skill Pills & Footer */}
      <div className="mt-5 pt-4 border-t border-[#E4E4EA] flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5 min-w-0">
          {profile.skills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-[#F1F5F6] text-[#44464D]"
            >
              {skill}
            </span>
          ))}
          {profile.skills.length > 3 && (
            <span className="px-1.5 py-0.5 text-[12px] font-medium text-[#77798A]">
              +{profile.skills.length - 3}
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-[#5C1FD0] shrink-0 group-hover:translate-x-0.5 transition-transform">
          Open
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </div>
    </Link>
  );
}
