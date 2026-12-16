import { STATUS_TONE } from "@/lib/modules";

const TONE_CLASSES: Record<string, string> = {
  success: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  warning: "bg-amber-50 text-amber-700 ring-amber-600/20",
  danger: "bg-rose-50 text-rose-700 ring-rose-600/20",
  info: "bg-blue-50 text-blue-700 ring-blue-600/20",
  neutral: "bg-slate-100 text-slate-700 ring-slate-500/20",
};

const LABEL_MAP: Record<string, string> = {
  ACTIVE: "Aktif",
  APPROVED: "Disetujui",
  COMPLETED: "Selesai",
  DONE: "Selesai",
  ACHIEVED: "Tercapai",
  READY: "Siap",
  AVAILABLE: "Tersedia",
  ACCEPTED: "Diterima",
  SUBMITTED: "Disampaikan",
  ONGOING: "Berjalan",
  FUNDED: "Didanai",
  OPEN: "Dibuka",
  SELECTION: "Seleksi",
  REVIEW: "Review",
  REQUESTED: "Diajukan",
  PENDING: "Menunggu",
  PLANNED: "Direncanakan",
  PROPOSAL: "Proposal",
  REVISION: "Revisi",
  NEEDS_REVISION: "Perlu Revisi",
  NEEDS_ACTION: "Tindak Lanjut",
  MAINTENANCE: "Perawatan",
  BORROWED: "Dipinjam",
  DRAFT: "Draft",
  ARCHIVED: "Arsip",
  INACTIVE: "Nonaktif",
  OBSOLETE: "Tidak Berlaku",
  REJECTED: "Ditolak",
  CANCELLED: "Dibatalkan",
  EXPIRED: "Kedaluwarsa",
  TERMINATED: "Dihentikan",
  RETIRED: "Tidak Aktif",
  FREE: "Gratis",
  PAID: "Berbayar",
  HYBRID: "Hybrid",
  STRATEGIC: "Strategis",
};

export function StatusBadge({
  value,
  label,
}: {
  value: string;
  label?: string;
}) {
  const tone = STATUS_TONE[value] || "neutral";
  const text = label || LABEL_MAP[value] || value;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ring-1 ring-inset whitespace-nowrap ${TONE_CLASSES[tone]}`}
    >
      {text}
    </span>
  );
}
