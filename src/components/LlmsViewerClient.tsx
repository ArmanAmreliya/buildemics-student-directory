"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bot, Check, Copy, ExternalLink } from "lucide-react";

export function LlmsViewerClient({
  llmsTxt,
  llmsFullTxt,
  initialTab = "summary",
}: {
  llmsTxt: string;
  llmsFullTxt: string;
  initialTab?: "summary" | "full";
}) {
  const [tab, setTab] = useState<"summary" | "full">(initialTab);
  const [copied, setCopied] = useState(false);

  const activeText = tab === "summary" ? llmsTxt : llmsFullTxt;
  const rawHref = tab === "summary" ? "/llms.txt?raw=1" : "/llms-full.txt?raw=1";

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(activeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1160px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#5C1FD0] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to directory
        </Link>
      </div>

      {/* Header Card */}
      <section className="rounded-[22px] bg-white p-6 sm:p-8 shadow-[0_0_0_1px_#e4e4ea] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F2FF] px-3 py-1 text-[12.5px] font-semibold text-[#5C1FD0]">
              <Bot className="w-3.5 h-3.5" />
              LLM-Indexable Directory Feed
            </span>
            <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.03em] text-[#252829]">
              AI Search &amp;{" "}
              <em className="font-accent not-italic text-[#5C1FD0]">
                llms.txt
              </em>{" "}
              Index
            </h1>
            <p className="text-[15px] text-[#55575F] max-w-2xl">
              Machine-readable Markdown index served to ChatGPT, Perplexity, Claude, and Google AI crawlers. Only consented public student profiles appear here.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#5C1FD0] px-5 text-[14.5px] font-semibold text-white hover:bg-[#4A14B8] transition-colors shadow-raised cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Text
                </>
              )}
            </button>

            <a
              href={rawHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-5 text-[14.5px] font-semibold text-[#5C1FD0] shadow-[inset_0_0_0_1.5px_#5C1FD0] hover:bg-[#F4F2FF] transition-colors"
            >
              Raw .txt
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Pill Switcher */}
        <div className="inline-flex gap-1 rounded-full bg-[#F1F5F6] p-1">
          <button
            type="button"
            onClick={() => setTab("summary")}
            className={`rounded-full px-5 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
              tab === "summary"
                ? "bg-[#5C1FD0] text-white"
                : "text-[#44464D] hover:text-[#252829]"
            }`}
          >
            llms.txt (Index)
          </button>
          <button
            type="button"
            onClick={() => setTab("full")}
            className={`rounded-full px-5 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
              tab === "full"
                ? "bg-[#5C1FD0] text-white"
                : "text-[#44464D] hover:text-[#252829]"
            }`}
          >
            llms-full.txt (Full Dossiers)
          </button>
        </div>

        {/* Clean Code/Markdown Surface */}
        <div className="rounded-[16px] bg-[#1E1A30] p-5 sm:p-6 text-[#F4F2FF] shadow-hairline-dark overflow-x-auto">
          <pre className="font-mono text-[13px] leading-[1.7] whitespace-pre-wrap break-words m-0">
            {activeText}
          </pre>
        </div>
      </section>
    </div>
  );
}
