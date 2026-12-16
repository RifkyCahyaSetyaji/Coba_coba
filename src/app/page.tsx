import Link from "next/link";
import { ArrowUpRight, Bot, Share2, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DynamicIcon } from "@/components/Icon";
import { StatusBadge } from "@/components/StatusBadge";
import { requireUser } from "@/lib/server-auth";
import { getDb, getMemberName } from "@/lib/store";
import { MODULES } from "@/lib/modules";

export const dynamic = "force-dynamic";

function formatRp(val: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(val);
}

export default async function DashboardPage() {
  const user = await requireUser();
  const db = getDb();

  const totalBudget = db.workPlans.reduce((s, w) => s + w.budget, 0);
  const totalRealization = db.workPlans.reduce((s, w) => s + w.realization, 0);
  const absorption = totalBudget > 0 ? Math.round((totalRealization / totalBudget) * 100) : 0;

  const avgSatisfaction =
    db.satisfactionSurveys.length > 0
      ? (
          db.satisfactionSurveys.reduce((s, x) => s + x.score, 0) /
          db.satisfactionSurveys.length
        ).toFixed(2)
      : "0.00";

  const stats = [
    {
      label: "Anggota Aktif",
      value: db.members.filter((m) => m.status === "ACTIVE").length,
      sub: `${db.researchGroups.length} kelompok riset`,
      href: "/modules/members",
      tone: "text-blue-600",
    },
    {
      label: "Penelitian & Pengabdian",
      value: db.researchProjects.length + db.serviceProjects.length,
      sub: `${db.publications.length} publikasi tercatat`,
      href: "/modules/research",
      tone: "text-violet-600",
    },
    {
      label: "Layanan Profesional",
      value: db.professionalServices.length,
      sub: `${db.partners.length} mitra • ${db.agreements.filter((a) => a.status === "ACTIVE").length} MoU aktif`,
      href: "/modules/professional-services",
      tone: "text-teal-600",
    },
    {
      label: "Serapan RKAT",
      value: `${absorption}%`,
      sub: `${formatRp(totalRealization)} / ${formatRp(totalBudget)}`,
      href: "/modules/workplans",
      tone: "text-emerald-600",
    },
    {
      label: "Skor Kepuasan",
      value: `${avgSatisfaction} / 5`,
      sub: `${db.qualityCycles.length} siklus PPEPP • ${db.sops.length} SOP`,
      href: "/modules/satisfaction-surveys",
      tone: "text-amber-600",
    },
    {
      label: "Praktikum & Talenta",
      value: db.practicums.length + db.talentPrograms.length,
      sub: `${db.assets.length} aset lab terdaftar`,
      href: "/modules/practicums",
      tone: "text-slate-900",
    },
  ];

  const featuredModules = [
    MODULES.find((m) => m.slug === "professional-services")!,
    MODULES.find((m) => m.slug === "research")!,
    MODULES.find((m) => m.slug === "quality-cycles")!,
    MODULES.find((m) => m.slug === "workplans")!,
    MODULES.find((m) => m.slug === "sops")!,
    MODULES.find((m) => m.slug === "practicums")!,
    MODULES.find((m) => m.slug === "head-approvals")!,
    MODULES.find((m) => m.slug === "partners")!,
  ].filter(Boolean);

  return (
    <AppShell user={user}>
      <div className="space-y-8">
        {/* Hero Executive Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-6 lg:p-8 shadow-lg">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(37,99,235,0.35),transparent_45%),radial-gradient(circle_at_15%_90%,rgba(13,148,136,0.28),transparent_40%)]" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-blue-200 mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Enterprise Research &amp; Innovation Management Platform</span>
              </div>
              <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">
                Selamat datang, {user.firstName || user.username}
              </h1>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                Pantau portofolio riset, layanan profesional, siklus mutu PPEPP,
                serapan RKAT, praktikum, serta jelajahi relasi data melalui
                Knowledge Graph &amp; Chatbot RAG internal.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/enterprise/knowledge-graph"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-sm font-semibold transition-colors"
              >
                <Share2 className="w-4 h-4 text-blue-600" />
                <span>Knowledge Graph</span>
              </Link>
              <Link
                href="/enterprise/rag-chatbot"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-sm font-semibold transition-colors"
              >
                <Bot className="w-4 h-4" />
                <span>Chatbot RAG</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 6 Core Portfolio Metrics */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.map((s) => (
            <Link
              key={s.label}
              href={s.href}
              className="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {s.label}
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 transition-colors" />
              </div>
              <div className={`text-3xl font-bold mt-2 tabular-nums ${s.tone}`}>
                {s.value}
              </div>
              <div className="text-xs text-slate-500 mt-1.5">{s.sub}</div>
            </Link>
          ))}
        </section>

        {/* KPI Progress + Recent Approvals */}
        <section className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* KPI Capaian */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Capaian KPI Laboratorium
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Realisasi terhadap target tahunan
                </p>
              </div>
              <Link
                href="/modules/kpi"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Kelola KPI →
              </Link>
            </div>
            <div className="space-y-4">
              {db.kpis.map((k) => {
                const pct =
                  k.targetValue > 0
                    ? Math.min(100, Math.round((k.actualValue / k.targetValue) * 100))
                    : 0;
                return (
                  <div key={k.id}>
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="font-medium text-slate-800">{k.name}</span>
                      <span className="text-xs font-semibold text-slate-600 tabular-nums">
                        {k.actualValue} / {k.targetValue} {k.unit} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Otorisasi & Kegiatan */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-900">
                  Otorisasi &amp; Kegiatan Terbaru
                </h2>
                <Link
                  href="/modules/head-approvals"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Semua →
                </Link>
              </div>
              <div className="space-y-3">
                {db.headApprovals.slice(0, 3).map((ha) => (
                  <div
                    key={ha.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-semibold text-slate-800 line-clamp-2">
                        {ha.title}
                      </div>
                      <StatusBadge value={ha.status} />
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      Pemohon: {getMemberName(ha.requesterId)} • {ha.requestedAt}
                    </div>
                  </div>
                ))}
                {db.activities.slice(0, 2).map((act) => (
                  <div
                    key={act.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-semibold text-slate-800 line-clamp-1">
                        {act.title}
                      </div>
                      <StatusBadge value={act.activityType} />
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {act.startDate} • {act.location}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Quick Module Directory */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Modul Tata Kelola Utama
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Akses cepat ke modul prioritas Kepala Laboratorium (atau tekan ⌘K untuk seluruh 26+ modul)
              </p>
            </div>
            <Link
              href="/enterprise"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Lihat Enterprise Overview →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredModules.map((m) => (
              <Link
                key={m.slug}
                href={`/modules/${m.slug}`}
                className="group bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all flex items-start gap-3.5"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                  <DynamicIcon name={m.iconName} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                    {m.title}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                    {m.description}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
