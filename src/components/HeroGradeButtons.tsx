"use client";

import { useState } from "react";

const GRADES = [
  { label: "All", value: "" },
  { label: "10", value: "Grade 10" },
  { label: "11", value: "Grade 11" },
  { label: "12", value: "Grade 12" },
];

export function HeroGradeButtons() {
  const [active, setActive] = useState("");

  function pickGrade(value: string) {
    setActive(value);
    window.dispatchEvent(
      new CustomEvent("buildemics:filter-grade", { detail: value })
    );
    const el = document.getElementById("directory");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="mt-7 max-w-[520px]">
      <p className="text-[14px] font-medium text-ink-body">
        Filter directory by grade
      </p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {GRADES.map((g) => {
          const isSelected = active === g.value;
          return (
            <button
              key={g.label}
              type="button"
              onClick={() => pickGrade(g.value)}
              aria-pressed={isSelected}
              className={`tnum h-11 min-w-12 px-4 rounded-full text-[15px] font-semibold transition-colors cursor-pointer ${
                isSelected
                  ? "bg-spark text-white shadow-raised"
                  : "bg-white text-brand-ink shadow-[inset_0_0_0_1px_#DCCBFA] hover:bg-off-white"
              }`}
            >
              {g.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
