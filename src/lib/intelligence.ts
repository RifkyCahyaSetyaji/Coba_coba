import { getDb, getGroupName, getMemberName, getPartnerName } from "./store";
import {
  GRAPH_TYPE_META,
  type GraphEdge,
  type GraphEntityType,
  type GraphNode,
  type RagDocument,
} from "./intelligence-types";

export { GRAPH_TYPE_META };
export type { GraphEdge, GraphEntityType, GraphNode, RagDocument };

export function queryKnowledgeGraph(q: string, entityType = "") {
  const db = getDb();
  const query = q.trim().toLowerCase();

  const totalIndexed =
    db.members.length +
    db.researchProjects.length +
    db.serviceProjects.length +
    db.publications.length +
    db.partners.length +
    db.agreements.length +
    db.datasets.length +
    db.repositories.length +
    db.researchGroups.length +
    db.professionalServices.length +
    db.sops.length +
    db.roadmaps.length +
    db.qualityCycles.length;

  if (!query) {
    return {
      nodes: [] as GraphNode[],
      edges: [] as GraphEdge[],
      stats: {
        indexed: totalIndexed,
        matchedNodes: 0,
        matchedEdges: 0,
        research: db.researchProjects.length,
        publications: db.publications.length,
        partners: db.partners.length,
      },
    };
  }

  const allNodes: GraphNode[] = [];
  const allEdges: GraphEdge[] = [];

  for (const g of db.researchGroups) {
    allNodes.push({
      id: `GROUP:${g.id}`,
      label: g.name,
      type: "GROUP",
      subtitle: g.description,
      url: `/modules/research-groups`,
      meta: { Status: g.isActive ? "Aktif" : "Nonaktif" },
    });
  }

  for (const m of db.members) {
    const name = getMemberName(m.id);
    allNodes.push({
      id: `MEMBER:${m.id}`,
      label: name,
      type: "MEMBER",
      subtitle: `${m.position || m.memberType} • ${m.expertise}`,
      url: `/modules/members`,
      meta: {
        Keahlian: m.expertise || "-",
        Grup: getGroupName(m.researchGroupId),
        Status: m.status,
      },
    });
    if (m.researchGroupId) {
      allEdges.push({
        id: `e-m-g-${m.id}`,
        source: `MEMBER:${m.id}`,
        target: `GROUP:${m.researchGroupId}`,
        label: "anggota",
      });
    }
  }

  for (const r of db.researchProjects) {
    allNodes.push({
      id: `RESEARCH:${r.id}`,
      label: r.title,
      type: "RESEARCH",
      subtitle: `${r.scheme} • ${r.keywords}`,
      url: `/modules/research`,
      meta: { Status: r.status, Skema: r.scheme, Ketua: getMemberName(r.leaderId) },
    });
    if (r.leaderId) {
      allEdges.push({
        id: `e-r-l-${r.id}`,
        source: `MEMBER:${r.leaderId}`,
        target: `RESEARCH:${r.id}`,
        label: "ketua",
      });
    }
    if (r.researchGroupId) {
      allEdges.push({
        id: `e-r-g-${r.id}`,
        source: `RESEARCH:${r.id}`,
        target: `GROUP:${r.researchGroupId}`,
        label: "kelompok",
      });
    }
  }

  for (const s of db.serviceProjects) {
    allNodes.push({
      id: `SERVICE:${s.id}`,
      label: s.title,
      type: "SERVICE",
      subtitle: `Mitra: ${s.partnerName} • ${s.outputSummary}`,
      url: `/modules/community-services`,
      meta: { Status: s.status, Mitra: s.partnerName || "-" },
    });
    if (s.leaderId) {
      allEdges.push({
        id: `e-s-l-${s.id}`,
        source: `MEMBER:${s.leaderId}`,
        target: `SERVICE:${s.id}`,
        label: "ketua",
      });
    }
  }

  for (const ps of db.professionalServices) {
    allNodes.push({
      id: `PROF_SERVICE:${ps.id}`,
      label: ps.title,
      type: "PROF_SERVICE",
      subtitle: `${ps.serviceType} • ${ps.pricing} • ${ps.requesterOrganization}`,
      url: `/modules/professional-services`,
      meta: { Skema: ps.pricing, Status: ps.status, Pemohon: ps.requesterOrganization || "-" },
    });
    if (ps.coordinatorId) {
      allEdges.push({
        id: `e-ps-c-${ps.id}`,
        source: `MEMBER:${ps.coordinatorId}`,
        target: `PROF_SERVICE:${ps.id}`,
        label: "koordinator",
      });
    }
    if (ps.partnerId) {
      allEdges.push({
        id: `e-ps-p-${ps.id}`,
        source: `PROF_SERVICE:${ps.id}`,
        target: `PARTNER:${ps.partnerId}`,
        label: "mitra",
      });
    }
  }

  for (const p of db.publications) {
    allNodes.push({
      id: `PUBLICATION:${p.id}`,
      label: p.title,
      type: "PUBLICATION",
      subtitle: `${p.indexing} • ${p.venue} (${p.year})`,
      url: `/modules/publications`,
      meta: { Indeks: p.indexing, Venue: p.venue, Tahun: String(p.year) },
    });
    if (p.projectId) {
      allEdges.push({
        id: `e-pub-r-${p.id}`,
        source: `PUBLICATION:${p.id}`,
        target: `RESEARCH:${p.projectId}`,
        label: "luaran",
      });
    }
    for (const aId of p.authorIds) {
      allEdges.push({
        id: `e-pub-a-${p.id}-${aId}`,
        source: `MEMBER:${aId}`,
        target: `PUBLICATION:${p.id}`,
        label: "penulis",
      });
    }
  }

  for (const d of db.datasets) {
    allNodes.push({
      id: `DATASET:${d.id}`,
      label: d.title,
      type: "DATASET",
      subtitle: d.description,
      url: `/modules/datasets`,
      meta: { Akses: d.accessLevel, Versi: d.version },
    });
    if (d.projectId) {
      allEdges.push({
        id: `e-ds-r-${d.id}`,
        source: `DATASET:${d.id}`,
        target: `RESEARCH:${d.projectId}`,
        label: "dataset",
      });
    }
  }

  for (const repo of db.repositories) {
    allNodes.push({
      id: `REPOSITORY:${repo.id}`,
      label: repo.name,
      type: "REPOSITORY",
      subtitle: repo.technologyStack,
      url: `/modules/repositories`,
      meta: { Stack: repo.technologyStack, Visibilitas: repo.visibility },
    });
    if (repo.projectId) {
      allEdges.push({
        id: `e-repo-r-${repo.id}`,
        source: `REPOSITORY:${repo.id}`,
        target: `RESEARCH:${repo.projectId}`,
        label: "kode",
      });
    }
  }

  for (const pt of db.partners) {
    allNodes.push({
      id: `PARTNER:${pt.id}`,
      label: pt.name,
      type: "PARTNER",
      subtitle: `${pt.partnerType} • ${pt.strategicValue}`,
      url: `/modules/partners`,
      meta: { Tipe: pt.partnerType, Kontak: pt.contactPerson || "-" },
    });
  }

  for (const ag of db.agreements) {
    allNodes.push({
      id: `AGREEMENT:${ag.id}`,
      label: ag.title,
      type: "AGREEMENT",
      subtitle: `${ag.agreementType} • ${ag.scope}`,
      url: `/modules/agreements`,
      meta: { Tipe: ag.agreementType, Status: ag.status, Mitra: getPartnerName(ag.partnerId) },
    });
    if (ag.partnerId) {
      allEdges.push({
        id: `e-ag-pt-${ag.id}`,
        source: `AGREEMENT:${ag.id}`,
        target: `PARTNER:${ag.partnerId}`,
        label: "kerja sama",
      });
    }
  }

  for (const sop of db.sops) {
    allNodes.push({
      id: `SOP:${sop.id}`,
      label: `${sop.code} - ${sop.title}`,
      type: "SOP",
      subtitle: sop.description,
      url: `/modules/sops`,
      meta: { Area: sop.area, Status: sop.status, Versi: sop.version },
    });
    if (sop.ownerId) {
      allEdges.push({
        id: `e-sop-m-${sop.id}`,
        source: `MEMBER:${sop.ownerId}`,
        target: `SOP:${sop.id}`,
        label: "penanggung jawab",
      });
    }
  }

  for (const rm of db.roadmaps) {
    allNodes.push({
      id: `ROADMAP:${rm.id}`,
      label: rm.title,
      type: "ROADMAP",
      subtitle: `${rm.theme} (${rm.startYear}-${rm.endYear})`,
      url: `/modules/roadmaps`,
      meta: { Prioritas: rm.priority, Status: rm.status },
    });
    if (rm.ownerGroupId) {
      allEdges.push({
        id: `e-rm-g-${rm.id}`,
        source: `ROADMAP:${rm.id}`,
        target: `GROUP:${rm.ownerGroupId}`,
        label: "kelompok",
      });
    }
  }

  for (const qc of db.qualityCycles) {
    allNodes.push({
      id: `PPEPP:${qc.id}`,
      label: qc.title,
      type: "PPEPP",
      subtitle: `${qc.domain} • ${qc.stage} • ${qc.standard}`,
      url: `/modules/quality-cycles`,
      meta: { Domain: qc.domain, Tahap: qc.stage, Status: qc.status },
    });
    if (qc.ownerId) {
      allEdges.push({
        id: `e-qc-m-${qc.id}`,
        source: `MEMBER:${qc.ownerId}`,
        target: `PPEPP:${qc.id}`,
        label: "pic",
      });
    }
  }

  const matchedIds = new Set<string>();
  for (const n of allNodes) {
    if (entityType && n.type !== entityType) continue;
    const hay = `${n.label} ${n.subtitle} ${Object.values(n.meta).join(" ")}`.toLowerCase();
    if (hay.includes(query)) {
      matchedIds.add(n.id);
    }
  }

  // Expand 1-hop neighbors so graph shows context
  const expandedIds = new Set(matchedIds);
  const relevantEdges: GraphEdge[] = [];
  for (const e of allEdges) {
    if (matchedIds.has(e.source) || matchedIds.has(e.target)) {
      expandedIds.add(e.source);
      expandedIds.add(e.target);
      relevantEdges.push(e);
    }
  }

  const nodes = allNodes.filter((n) => expandedIds.has(n.id));

  return {
    nodes,
    edges: relevantEdges,
    stats: {
      indexed: totalIndexed,
      matchedNodes: nodes.length,
      matchedEdges: relevantEdges.length,
      research: db.researchProjects.length,
      publications: db.publications.length,
      partners: db.partners.length,
    },
  };
}

