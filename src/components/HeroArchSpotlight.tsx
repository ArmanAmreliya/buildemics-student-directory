"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Award } from "lucide-react";
import type { PublicProfileDTO } from "@/lib/types";

const STUDENT_PORTRAITS: Record<string, string> = {
  "aarav-sharma":
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=720&q=85",
  "meera-iyer":
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=720&q=85",
  "rohan-kulkarni":
    "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=720&q=85",
  "ananya-desai":
    "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=720&q=85",
};

const FALLBACK_PORTRAITS = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=720&q=85",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=720&q=85",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=720&q=85",
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=720&q=85",
];

export function HeroArchSpotlight({
  researchers,
}: {
  researchers: PublicProfileDTO[];
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [failedSlugs, setFailedSlugs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (researchers.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % researchers.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [researchers.length]);

  if (researchers.length === 0) return null;
  const current = researchers[activeIdx] ?? researchers[0];

  return (
    <div className="relative flex items-end justify-center self-stretch lg:col-start-2 lg:row-span-3 lg:row-start-2">
      <div className="relative aspect-[500/625] h-[min(42svh,320px)] max-w-full [container-type:inline-size] sm:h-[min(52svh,440px)] lg:aspect-auto lg:h-full lg:min-h-[380px] lg:w-full">
        {/* Soft lilac halo */}
        <div className="absolute left-1/2 top-[44%] aspect-square w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(186,140,238,.6)_0%,transparent_68%)]" />
        {/* Concentric Arch Borders */}
        <div
          aria-hidden="true"
          className="absolute inset-x-[6%] bottom-0 top-[6.3cqw] rounded-[999px_999px_0_0] border border-b-0 border-spark/20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-[0.8%] bottom-0 top-[1.1cqw] rounded-[999px_999px_0_0] border border-b-0 border-spark/10"
        />

        {/* Inner Arch Surface with Student Portraits */}
        <div className="absolute inset-x-[12%] bottom-0 top-[12.3cqw] overflow-hidden rounded-[999px_999px_0_0] bg-[#2F1AA3] shadow-[0_30px_70px_-30px_rgba(47,26,163,.55)]">
          {researchers.map((r, i) => {
            const src =
              STUDENT_PORTRAITS[r.slug] ||
              FALLBACK_PORTRAITS[i % FALLBACK_PORTRAITS.length];
            const isCurrent = i === activeIdx;
            const initials = r.name
              .trim()
              .split(/\s+/)
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <div
                key={r.id}
                className="absolute inset-0 transition-[opacity,transform] duration-700 ease-out"
                style={{
                  opacity: isCurrent ? 1 : 0,
                  transform: isCurrent ? "scale(1)" : "scale(1.05)",
                }}
              >
                {!failedSlugs[r.slug] ? (
                  <img
                    src={src}
                    alt={`${r.name}, Buildemics Student Researcher`}
                    onError={() =>
                      setFailedSlugs((prev) => ({ ...prev, [r.slug]: true }))
                    }
                    className="h-full w-full object-cover object-[center_20%]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#2F1AA3] text-4xl font-bold text-white">
                    {initials}
                  </div>
                )}
              </div>
            );
          })}

          {/* Subtle dark bottom scrim for contrast */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#17123A]/70 to-transparent" />
        </div>

        {/* Floating White Spotlight Card */}
        <div className="absolute bottom-[10%] left-0 min-w-[260px] max-w-[86%] rounded-[18px] bg-white px-5 pb-3.5 pt-4 shadow-[0_20px_50px_-18px_rgba(47,26,163,.4)]">
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#5C1FD0] px-2 py-0.5 text-[10.5px] font-semibold text-white">
                  <Award className="w-3 h-3 text-[#BA8CEE]" />
                  Researcher
                </span>
              </div>
              <p className="mt-1.5 text-[16px] font-semibold text-brand-ink truncate">
                {current.name}
              </p>
              <p className="mt-0.5 text-[13px] text-ink-faint truncate">
                {[current.grade, current.subjects[0]].filter(Boolean).join(" · ")}
              </p>
            </div>
            <Link
              href={`/students/${current.slug}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F4F2FF] text-[#5C1FD0] hover:bg-[#5C1FD0] hover:text-white transition-colors shrink-0"
              aria-label={`View ${current.name}'s profile`}
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="mt-3 flex gap-1">
            {researchers.map((r, i) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveIdx(i)}
                aria-label={`Show ${r.name}`}
                className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                  i === activeIdx ? "w-7 bg-[#5C1FD0]" : "w-2.5 bg-[#DCCBFA]"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
