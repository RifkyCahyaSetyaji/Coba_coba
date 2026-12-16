"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { ModuleConfig, ModuleField } from "@/lib/modules";
import type { CollectionKey } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";
import { DynamicIcon } from "./Icon";

type ItemRecord = Record<string, unknown> & { id: string };
type RelationsMap = Partial<Record<CollectionKey, { value: string; label: string }[]>>;

function formatCurrency(val: unknown): string {
  const num = Number(val || 0);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
}

function buildInitialForm(mod: ModuleConfig, item?: ItemRecord | null): Record<string, unknown> {
  const form: Record<string, unknown> = {};
  for (const field of mod.fields) {
    if (item && item[field.key] !== undefined && item[field.key] !== null) {
      form[field.key] = item[field.key];
    } else if (field.defaultValue !== undefined) {
      form[field.key] = field.defaultValue;
    } else if (field.type === "boolean") {
      form[field.key] = false;
    } else if (field.type === "number" || field.type === "currency") {
      form[field.key] = 0;
    } else {
      form[field.key] = "";
    }
  }
  return form;
}

export function ModuleWorkspace({ mod }: { mod: ModuleConfig }) {
  const [items, setItems] = useState<ItemRecord[]>([]);
  const [relations, setRelations] = useState<RelationsMap>({});
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [detailItem, setDetailItem] = useState<ItemRecord | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ItemRecord | null>(null);
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);

  const showToast = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/modules/${mod.slug}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
        setRelations(data.relations || {});
      }
    } finally {
      setLoading(false);
    }
  }, [mod.slug]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const resolveFieldDisplay = useCallback(
    (field: ModuleField, value: unknown): string => {
      if (value === null || value === undefined || value === "") return "-";
      if (field.type === "currency") return formatCurrency(value);
      if (field.type === "boolean") return value ? "Ya" : "Tidak";
      if (field.type === "select" && field.options) {
        return field.options.find((o) => o.value === value)?.label || String(value);
      }
      if (field.type === "relation" && field.relationKey) {
        const opts = relations[field.relationKey] || [];
        return opts.find((o) => o.value === value)?.label || String(value);
      }
      return String(value);
    },
    [relations]
  );

  const statusField = useMemo(
    () => mod.fields.find((f) => f.key === mod.statusKey),
    [mod.fields, mod.statusKey]
  );

  const tableFields = useMemo(
    () => mod.fields.filter((f) => f.showInTable).slice(0, 6),
    [mod.fields]
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter && mod.statusKey && item[mod.statusKey] !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return mod.searchKeys.some((k) =>
        String(item[k] || "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [items, query, statusFilter, mod.searchKeys, mod.statusKey]);

  const summaryMetrics = useMemo(() => {
    const total = items.length;
    const activeCount = mod.statusKey
      ? items.filter((i) =>
          ["ACTIVE", "APPROVED", "ONGOING", "READY", "AVAILABLE", "OPEN"].includes(
            String(i[mod.statusKey!])
          )
        ).length
      : total;
    const completedCount = mod.statusKey
      ? items.filter((i) =>
          ["COMPLETED", "DONE", "ACHIEVED", "ACCEPTED", "SUBMITTED"].includes(
            String(i[mod.statusKey!])
          )
        ).length
      : 0;

    const currencyField = mod.fields.find((f) => f.type === "currency");
    const totalBudget = currencyField
      ? items.reduce((acc, i) => acc + Number(i[currencyField.key] || 0), 0)
      : null;

    return { total, activeCount, completedCount, totalBudget, currencyLabel: currencyField?.label };
  }, [items, mod.fields, mod.statusKey]);

  const openCreate = () => {
    setEditingItem(null);
    setFormData(buildInitialForm(mod, null));
    setFormOpen(true);
  };

  const openEdit = (item: ItemRecord) => {
    setEditingItem(item);
    setFormData(buildInitialForm(mod, item));
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingItem
        ? `/api/modules/${mod.slug}/${editingItem.id}`
        : `/api/modules/${mod.slug}`;
      const method = editingItem ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Gagal menyimpan data.");
        return;
      }
      setFormOpen(false);
      await fetchItems();
      showToast(
        "ok",
        editingItem
          ? `${mod.singular} berhasil diperbarui.`
          : `${mod.singular} baru berhasil ditambahkan.`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ItemRecord) => {
    if (!confirm(`Hapus ${mod.singular.toLowerCase()} ini?`)) return;
    const res = await fetch(`/api/modules/${mod.slug}/${item.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      if (detailItem?.id === item.id) setDetailItem(null);
      await fetchItems();
      showToast("ok", `${mod.singular} berhasil dihapus.`);
    } else {
      const data = await res.json().catch(() => ({}));
      showToast("err", data.error || "Gagal menghapus data.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-2 ${
            toast.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <span>{toast.text}</span>
        </div>
      )}

      {/* 1. Structured Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
            <DynamicIcon name={mod.iconName} className="w-3.5 h-3.5" />
            <span>{mod.category}</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900">
            {mod.title}
          </h1>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            {mod.description}
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah {mod.singular}</span>
        </button>
      </div>

      {/* 2. Summary Metric Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Total {mod.singular}</div>
          <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {summaryMetrics.total}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Aktif / Berjalan</div>
          <div className="text-2xl font-bold text-blue-600 mt-1 tabular-nums">
            {summaryMetrics.activeCount}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Selesai / Tercapai</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1 tabular-nums">
            {summaryMetrics.completedCount}
          </div>
        </div>
        {summaryMetrics.totalBudget !== null ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div className="text-xs font-medium text-slate-500">
              Total {summaryMetrics.currencyLabel}
            </div>
            <div className="text-xl font-bold text-slate-900 mt-1 tabular-nums truncate">
              {formatCurrency(summaryMetrics.totalBudget)}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div className="text-xs font-medium text-slate-500">Hasil Filter</div>
            <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
              {filteredItems.length}
            </div>
          </div>
        )}
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Cari ${mod.title.toLowerCase()}...`}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
        {statusField?.options && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setStatusFilter("")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === ""
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Semua
            </button>
            {statusField.options.slice(0, 5).map((opt) => (
              <button
                key={opt.value}
                onClick={() =>
                  setStatusFilter(statusFilter === opt.value ? "" : opt.value)
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  statusFilter === opt.value
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 4. Clean Scannable Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-400">
            Memuat data {mod.title.toLowerCase()}...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-sm font-medium text-slate-600">
              Belum ada data yang sesuai.
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Ubah kata kunci pencarian atau tambahkan {mod.singular.toLowerCase()} baru.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80">
                  {tableFields.map((f) => (
                    <th
                      key={f.key}
                      className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap"
                    >
                      {f.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    {tableFields.map((f, idx) => {
                      const raw = item[f.key];
                      const isStatus = f.key === mod.statusKey;
                      return (
                        <td
                          key={f.key}
                          className={`px-4 py-3.5 text-sm ${
                            idx === 0
                              ? "font-semibold text-slate-900 max-w-xs"
                              : "text-slate-600"
                          } ${
                            f.type === "currency" || f.type === "number"
                              ? "tabular-nums whitespace-nowrap"
                              : ""
                          }`}
                        >
                          {isStatus ? (
                            <StatusBadge
                              value={String(raw || "")}
                              label={resolveFieldDisplay(f, raw)}
                            />
                          ) : (
                            <span className="line-clamp-2">
                              {resolveFieldDisplay(f, raw)}
                            </span>
                          )}
                        </td>
                      );
                    })}
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setDetailItem(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detail</span>
                        </button>
                        <button
                          onClick={() => openEdit(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Slide-Over Detail Drawer */}
      {detailItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex justify-end"
          onClick={() => setDetailItem(null)}
        >
          <div
            className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                  Detail {mod.singular}
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  {String(detailItem[mod.fields[0].key] || detailItem.id)}
                </h2>
              </div>
              <button
                onClick={() => setDetailItem(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {mod.fields.map((f) => (
                <div
                  key={f.key}
                  className="pb-3 border-b border-slate-100 last:border-b-0"
                >
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    {f.label}
                  </div>
                  <div className="text-sm text-slate-800 mt-1 whitespace-pre-wrap">
                    {f.key === mod.statusKey ? (
                      <StatusBadge
                        value={String(detailItem[f.key] || "")}
                        label={resolveFieldDisplay(f, detailItem[f.key])}
                      />
                    ) : (
                      resolveFieldDisplay(f, detailItem[f.key])
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
              <button
                onClick={() => {
                  const target = detailItem;
                  setDetailItem(null);
                  openEdit(target);
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
              >
                Edit Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setFormOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {editingItem
                  ? `Edit ${mod.singular}`
                  : `Tambah ${mod.singular} Baru`}
              </h2>
              <button
                onClick={() => setFormOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mod.fields.map((f) => {
                  const isWide = f.type === "textarea";
                  const val = formData[f.key];
                  return (
                    <div key={f.key} className={isWide ? "md:col-span-2" : ""}>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {f.label}
                        {f.required && <span className="text-rose-500 ml-1">*</span>}
                      </label>

                      {f.type === "textarea" ? (
                        <textarea
                          rows={3}
                          required={f.required}
                          value={String(val || "")}
                          onChange={(e) =>
                            setFormData({ ...formData, [f.key]: e.target.value })
                          }
                          placeholder={f.placeholder}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                        />
                      ) : f.type === "select" ? (
                        <select
                          required={f.required}
                          value={String(val || "")}
                          onChange={(e) =>
                            setFormData({ ...formData, [f.key]: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                        >
                          <option value="">-- Pilih {f.label} --</option>
                          {f.options?.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      ) : f.type === "relation" ? (
                        <select
                          required={f.required}
                          value={String(val || "")}
                          onChange={(e) =>
                            setFormData({ ...formData, [f.key]: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                        >
                          <option value="">-- Pilih {f.label} --</option>
                          {(f.relationKey ? relations[f.relationKey] : [])?.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      ) : f.type === "boolean" ? (
                        <label className="inline-flex items-center gap-2 py-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(val)}
                            onChange={(e) =>
                              setFormData({ ...formData, [f.key]: e.target.checked })
                            }
                            className="w-4 h-4 rounded border-slate-300 text-blue-600"
                          />
                          <span className="text-sm text-slate-600">Aktif / Ya</span>
                        </label>
                      ) : (
                        <input
                          type={
                            f.type === "currency" || f.type === "number"
                              ? "number"
                              : f.type === "datetime"
                              ? "datetime-local"
                              : f.type
                          }
                          step={f.type === "number" ? "any" : undefined}
                          required={f.required}
                          value={String(val ?? "")}
                          onChange={(e) =>
                            setFormData({ ...formData, [f.key]: e.target.value })
                          }
                          placeholder={f.placeholder}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                >
                  {saving ? "Menyimpan..." : "Simpan Data"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
