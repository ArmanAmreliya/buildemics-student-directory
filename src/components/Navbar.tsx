"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, Menu, ShieldCheck, User, X } from "lucide-react";
import { BuildemicsLogo } from "./BuildemicsLogo";

interface NavUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user ?? null))
      .catch(() => setUser(null));
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50">
      {/* Frosted Glass Nav */}
      <nav className="border-b border-transparent bg-white/70 backdrop-blur-2xl backdrop-saturate-[1.8] supports-[backdrop-filter]:bg-white/60 transition-[background-color,box-shadow,border-color] duration-300">
        <div className="mx-auto flex h-[72px] max-w-shell items-center gap-6 px-[clamp(20px,3.5vw,56px)] xl:grid xl:grid-cols-[1fr_auto_1fr]">
          <Link href="/" aria-label="Buildemics home" className="flex-none no-underline">
            <BuildemicsLogo />
          </Link>

          {/* Center Links */}
          <div className="hidden items-center justify-center gap-0.5 xl:flex">
            <Link
              href="/#directory"
              className="rounded-full px-3.5 py-2.5 text-[15px] font-medium text-brand-ink no-underline transition-colors hover:bg-off-white"
            >
              Directory
            </Link>
            <Link
              href="/#featured"
              className="rounded-full px-3.5 py-2.5 text-[15px] font-medium text-brand-ink no-underline transition-colors hover:bg-off-white"
            >
              Featured Researchers
            </Link>
            <Link
              href="/#how-it-works"
              className="rounded-full px-3.5 py-2.5 text-[15px] font-medium text-brand-ink no-underline transition-colors hover:bg-off-white"
            >
              How it works
            </Link>
            <a
              href="/llms.txt"
              className="rounded-full px-3.5 py-2.5 text-[15px] font-medium text-brand-ink no-underline transition-colors hover:bg-off-white"
            >
              llms.txt
            </a>
          </div>

          {/* Right Actions */}
          <div className="ml-auto flex flex-none items-center justify-end gap-2 xl:ml-0">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="hidden whitespace-nowrap rounded-full px-4 py-[11px] text-[15px] font-semibold text-spark no-underline shadow-[inset_0_0_0_1.5px_#5C1FD0] transition-colors hover:bg-off-white sm:inline-flex items-center gap-1.5"
                >
                  <User className="w-4 h-4" />
                  My Profile
                </Link>
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className="hidden whitespace-nowrap rounded-full px-3.5 py-[11px] text-[15px] font-semibold text-brand-ink no-underline transition-colors hover:text-spark sm:inline-flex items-center gap-1.5"
                  >
                    <ShieldCheck className="w-4 h-4 text-spark" />
                    Admin
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-3.5 py-[11px] text-[15px] font-semibold text-ink-muted hover:text-red-600 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden whitespace-nowrap rounded-full px-3.5 py-[11px] text-[15px] font-semibold text-brand-ink no-underline transition-colors hover:text-spark sm:inline-block"
                >
                  Log in
                </Link>
                <Link
                  href="/dashboard"
                  className="whitespace-nowrap rounded-full bg-spark px-[22px] py-3 text-[15px] font-semibold text-white no-underline transition-colors hover:bg-spark-deep"
                >
                  Create profile
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Open menu"
              className="flex items-center gap-2 rounded-full bg-off-white px-4 py-[11px] text-[15px] font-semibold text-brand-ink xl:hidden"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span className="hidden sm:inline">Menu</span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="xl:hidden border-t border-line-soft2 bg-white px-5 py-4 space-y-2">
            <Link
              href="/#directory"
              onClick={() => setMobileOpen(false)}
              className="block rounded-full px-4 py-2.5 text-[15px] font-medium text-brand-ink hover:bg-off-white"
            >
              Directory
            </Link>
            <Link
              href="/#featured"
              onClick={() => setMobileOpen(false)}
              className="block rounded-full px-4 py-2.5 text-[15px] font-medium text-brand-ink hover:bg-off-white"
            >
              Featured Researchers
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="block rounded-full px-4 py-2.5 text-[15px] font-medium text-brand-ink hover:bg-off-white"
            >
              How it works
            </Link>
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-full px-4 py-2.5 text-[15px] font-semibold text-spark bg-off-white"
                >
                  My Profile Studio
                </Link>
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-full px-4 py-2.5 text-[15px] font-medium text-brand-ink hover:bg-off-white"
                  >
                    Admin Panel
                  </Link>
                )}
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-left rounded-full px-4 py-2.5 text-[15px] font-medium text-red-600 hover:bg-red-50"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="block rounded-full px-4 py-2.5 text-[15px] font-semibold text-white bg-spark text-center"
              >
                Log in / Sign up
              </Link>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
