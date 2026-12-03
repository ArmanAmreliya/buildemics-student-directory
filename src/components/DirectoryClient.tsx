"use client";

import { useEffect, useMemo, useState } from "react";
import { Award, Filter, Search, Sparkles, X } from "lucide-react";
import type { PublicProfileDTO } from "@/lib/types";
import { semanticSearchProfiles } from "@/lib/semantic-search";
import { ProfileCard } from "./ProfileCard";

const EXAMPLE_QUERIES = [
  "students who did climate research",
  "PyTorch & computer vision",
  "CRISPR bioinformatics",
  "autonomous robotics",
];

export function DirectoryClient({
  initialProfiles,
}: {
  initialProfiles: PublicProfileDTO[];
}) {
  const [query, setQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  useEffect(() => {
    function onGradeSelect(e: Event) {
      const custom = e as CustomEvent<string>;
      setSelectedGrade(custom.detail || "");
    }
    window.addEventListener("buildemics:filter-grade", onGradeSelect);
    return () =>
      window.removeEventListener("buildemics:filter-grade", onGradeSelect);
  }, []);

  const filterOptions = useMemo(() => {
    const subjects = new Set<string>();
    const skills = new Set<string>();
    const grades = new Set<string>();

    for (const p of initialProfiles) {
      p.subjects.forEach((s) => subjects.add(s));
      p.skills.forEach((s) => skills.add(s));
      if (p.grade) grades.add(p.grade);
    }

    return {
      subjects: Array.from(subjects).sort(),
      skills: Array.from(skills).sort(),
      grades: Array.from(grades).sort(),
    };
  }, [initialProfiles]);

  const filteredProfiles = useMemo(() => {
    let list = initialProfiles;

    if (featuredOnly) {
      list = list.filter((p) => p.isBuildemicsResearcher);
    }
    if (selectedSubject) {
      list = list.filter((p) => p.subjects.includes(selectedSubject));
    }
    if (selectedSkill) {
      list = list.filter((p) => p.skills.includes(selectedSkill));
    }
    if (selectedGrade) {
      list = list.filter((p) => p.grade === selectedGrade);
    }
    if (query.trim()) {
      list = semanticSearchProfiles(list, query);
    }

    return list;
  }, [
    initialProfiles,
    featuredOnly,
    selectedSubject,
    selectedSkill,
    selectedGrade,
    query,
  ]);

  const hasActiveFilters = Boolean(
    query || selectedSubject || selectedSkill || selectedGrade || featuredOnly
  );

  function clearAll() {
    setQuery("");
    setSelectedSubject("");
    setSelectedSkill("");
    setSelectedGrade("");
    setFeaturedOnly(false);
  }

  return (
    <div className="space-y-8">
      {/* Search & Filter Card */}
      <div className="rounded-card bg-white p-5 sm:p-6 shadow-hairline space-y-4">
        <div className="relative">
          <Search className="w-5 h-5 text-spark absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Semantic search: "students who did climate research", "PyTorch", "robotics"...'
            className="w-full pl-12 pr-10 py-3.5 rounded-card-sm bg-chalk text-[15px] text-brand-ink placeholder:text-ink-faint focus:bg-white focus:outline-none focus:shadow-[inset_0_0_0_1.5px_#5C1FD0,0_0_0_4px_#F4F2FF] transition-all"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-ink-faint hover:text-brand-ink"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Semantic Query Chips */}
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className="inline-flex items-center gap-1 text-ink-muted font-medium">
            <Sparkles className="w-3.5 h-3.5 text-spark" />
            Try:
          </span>
          {EXAMPLE_QUERIES.map((ex) => (
            <button
              key={ex}
              onClick={() => setQuery(ex)}
              className={`px-3.5 py-1 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                query === ex
                  ? "bg-spark text-white"
                  : "bg-off-white text-spark hover:bg-haze"
              }`}
            >
              {ex}
            </button>
          ))}
        </div>

        {/* Filters Row */}
        <div className="pt-4 border-t border-line-soft2 flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-faint uppercase tracking-wider mr-1">
            <Filter className="w-3.5 h-3.5" />
            Filters
          </span>

          <button
            onClick={() => setFeaturedOnly(!featuredOnly)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13.5px] font-semibold transition-colors cursor-pointer ${
              featuredOnly
                ? "bg-spark text-white"
                : "bg-off-white text-brand-ink hover:bg-haze"
            }`}
          >
            <Award className="w-3.5 h-3.5 text-lilac" />
            Buildemics Researchers
          </button>

          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-4 py-2 rounded-full text-[13.5px] font-medium bg-white shadow-hairline text-brand-ink focus:outline-none cursor-pointer"
          >
            <option value="">All Subjects</option>
            {filterOptions.subjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>

          <select
            value={selectedSkill}
            onChange={(e) => setSelectedSkill(e.target.value)}
            className="px-4 py-2 rounded-full text-[13.5px] font-medium bg-white shadow-hairline text-brand-ink focus:outline-none cursor-pointer"
          >
            <option value="">All Skills</option>
            {filterOptions.skills.map((sk) => (
              <option key={sk} value={sk}>
                {sk}
              </option>
            ))}
          </select>

          <select
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value)}
            className="px-4 py-2 rounded-full text-[13.5px] font-medium bg-white shadow-hairline text-brand-ink focus:outline-none cursor-pointer"
          >
            <option value="">All Grades</option>
            {filterOptions.grades.map((gr) => (
              <option key={gr} value={gr}>
                {gr}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              onClick={clearAll}
              className="ml-auto text-[13.5px] font-semibold text-spark hover:underline cursor-pointer"
            >
              Reset all
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-[15px] text-ink-muted">
        <p>
          Showing <span className="font-semibold text-brand-ink">{filteredProfiles.length}</span>{" "}
          {filteredProfiles.length === 1 ? "student profile" : "student profiles"}
          {query && (
            <span>
              {" "}
              matching <span className="font-semibold text-spark">&ldquo;{query}&rdquo;</span>
            </span>
          )}
        </p>
      </div>

      {/* Grid */}
      {filteredProfiles.length === 0 ? (
        <div className="rounded-card bg-white p-12 shadow-hairline text-center space-y-3">
          <p className="text-[18px] font-semibold text-brand-ink">
            No matching student profiles found
          </p>
          <p className="text-[15px] text-ink-muted max-w-md mx-auto">
            Try a broader semantic query like &ldquo;climate&rdquo;, &ldquo;AI&rdquo;, or &ldquo;robotics&rdquo;, or clear your active filters.
          </p>
          <button
            onClick={clearAll}
            className="mt-2 rounded-full bg-spark px-6 py-2.5 text-[14.5px] font-semibold text-white hover:bg-spark-deep transition-colors cursor-pointer"
          >
            Show all students
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProfiles.map((p) => (
            <ProfileCard key={p.id} profile={p} />
          ))}
        </div>
      )}
    </div>
  );
}
