import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="w-full rounded-[22px] bg-white p-8 sm:p-10 shadow-[0_0_0_1px_#e4e4ea] space-y-5">
        <span className="inline-block rounded-full bg-[#F4F2FF] px-3.5 py-1 text-[13px] font-semibold text-[#5C1FD0]">
          404 · Page Not Found
        </span>
        <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.03em] text-[#252829]">
          We couldn&apos;t find that{" "}
          <em className="font-accent not-italic text-[#5C1FD0]">page.</em>
        </h1>
        <p className="text-[15px] text-[#55575F] leading-relaxed">
          The page or student profile you requested may have been moved, set to private, or hasn&apos;t been published yet.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#5C1FD0] px-6 text-[14.5px] font-semibold text-white hover:bg-[#4A14B8] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Browse Directory
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center rounded-full bg-[#F4F2FF] px-6 text-[14.5px] font-semibold text-[#5C1FD0] hover:bg-[#DCCBFA] transition-colors"
          >
            Profile Studio
          </Link>
        </div>
      </div>
    </div>
  );
}
