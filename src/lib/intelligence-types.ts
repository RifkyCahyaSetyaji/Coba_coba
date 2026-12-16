export type GraphEntityType =
  | "GROUP"
  | "MEMBER"
  | "RESEARCH"
  | "SERVICE"
  | "PROF_SERVICE"
  | "PUBLICATION"
  | "DATASET"
  | "REPOSITORY"
  | "PARTNER"
  | "AGREEMENT"
  | "SOP"
  | "ROADMAP"
  | "PPEPP";

export interface GraphNode {
  id: string;
  label: string;
  type: GraphEntityType;
  subtitle: string;
  url: string;
  meta: Record<string, string>;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label: string;
}

export interface RagDocument {
  kind: string;
  title: string;
  text: string;
  url: string;
  tokens: string[];
  score?: number;
}

export const GRAPH_TYPE_META: Record<
  GraphEntityType,
  { label: string; color: string; bg: string }
> = {
  GROUP: { label: "Kelompok Riset", color: "#0284c7", bg: "#e0f2fe" },
  MEMBER: { label: "Anggota", color: "#2563eb", bg: "#dbeafe" },
  RESEARCH: { label: "Penelitian", color: "#7c3aed", bg: "#ede9fe" },
  SERVICE: { label: "Pengabdian", color: "#0d9488", bg: "#ccfbf1" },
  PROF_SERVICE: { label: "Layanan Profesional", color: "#d97706", bg: "#fef3c7" },
  PUBLICATION: { label: "Publikasi", color: "#db2777", bg: "#fce7f3" },
  DATASET: { label: "Dataset", color: "#4f46e5", bg: "#e0e7ff" },
  REPOSITORY: { label: "Source Code", color: "#334155", bg: "#f1f5f9" },
  PARTNER: { label: "Mitra", color: "#059669", bg: "#d1fae5" },
  AGREEMENT: { label: "Perjanjian", color: "#65a30d", bg: "#ecfccb" },
  SOP: { label: "SOP", color: "#dc2626", bg: "#fee2e2" },
  ROADMAP: { label: "Roadmap", color: "#9333ea", bg: "#f3e8ff" },
  PPEPP: { label: "PPEPP", color: "#ea580c", bg: "#ffedd5" },
};
