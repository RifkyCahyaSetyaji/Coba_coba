import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { DynamicIcon } from "@/components/Icon";
import { StatusBadge } from "@/components/StatusBadge";
import { MODULES } from "@/lib/modules";
import { requireUser } from "@/lib/server-auth";
import { getDb } from "@/lib/store";

export const dynamic = "force-dynamic";

function formatRp(val: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(val);
}

export default async function EnterpriseOverviewPage() {
  const user = await requireUser();
  const db = getDb();

  const serviceRevenue = db.professionalServices.reduce(
    (s, x) => s + x.revenue,
    0
  );
  const researchBudget = db.researchProjects.reduce((s, x) => s + x.budget, 0);
  const assetValue = db.assets.reduce((s, x) => s + x.value, 0);

  const pillars = [
    {
      title: "Riset & Inovasi",
      count: db.researchProjects.length + db.publications.length,
      metrics: [
        `${db.researchProjects.length} Penelitian`,
        `${db.serviceProjects.length} Pengabdian`,
        `${db.publications.length} Publikasi`,
        `${db.datasets.length} Dataset`,
      ],
      modules: MODULES.filter((m) => m.category === "Riset & Inovasi"),
    },
    {
      title: "Layanan & Kemitraan",
      count: db.professionalServices.length + db.partners.length,
      metrics: [
        `${db.professionalServices.length} Layanan`,
        `${db.partners.length} Mitra`,
        `${db.agreements.length} MoU/MoA`,
        `${db.digitalChannels.length} Kanal Digital`,
      ],
      modules: MODULES.filter((m) => m.category === "Layanan & Kemitraan"),
    },
    {
      title: "Akademik & Talenta",
      count: db.practicums.length + db.talentPrograms.length,
      metrics: [
        `${db.practicums.length} Praktikum`,
        `${db.curriculumSupports.length} Kurikulum`,
        `${db.talentPrograms.length} Program Talenta`,
      ],
      modules: MODULES.filter((m) => m.category === "Akademik & Talenta"),
    },
    {
      title: "Mutu & Tata Kelola",
      count: db.qualityCycles.length + db.sops.length + db.workPlans.length,
      metrics: [
        `${db.qualityCycles.length} PPEPP`,
        `${db.sops.length} SOP`,
        `${db.workPlans.length} RKAT`,
        `${db.headApprovals.length} Otorisasi`,
      ],
      modules: MODULES.filter((m) => m.category === "Mutu & Tata Kelola"),
    },
  ];

  return (
    <AppShell user={user}>
      <div className="space-y-8">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
            Enterprise Architecture
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900">
            Enterprise Portfolio Overview
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Ringkasan lintas pilar tata kelola Laboratorium Sistem Informasi.
          </p>
        </div>

        {/* Financial & Asset Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Dana Riset
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
              {formatRp(researchBudget)}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Dari {db.researchProjects.length} proyek penelitian aktif/tercatat
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Pendapatan Layanan Profesional
            </div>
            <div className="text-2xl font-bold text-teal-600 mt-1.5 tabular-nums">
              {formatRp(serviceRevenue)}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {db.professionalServices.length} katalog layanan terdaftar
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Nilai Aset Laboratorium
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1.5 tabular-nums">
              {formatRp(assetValue)}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {db.assets.length} unit inventaris terdaftar
            </div>
          </div>
        </div>

        {/* 4 Structured Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">
                  {pillar.title}
                </h2>
                <StatusBadge value="ACTIVE" label={`${pillar.count} item`} />
              </div>
              <div className="flex flex-wrap gap-2">
                {pillar.metrics.map((m) => (
                  <span
                    key={m}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-medium text-slate-700"
                  >
                    {m}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {pillar.modules.map((mod) => (
                  <Link
                    key={mod.slug}
                    href={`/modules/${mod.slug}`}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/40 transition-colors"
                  >
                    <DynamicIcon
                      name={mod.iconName}
                      className="w-4 h-4 text-blue-600 shrink-0"
                    />
                    <span className="text-xs font-semibold text-slate-800 truncate">
                      {mod.title}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
