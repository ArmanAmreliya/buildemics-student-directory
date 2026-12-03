import { Award } from "lucide-react";

export function ResearcherBadge({ size = "sm" }: { size?: "sm" | "md" }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold tracking-tight bg-[#5C1FD0] text-white ${
        size === "md" ? "px-3.5 py-1 text-xs" : "px-2.5 py-0.5 text-[11px]"
      }`}
    >
      <Award className={size === "md" ? "w-3.5 h-3.5 text-[#BA8CEE]" : "w-3 h-3 text-[#BA8CEE]"} />
      Buildemics Researcher
    </span>
  );
}
