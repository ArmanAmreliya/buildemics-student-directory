"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  ExternalLink,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { BuildemicsLogo } from "./BuildemicsLogo";

interface PortalSidebarProps {
  userName: string;
  userRole: string;
  grade?: string;
  publicSlug?: string | null;
  children: React.ReactNode;
}

export function PortalSidebar({
  userName,
  userRole,
  grade,
  publicSlug,
  children,
}: PortalSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [liveSlug, setLiveSlug] = useState<string | null>(publicSlug ?? null);

  useEffect(() => {
    setLiveSlug(publicSlug ?? null);
  }, [publicSlug]);

  useEffect(() => {
    function onConsentChanged(e: Event) {
      const detail = (e as CustomEvent<{ slug: string | null }>).detail;
      setLiveSlug(detail?.slug ?? null);
    }
    window.addEventListener("buildemics:consent-changed", onConsentChanged);
    return () =>
      window.removeEventListener("buildemics:consent-changed", onConsentChanged);
  }, []);

  const initials = userName
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const navItems = [
    {
      label: "Public Directory",
      href: "/",
      icon: Compass,
      active: pathname === "/",
    },
    {
      label: "Profile Studio",
      href: "/dashboard",
      icon: User,
      active: pathname === "/dashboard",
    },
    ...(liveSlug
      ? [
          {
            label: "My Public Card",
            href: `/students/${liveSlug}`,
            icon: ExternalLink,
            active: pathname === `/students/${liveSlug}`,
          },
        ]
      : []),
    ...(userRole === "admin"
      ? [
          {
            label: "Admin Panel",
            href: "/admin",
            icon: ShieldCheck,
            active: pathname === "/admin",
          },
        ]
      : []),
  ];

  const sidebarContent = (
    <>
      <div className="flex min-w-0 items-center gap-2.5 px-2 pb-[26px] pt-1">
        <Link href="/" className="no-underline">
          <BuildemicsLogo />
        </Link>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <nav className="flex flex-col gap-1" aria-label="Dashboard">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex min-h-11 w-full items-center gap-3 rounded-[11px] px-[13px] py-2.5 text-left text-[14.5px] font-semibold transition ${
                  item.active
                    ? "bg-[#F4F2FF] text-[#5C1FD0]"
                    : "text-[#4A4568] hover:bg-[#F4F2FF]"
                }`}
              >
                <Icon className="w-[19px] h-[19px] shrink-0" />
                <span className="flex-1">{item.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-11 w-full items-center gap-3 rounded-[11px] px-[13px] py-2.5 text-left text-[14.5px] font-semibold text-[#4A4568] transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
          >
            <LogOut className="w-[19px] h-[19px] shrink-0" />
            <span className="flex-1">Sign out</span>
          </button>
        </nav>
      </div>

      <div className="pt-4 space-y-3">
        <div className="rounded-[14px] bg-[#F4F2FF] p-4">
          <div className="text-[14px] font-semibold text-[#252829]">
            Questions about Buildemics?
          </div>
          <p className="mt-1 text-[13px] leading-[1.45] text-[#55575F]">
            Explore our LLM-indexable directory or talk with our team.
          </p>
          <a
            href="/llms.txt"
            className="mt-3 inline-flex min-h-9 items-center rounded-full bg-[#5C1FD0] px-4 text-[13px] font-semibold text-white hover:bg-[#4A14B8] transition-colors"
          >
            View llms.txt
          </a>
        </div>

        <Link
          href="/dashboard"
          className="flex min-w-0 items-center gap-2.5 rounded-[13px] border border-[#EEE9FF] bg-[#F4F2FF] p-2.5"
        >
          <div className="flex size-[38px] flex-none items-center justify-center rounded-[11px] bg-[#5C1FD0] text-sm font-bold text-white">
            {initials || "S"}
          </div>
          <div className="min-w-0">
            <div className="truncate text-[13.5px] font-bold text-[#252829]">
              {userName}
            </div>
            <div className="truncate text-xs text-[#77798A]">
              {grade ? `${grade} · ` : ""}
              {userRole === "admin" ? "Admin" : "Student"}
            </div>
          </div>
        </Link>
      </div>
    </>
  );

  return (
    <div className="flex min-h-dvh bg-[#F1F5F6] text-[#252829]">
      {/* Desktop Left Sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-[246px] flex-none flex-col overflow-hidden border-r border-[#EEE9FA] bg-white px-4 py-6 lg:flex">
        {sidebarContent}
      </aside>

      {/* Mobile Top Bar + Drawer */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-[#EEE9FA] bg-white px-4 lg:hidden">
          <Link href="/" className="no-underline">
            <BuildemicsLogo />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-full bg-[#F4F2FF] p-2.5 text-[#5C1FD0]"
            aria-label="Toggle sidebar"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-b border-[#EEE9FA] bg-white px-4 py-4 lg:hidden">
            {sidebarContent}
          </div>
        )}

        <main className="min-w-0 flex-1 px-4 pb-16 pt-5 sm:px-6 lg:px-10 lg:pb-20 lg:pt-[34px]">
          <div className="mx-auto w-full min-w-0 max-w-[1160px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
