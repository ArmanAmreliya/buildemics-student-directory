import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";

export default function StudentProfileNotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="w-full rounded-[22px] bg-white p-8 sm:p-10 shadow-[0_0_0_1px_#e4e4ea] space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F4F2FF] text-[#5C1FD0]">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="text-[26px] sm:text-[32px] font-semibold tracking-[-0.03em] text-[#252829]">
          Profile is private or unavailable
        </h1>
        <p className="text-[15px] text-[#55575F] leading-relaxed">
          This student profile is either not published yet or the student has turned off public directory consent.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/#directory"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#5C1FD0] px-6 text-[14.5px] font-semibold text-white hover:bg-[#4A14B8] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Explore Public Directory
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center rounded-full bg-[#F4F2FF] px-6 text-[14.5px] font-semibold text-[#5C1FD0] hover:bg-[#DCCBFA] transition-colors"
          >
            Open My Profile
          </Link>
        </div>
      </div>
    </div>
  );
}