// Local RAG Chatbot
const STOPWORDS = new Set([
  "yang", "dan", "atau", "untuk", "dengan", "dari", "pada", "adalah", "apa",
  "siapa", "bagaimana", "mana", "saja", "di", "ke", "ini", "itu", "dalam",
  "the", "and", "of", "a", "an", "to", "for", "is", "are",
]);

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9_-]+/g) || []).filter(
    (t) => t.length > 2 && !STOPWORDS.has(t)
  );
}

export function buildRagCorpus(): RagDocument[] {
  const db = getDb();
  const docs: RagDocument[] = [];

  const add = (kind: string, title: string, text: string, url: string) => {
    docs.push({
      kind,
      title,
      text,
      url,
      tokens: tokenize(`${title} ${text}`),
    });
  };

  for (const m of db.members) {
    add(
      "Anggota",
      getMemberName(m.id),
      `Tipe ${m.memberType}. Status ${m.status}. Kelompok riset ${getGroupName(m.researchGroupId)}. Keahlian ${m.expertise}. Prodi ${m.programStudy}. Posisi ${m.position}. ${m.notes}`,
      "/modules/members"
    );
  }
  for (const g of db.researchGroups) {
    add("Kelompok Riset", g.name, g.description, "/modules/research-groups");
  }
  for (const r of db.researchProjects) {
    add(
      "Penelitian",
      r.title,
      `Abstrak ${r.abstract}. Status ${r.status}. Skema ${r.scheme}. Ketua ${getMemberName(r.leaderId)}. Dana ${r.budget}. Kata kunci ${r.keywords}. Output ${r.expectedOutputs}.`,
      "/modules/research"
    );
  }
  for (const s of db.serviceProjects) {
    add(
      "Pengabdian",
      s.title,
      `Mitra ${s.partnerName}. Status ${s.status}. Ketua ${getMemberName(s.leaderId)}. Output ${s.outputSummary}. Outcome ${s.outcomeSummary}`,
      "/modules/community-services"
    );
  }
  for (const p of db.publications) {
    add(
      "Publikasi",
      p.title,
      `Tipe ${p.publicationType}. Indeks ${p.indexing}. Venue ${p.venue}. Tahun ${p.year}. DOI ${p.doi}. Sitasi ${p.citationCount}.`,
      "/modules/publications"
    );
  }
  for (const pt of db.partners) {
    add(
      "Mitra",
      pt.name,
      `Tipe ${pt.partnerType}. Kontak ${pt.contactPerson}. Nilai strategis ${pt.strategicValue}`,
      "/modules/partners"
    );
  }
  for (const ag of db.agreements) {
    add(
      "Perjanjian",
      ag.title,
      `Tipe ${ag.agreementType}. Status ${ag.status}. Mitra ${getPartnerName(ag.partnerId)}. Lingkup ${ag.scope}.`,
      "/modules/agreements"
    );
  }
  for (const ps of db.professionalServices) {
    add(
      "Layanan Profesional",
      ps.title,
      `Tipe ${ps.serviceType}. Audiens ${ps.audience}. Skema ${ps.pricing}. Status ${ps.status}. Pemohon ${ps.requesterOrganization}. Harga ${ps.price}. Pendapatan ${ps.revenue}. Deskripsi ${ps.description}. Luaran ${ps.deliverables}.`,
      "/modules/professional-services"
    );
  }
  for (const qc of db.qualityCycles) {
    add(
      "PPEPP",
      qc.title,
      `Domain ${qc.domain}. Tahap ${qc.stage}. Periode ${qc.period}. Status ${qc.status}. Standar ${qc.standard}. Pelaksanaan ${qc.implementationSummary}. Tindakan ${qc.correctiveAction}.`,
      "/modules/quality-cycles"
    );
  }
  for (const wp of db.workPlans) {
    add(
      "RKAT",
      wp.programName,
      `Tahun ${wp.year}. Area ${wp.area}. Anggaran ${wp.budget}. Realisasi ${wp.realization}. Status ${wp.status}. Catatan ${wp.notes}`,
      "/modules/workplans"
    );
  }
  for (const sop of db.sops) {
    add(
      "SOP",
      `${sop.code} - ${sop.title}`,
      `Area ${sop.area}. Versi ${sop.version}. Status ${sop.status}. Deskripsi ${sop.description}`,
      "/modules/sops"
    );
  }
  for (const pc of db.practicums) {
    add(
      "Praktikum",
      `${pc.courseCode} - ${pc.courseName}`,
      `Prodi ${pc.studyProgram}. Semester ${pc.semester}. Tahun ${pc.academicYear}. Status modul ${pc.moduleStatus}. ${pc.implementationNotes}`,
      "/modules/practicums"
    );
  }
  for (const rm of db.roadmaps) {
    add(
      "Roadmap",
      rm.title,
      `Area ${rm.area}. Tema ${rm.theme}. Periode ${rm.startYear}-${rm.endYear}. Prioritas ${rm.priority}. Status ${rm.status}. ${rm.alignmentPolicy}`,
      "/modules/roadmaps"
    );
  }
  for (const tp of db.talentPrograms) {
    add(
      "Talenta",
      tp.title,
      `Tipe ${tp.programType}. Status ${tp.status}. Periode ${tp.period}. Kriteria ${tp.selectionCriteria}. ${tp.mentoringPlan}`,
      "/modules/talent-programs"
    );
  }
  for (const pr of db.performanceReports) {
    add(
      "Laporan Kinerja",
      pr.title,
      `Tahun ${pr.year}. Tipe ${pr.reportType}. Status ${pr.status}. Ringkasan ${pr.executiveSummary}`,
      "/modules/performance-reports"
    );
  }
  for (const ha of db.headApprovals) {
    add(
      "Otorisasi Kepala Lab",
      ha.title,
      `Jenis ${ha.decisionType}. Status ${ha.status}. Referensi ${ha.subjectReference}. Rationale ${ha.rationale}`,
      "/modules/head-approvals"
    );
  }
  for (const k of db.kpis) {
    add(
      "KPI",
      k.name,
      `Kategori ${k.category}. Tahun ${k.year}. Target ${k.targetValue} ${k.unit}. Aktual ${k.actualValue} ${k.unit}.`,
      "/modules/kpi"
    );
  }

  return docs;
}

