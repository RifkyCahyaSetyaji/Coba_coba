"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bot, Send, Sparkles, User } from "lucide-react";
import type { RagDocument } from "@/lib/intelligence-types";

interface ChatMessage {
  id: string;
  role: "user" | "bot";
  text: string;
  sources?: RagDocument[];
}

const PROMPT_SUGGESTIONS = [
  "Layanan profesional berbayar apa saja?",
  "SOP apa yang sudah disetujui?",
  "Bagaimana PPEPP praktikum tahun ini?",
  "Siapa anggota yang ahli AI?",
  "Roadmap riset apa yang strategis?",
  "Apa saja laporan kinerja laboratorium?",
];

const MODULE_KINDS = [
  "",
  "Anggota",
  "Kelompok Riset",
  "Penelitian",
  "Pengabdian",
  "Layanan Profesional",
  "Publikasi",
  "Mitra",
  "Perjanjian",
  "PPEPP",
  "RKAT",
  "SOP",
  "Praktikum",
  "Roadmap",
  "Talenta",
  "KPI",
  "Laporan Kinerja",
  "Otorisasi Kepala Lab",
];

export function RagChatbotClient({ totalDocs }: { totalDocs: number }) {
  const [kind, setKind] = useState("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "bot",
      text: `Halo! Saya asisten RAG internal Lab SI ERIMP. Saat ini terdapat ${totalDocs} dokumen terindeks dari seluruh modul. Tanyakan apa saja tentang riset, layanan profesional, SOP, PPEPP, RKAT, atau anggota lab.`,
    },
  ]);

  const sendQuestion = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/intelligence/rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed, kind }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: "bot",
          text: data.answer || "Tidak ada respons.",
          sources: data.sources || [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-600 mb-1">
            <Bot className="w-3.5 h-3.5" />
            <span>AI &amp; Intelligence</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900">
            Chatbot RAG Internal
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Retrieval-Augmented Generation berbasis database internal tanpa API
            eksternal ({totalDocs} dokumen terindeks).
          </p>
        </div>

        <select
          value={kind}
          onChange={(e) => setKind(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700"
        >
          <option value="">Semua Modul</option>
          {MODULE_KINDS.filter(Boolean).map((k) => (
            <option key={k} value={k}>
              Filter: {k}
            </option>
          ))}
        </select>
      </div>

      {/* Prompt Suggestions */}
      <div className="flex flex-wrap gap-2">
        {PROMPT_SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => sendQuestion(s)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-teal-300 hover:bg-teal-50/50 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3 h-3 text-teal-600" />
            <span>{s}</span>
          </button>
        ))}
      </div>

      {/* Chat Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col h-[560px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${
                m.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {m.role === "bot" && (
                <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-2xl space-y-3 ${
                  m.role === "user"
                    ? "bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm"
                    : "bg-slate-50 border border-slate-200/80 text-slate-800 rounded-2xl rounded-tl-sm px-4 py-3.5 text-sm"
                }`}
              >
                <div className="whitespace-pre-wrap leading-relaxed">
                  {m.text}
                </div>

                {m.sources && m.sources.length > 0 && (
                  <div className="pt-3 border-t border-slate-200/80 space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Sumber Terkait ({m.sources.length})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {m.sources.slice(0, 4).map((src, i) => (
                        <Link
                          key={`${src.title}-${i}`}
                          href={src.url}
                          className="group p-2.5 rounded-xl bg-white border border-slate-200 hover:border-blue-300 transition-colors block"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded">
                              {src.kind}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              skor {src.score}
                            </span>
                          </div>
                          <div className="text-xs font-semibold text-slate-900 group-hover:text-blue-600 mt-1 line-clamp-1 flex items-center justify-between gap-1">
                            <span className="truncate">{src.title}</span>
                            <ArrowUpRight className="w-3 h-3 shrink-0" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {m.role === "user" && (
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="text-xs text-slate-400 pl-11">
              Mencari sumber relevan di database internal...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="p-3 border-t border-slate-200 bg-slate-50/70 flex items-center gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ajukan pertanyaan tentang data laboratorium..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Kirim</span>
          </button>
        </form>
      </div>
    </div>
  );
}
