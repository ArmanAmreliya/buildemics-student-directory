"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Navbar } from "./Navbar";
import { BuildemicsLogo } from "./BuildemicsLogo";

export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPortal =
    pathname.startsWith("/dashboard") || pathname.startsWith("/admin");

  if (isPortal) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-chalk text-[17px] leading-[1.6] text-brand-ink">
        {children}
      </main>
      <footer className="bg-brand-ink text-white">
        <div className="mx-auto max-w-shell px-[clamp(20px,3.5vw,56px)] pb-10 pt-[72px]">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,150px),1fr))] gap-10">
            <div className="min-w-0 sm:col-span-2">
              <BuildemicsLogo light />
              <p className="mt-2.5 text-[14px] text-night-muted">
                A Passionett company
              </p>
              <p className="mt-6 max-w-[340px] text-[16px] leading-[26px] text-night-text">
                Ten weeks with a working PhD researcher, for students who want to
                know what a field is really like — and showcase what they built.
              </p>
              <div className="mt-6 flex flex-wrap gap-4 text-[14px]">
                <a
                  href="https://www.buildemics.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lilac no-underline transition-colors hover:text-white"
                >
                  buildemics.com
                </a>
                <a
                  href="/llms.txt"
                  className="text-lilac no-underline transition-colors hover:text-white"
                >
                  llms.txt
                </a>
                <a
                  href="/llms-full.txt"
                  className="text-lilac no-underline transition-colors hover:text-white"
                >
                  llms-full.txt
                </a>
                <a
                  href="/sitemap.xml"
                  className="text-lilac no-underline transition-colors hover:text-white"
                >
                  sitemap.xml
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-3 text-[15px]">
              <p className="mb-1 text-[14px] text-night-muted">Directory</p>
              <Link href="/#directory" className="text-white no-underline transition-colors hover:text-lilac">
                Browse Students
              </Link>
              <Link href="/#featured" className="text-white no-underline transition-colors hover:text-lilac">
                Featured Researchers
              </Link>
              <Link href="/dashboard" className="text-white no-underline transition-colors hover:text-lilac">
                Build Your Card
              </Link>
            </div>

            <div className="flex flex-col gap-3 text-[15px]">
              <p className="mb-1 text-[14px] text-night-muted">AI &amp; Indexing</p>
              <a href="/llms.txt" className="text-white no-underline transition-colors hover:text-lilac">
                llms.txt Index
              </a>
              <a href="/llms-full.txt" className="text-white no-underline transition-colors hover:text-lilac">
                Full Markdown Dossiers
              </a>
              <a href="/sitemap.xml" className="text-white no-underline transition-colors hover:text-lilac">
                XML Sitemap
              </a>
              <a href="/robots.txt" className="text-white no-underline transition-colors hover:text-lilac">
                Robots Policy
              </a>
            </div>

            <div className="flex flex-col gap-3 text-[15px]">
              <p className="mb-1 text-[14px] text-night-muted">Account</p>
              <Link href="/login" className="text-white no-underline transition-colors hover:text-lilac">
                Student Sign In
              </Link>
              <Link href="/dashboard" className="text-white no-underline transition-colors hover:text-lilac">
                Consent &amp; Privacy
              </Link>
              <Link href="/admin" className="text-white no-underline transition-colors hover:text-lilac">
                Admin Panel
              </Link>
            </div>
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/10 pt-6 text-[14px] text-night-muted">
            <span>© 2026 Buildemics. Student Public Directory.</span>
            <span>Schema.org Person JSON-LD · LLM-Indexable</span>
          </div>
        </div>
      </footer>
    </>
  );
}