export function queryRagChatbot(question: string, kindFilter = "") {
  const allDocs = buildRagCorpus();
  const docs = kindFilter
    ? allDocs.filter((d) => d.kind === kindFilter)
    : allDocs;

  const qTokens = tokenize(question);
  if (qTokens.length === 0) {
    return {
      answer:
        "Masukkan pertanyaan yang lebih spesifik, misalnya terkait layanan profesional, SOP, PPEPP, keahlian dosen, roadmap, atau laporan kinerja.",
      sources: [] as RagDocument[],
      totalDocs: allDocs.length,
    };
  }

  const df = new Map<string, number>();
  for (const d of docs) {
    for (const t of new Set(d.tokens)) {
      df.set(t, (df.get(t) ?? 0) + 1);
    }
  }

  const n = Math.max(docs.length, 1);
  const phrase = question.trim().toLowerCase();

  const ranked: RagDocument[] = [];
  for (const d of docs) {
    const tf = new Map<string, number>();
    for (const t of d.tokens) {
      tf.set(t, (tf.get(t) ?? 0) + 1);
    }

    let score = 0;
    for (const t of qTokens) {
      const freq = tf.get(t) ?? 0;
      if (freq > 0) {
        const idf = Math.log((n + 1) / ((df.get(t) ?? 0) + 1)) + 1;
        score += (1 + Math.log(freq)) * idf;
      }
    }

    const titleLower = d.title.toLowerCase();
    const textLower = d.text.toLowerCase();
    for (const t of qTokens) {
      if (titleLower.includes(t)) score += 3.5;
    }
    if (phrase.length > 4 && `${titleLower} ${textLower}`.includes(phrase)) {
      score += 8;
    }

    if (score > 0) {
      ranked.push({ ...d, score: Number(score.toFixed(2)) });
    }
  }

  ranked.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const topSources = ranked.slice(0, 8);

  if (topSources.length === 0) {
    return {
      answer:
        "Saya belum menemukan informasi yang relevan di database internal untuk pertanyaan tersebut. Coba gunakan kata kunci lain seperti nama dosen, topik riset, SOP, PPEPP, atau mitra.",
      sources: [],
      totalDocs: allDocs.length,
    };
  }

  const grouped = new Map<string, RagDocument[]>();
  for (const s of topSources) {
    const list = grouped.get(s.kind) ?? [];
    list.push(s);
    grouped.set(s.kind, list);
  }

  const lines: string[] = [
    `Ditemukan ${topSources.length} sumber paling relevan untuk pertanyaan: "${question}".`,
    "",
  ];

  for (const [kind, items] of grouped.entries()) {
    lines.push(`**${kind}**`);
    for (const item of items.slice(0, 3)) {
      lines.push(`- ${item.title}: ${item.text.slice(0, 260).trim()}`);
    }
    lines.push("");
  }

  lines.push(
    "Catatan: Jawaban ini disusun secara deterministik dari basis data internal Lab SI ERIMP."
  );

  return {
    answer: lines.join("\n"),
    sources: topSources,
    totalDocs: allDocs.length,
  };
}
