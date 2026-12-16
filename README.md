# Lab SI ERIMP — Next.js + TypeScript Platform

Platform **Enterprise Research and Innovation Management Platform (ERIMP)** untuk Laboratorium Sistem Informasi yang telah direfaktor ke **Next.js (App Router) + TypeScript (`.tsx`) + Tailwind CSS** dengan arsitektur UI/UX yang lebih jelas dan terstruktur.

## Perbaikan Utama UI/UX

- **Navigasi Terstruktur (Collapsible Domain Sidebar)**: 26+ modul dikelompokkan ke dalam 8 domain logis (*Ringkasan, SDM & Komunitas, Riset & Inovasi, Layanan & Kemitraan, Akademik & Talenta, Mutu & Tata Kelola, AI & Intelligence, Akun & Audit*).
- **Global Command Palette (`⌘K` / `Ctrl+K`)**: Lompat ke modul mana pun secara instan lewat keyboard.
- **Anatomi Halaman Konsisten**: Setiap modul memiliki *Header + Summary Metric Strip + Filter & Search Bar + Tabel Scannable + Slide-over Detail Drawer + Modal Create/Edit*.
- **Knowledge Graph Explorer**: Visualisasi graf entitas interaktif berbasis SVG dengan zoom, filter tipe entitas, dan panel inspektor.
- **Chatbot RAG Internal**: Antarmuka percakapan dengan filter modul, saran pertanyaan, skor relevansi, dan kartu sumber yang dapat diklik.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

### Akun Demo Default
- **Kepala Lab / Super Admin**: `admin` / `ChangeMe123!`
- **Dosen AI**: `dosen.ai` / `ChangeMe123!`
- **Mahasiswa Data**: `mhs.data` / `ChangeMe123!`

## Validasi Build

```bash
npm run typecheck
npm run build
```
