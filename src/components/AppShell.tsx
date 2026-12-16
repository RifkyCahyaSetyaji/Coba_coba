"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  Command,
  LogOut,
  Menu,
  Search,
  X,
} from "lucide-react";
import { NAV_GROUPS } from "@/lib/modules";
import { ROLE_LABELS } from "@/lib/roles";
import type { SafeUser } from "@/lib/types";
import { DynamicIcon } from "./Icon";

export function AppShell({
  user,
  children,
}: {
  user: SafeUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");

  // Track which sidebar groups are expanded; auto-expand group containing active path
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const g of NAV_GROUPS) {
      const hasActive = g.items.some(
        (item) =>
          item.href === pathname ||
          (item.href !== "/" && pathname.startsWith(item.href))
      );
      initial[g.id] = hasActive || g.id === "overview" || g.id === "ai";
    }
    return initial;
  });

  useEffect(() => {
    setMobileOpen(false);
    setOpenGroups((prev) => {
      const next = { ...prev };
      for (const g of NAV_GROUPS) {
        if (
          g.items.some(
            (item) =>
              item.href === pathname ||
              (item.href !== "/" && pathname.startsWith(item.href))
          )
        ) {
          next[g.id] = true;
        }
      }
      return next;
    });
  }, [pathname]);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const activeBreadcrumb = useMemo(() => {
    for (const g of NAV_GROUPS) {
      const match = g.items.find(
        (item) =>
          item.href === pathname ||
          (item.href !== "/" && pathname.startsWith(item.href))
      );
      if (match) {
        return { group: g.label, page: match.label };
      }
    }
    return { group: "Lab SI ERIMP", page: "Workspace" };
  }, [pathname]);

  const filteredNavItems = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    const flat = NAV_GROUPS.flatMap((g) =>
      g.items.map((item) => ({ ...item, group: g.label }))
    );
    if (!q) return flat;
    return flat.filter(
      (i) =>
        i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
    );
  }, [cmdQuery]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const fullName =
    `${user.firstName} ${user.lastName}`.trim() || user.username;

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Structured Dark Navy Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-72 shrink-0 bg-slate-950 text-slate-200 flex flex-col border-r border-slate-800/80 transition-transform duration-200 ease-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80 shrink-0">
          <Link href="/" className="flex items-center gap-3 min-w-0">
            <img
              src="/images/logo_labsi.jpg"
              alt="Logo Lab SI"
              className="w-9 h-9 rounded-lg object-contain bg-white p-0.5 shrink-0 shadow-sm"
            />
            <div className="min-w-0">
              <div className="text-sm font-bold tracking-tight text-white truncate">
                Lab SI ERIMP
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                Research &amp; Innovation
              </div>
            </div>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Tutup menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Search Trigger */}
        <div className="px-3 pt-3 pb-2 shrink-0">
          <button
            onClick={() => setCmdOpen(true)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800/90 border border-slate-800 text-xs text-slate-400 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-slate-500" />
              <span>Cari modul cepat...</span>
            </span>
            <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-300 border border-slate-700">
              <Command className="w-2.5 h-2.5" />K
            </kbd>
          </button>
        </div>

        {/* Collapsible Navigation Groups */}
        <nav className="flex-1 overflow-y-auto sidebar-scroll px-3 py-2 space-y-1.5">
          {NAV_GROUPS.map((group) => {
            const isOpen = !!openGroups[group.id];
            return (
              <div key={group.id} className="pb-1">
                <button
                  onClick={() => toggleGroup(group.id)}
                  className="w-full flex items-center justify-between px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                >
                  <span>{group.label}</span>
                  {isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                  )}
                </button>
                {isOpen && (
                  <div className="mt-0.5 space-y-0.5">
                    {group.items.map((item) => {
                      const active =
                        item.href === pathname ||
                        (item.href !== "/" &&
                          item.href !== "/enterprise" &&
                          pathname.startsWith(item.href));
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-all ${
                            active
                              ? "bg-blue-600/15 text-blue-400 border-l-2 border-blue-400 rounded-l-none"
                              : "text-slate-300 hover:bg-slate-900 hover:text-white"
                          }`}
                        >
                          <DynamicIcon
                            name={item.iconName}
                            className={`w-4 h-4 shrink-0 ${
                              active ? "text-blue-400" : "text-slate-400"
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="p-3 border-t border-slate-800/80 shrink-0 bg-slate-950/90">
          <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-slate-900/70 border border-slate-800/80">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">
                {fullName}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {ROLE_LABELS[user.role] || user.role}
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Keluar"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 h-16 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
              aria-label="Buka menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline">
                {activeBreadcrumb.group}
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {activeBreadcrumb.page}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setCmdOpen(true)}
              className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-600 transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span>Lompat ke Modul</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-mono text-[10px] text-slate-500">
                ⌘K
              </kbd>
            </button>

            <Link
              href="/enterprise/rag-chatbot"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200/70 text-xs font-semibold transition-colors"
            >
              <DynamicIcon name="Bot" className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tanya RAG</span>
            </Link>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-4 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Command Palette Modal */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-start justify-center pt-[12vh] px-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Ketik nama modul (misal: PPEPP, RKAT, Layanan, SOP, Riset)..."
                className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                onClick={() => setCmdOpen(false)}
                className="text-xs text-slate-400 hover:text-slate-600 px-1.5 py-0.5 rounded border border-slate-200"
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filteredNavItems.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-400">
                  Modul tidak ditemukan.
                </div>
              ) : (
                filteredNavItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      setCmdOpen(false);
                      setCmdQuery("");
                    }}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-100 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-white flex items-center justify-center text-slate-600">
                        <DynamicIcon name={item.iconName} className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-900">
                          {item.label}
                        </div>
                        <div className="text-xs text-slate-500">
                          {item.group}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600" />
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
