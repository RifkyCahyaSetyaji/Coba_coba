import { ScrollText } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/StatusBadge";
import { requireUser } from "@/lib/server-auth";
import { getDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AuditLogsPage() {
  const user = await requireUser();
  const db = getDb();

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
            <ScrollText className="w-3.5 h-3.5" />
            <span>Akun &amp; Audit</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900">
            Audit Log Aktivitas
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Rekam jejak autentikasi dan perubahan data pada seluruh modul platform.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80">
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Waktu
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Pengguna
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Aksi
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Method
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Endpoint
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.auditLogs.slice(0, 100).map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 text-xs text-slate-500 font-mono whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-900">
                      {log.username}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-slate-700">
                      {log.action}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        value={
                          log.method === "DELETE"
                            ? "REJECTED"
                            : log.method === "POST"
                            ? "ACTIVE"
                            : "ONGOING"
                        }
                        label={log.method}
                      />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 font-mono">
                      {log.path}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
