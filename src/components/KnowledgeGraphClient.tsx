"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  RotateCcw,
  Search,
  Share2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  GRAPH_TYPE_META,
  type GraphEdge,
  type GraphEntityType,
  type GraphNode,
} from "@/lib/intelligence-types";

const EXAMPLES = [
  "Business Process Management",
  "AI",
  "Pelatihan",
  "SOP",
  "PPEPP",
  "Roadmap",
  "Mitra",
];

export function KnowledgeGraphClient({
  initialIndexed,
}: {
  initialIndexed: number;
}) {
  const [query, setQuery] = useState("");
  const [entityType, setEntityType] = useState("");
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [stats, setStats] = useState({
    indexed: initialIndexed,
    matchedNodes: 0,
    matchedEdges: 0,
  });
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [loading, setLoading] = useState(false);
  const [zoom, setZoom] = useState(1);

  const runSearch = async (qVal: string, typeVal = entityType) => {
    setQuery(qVal);
    setSelectedNode(null);
    if (!qVal.trim()) {
      setNodes([]);
      setEdges([]);
      setStats((s) => ({ ...s, matchedNodes: 0, matchedEdges: 0 }));
      return;
    }
    setLoading(true);
    try {
      const params = new URLSearchParams({ q: qVal.trim(), type: typeVal });
      const res = await fetch(`/api/intelligence/graph?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setNodes(data.nodes || []);
        setEdges(data.edges || []);
        setStats(data.stats || { indexed: initialIndexed, matchedNodes: 0, matchedEdges: 0 });
        if (data.nodes?.length > 0) {
          setSelectedNode(data.nodes[0]);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // Compute deterministic radial/clustered layout for SVG
  const positionedNodes = useMemo(() => {
    const cx = 420;
    const cy = 270;
    const count = nodes.length;
    if (count === 0) return [];
    if (count === 1) {
      return [{ ...nodes[0], x: cx, y: cy }];
    }
    return nodes.map((n, i) => {
      const ring = i === 0 ? 0 : i < 7 ? 1 : 2;
      if (ring === 0) {
        return { ...n, x: cx, y: cy };
      }
      const radius = ring === 1 ? 155 : 245;
      const ringNodes = ring === 1 ? Math.min(6, count - 1) : Math.max(1, count - 7);
      const ringIndex = ring === 1 ? i - 1 : i - 7;
      const angle = (ringIndex / ringNodes) * Math.PI * 2 - Math.PI / 2;
      return {
        ...n,
        x: cx + Math.cos(angle) * radius * 1.25,
        y: cy + Math.sin(angle) * radius * 0.85,
      };
    });
  }, [nodes]);

  const posMap = useMemo(
    () => new Map(positionedNodes.map((n) => [n.id, n])),
    [positionedNodes]
  );

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
          <Share2 className="w-3.5 h-3.5" />
          <span>AI &amp; Intelligence</span>
        </div>
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900">
          Knowledge Graph Explorer
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Visualisasi relasi antar dosen, kelompok riset, penelitian, publikasi,
          layanan profesional, mitra, SOP, dan PPEPP ({stats.indexed} entitas terindeks).
        </p>
      </div>

      {/* Search Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query, entityType);
          }}
          className="grid grid-cols-1 md:grid-cols-12 gap-3"
        >
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari topik, nama dosen, SOP, PPEPP, atau mitra..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={entityType}
              onChange={(e) => {
                setEntityType(e.target.value);
                if (query.trim()) runSearch(query, e.target.value);
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="">Semua Entitas</option>
              {(Object.keys(GRAPH_TYPE_META) as GraphEntityType[]).map((k) => (
                <option key={k} value={k}>
                  {GRAPH_TYPE_META[k].label}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              {loading ? "Mencari..." : "Jelajahi"}
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400">Contoh query:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => runSearch(ex)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {/* Graph Canvas + Inspector Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
            <div className="text-xs font-semibold text-slate-600">
              {nodes.length > 0
                ? `${stats.matchedNodes} node • ${stats.matchedEdges} relasi ditemukan`
                : "Canvas siap — masukkan kata kunci untuk memetakan relasi"}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setZoom((z) => Math.max(0.6, z - 0.15))}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 cursor-pointer"
                title="Perkecil"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={() => setZoom(1)}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 cursor-pointer"
                title="Reset Zoom"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setZoom((z) => Math.min(1.8, z + 0.15))}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 cursor-pointer"
                title="Perbesar"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative h-[540px] bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] overflow-hidden">
            {nodes.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                  <Share2 className="w-6 h-6" />
                </div>
                <div className="text-sm font-bold text-slate-800">
                  Graph Berbasis Pencarian
                </div>
                <p className="text-xs text-slate-500 max-w-md mt-1">
                  Pilih salah satu contoh query di atas atau ketik kata kunci
                  untuk menampilkan sub-graf entitas dan relasinya secara ringan.
                </p>
              </div>
            ) : (
              <svg
                viewBox="0 0 840 540"
                className="w-full h-full select-none"
              >
                <g
                  transform={`translate(${420 * (1 - zoom)}, ${
                    270 * (1 - zoom)
                  }) scale(${zoom})`}
                >
                  {/* Edges */}
                  {edges.map((e) => {
                    const src = posMap.get(e.source);
                    const tgt = posMap.get(e.target);
                    if (!src || !tgt) return null;
                    const highlighted =
                      selectedNode &&
                      (selectedNode.id === e.source ||
                        selectedNode.id === e.target);
                    const mx = (src.x + tgt.x) / 2;
                    const my = (src.y + tgt.y) / 2;
                    return (
                      <g key={e.id}>
                        <line
                          x1={src.x}
                          y1={src.y}
                          x2={tgt.x}
                          y2={tgt.y}
                          stroke={highlighted ? "#2563eb" : "#cbd5e1"}
                          strokeWidth={highlighted ? 2.2 : 1.3}
                        />
                        <text
                          x={mx}
                          y={my - 4}
                          textAnchor="middle"
                          className="fill-slate-400 text-[9px] font-medium"
                        >
                          {e.label}
                        </text>
                      </g>
                    );
                  })}

                  {/* Nodes */}
                  {positionedNodes.map((n) => {
                    const meta = GRAPH_TYPE_META[n.type];
                    const isSelected = selectedNode?.id === n.id;
                    return (
                      <g
                        key={n.id}
                        transform={`translate(${n.x}, ${n.y})`}
                        onClick={() => setSelectedNode(n)}
                        className="cursor-pointer"
                      >
                        <circle
                          r={isSelected ? 26 : 20}
                          fill={meta.bg}
                          stroke={meta.color}
                          strokeWidth={isSelected ? 3 : 2}
                        />
                        <text
                          y={4}
                          textAnchor="middle"
                          fill={meta.color}
                          className="text-[10px] font-bold"
                        >
                          {meta.label.slice(0, 3).toUpperCase()}
                        </text>
                        <text
                          y={36}
                          textAnchor="middle"
                          className="fill-slate-800 text-[10px] font-semibold"
                        >
                          {n.label.length > 24
                            ? `${n.label.slice(0, 22)}…`
                            : n.label}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>
            )}
          </div>
        </div>

        {/* Right Inspector & Legend */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900 mb-3">
              Inspektor Entitas
            </h2>
            {selectedNode ? (
              <div className="space-y-3">
                <span
                  className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold"
                  style={{
                    backgroundColor: GRAPH_TYPE_META[selectedNode.type].bg,
                    color: GRAPH_TYPE_META[selectedNode.type].color,
                  }}
                >
                  {GRAPH_TYPE_META[selectedNode.type].label}
                </span>
                <div className="text-base font-bold text-slate-900">
                  {selectedNode.label}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {selectedNode.subtitle}
                </p>
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  {Object.entries(selectedNode.meta).map(([k, v]) => (
                    <div
                      key={k}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="text-slate-400">{k}</span>
                      <span className="font-semibold text-slate-700">{v}</span>
                    </div>
                  ))}
                </div>
                <Link
                  href={selectedNode.url}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  <span>Buka Modul Terkait</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                Klik salah satu node pada graf untuk melihat detail dan tautan
                modulnya.
              </p>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900 mb-3">
              Legenda Entitas
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(GRAPH_TYPE_META) as GraphEntityType[]).map((k) => (
                <div key={k} className="flex items-center gap-2 text-xs">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: GRAPH_TYPE_META[k].color }}
                  />
                  <span className="text-slate-600 truncate">
                    {GRAPH_TYPE_META[k].label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
