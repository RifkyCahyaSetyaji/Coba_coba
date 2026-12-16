import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lab SI ERIMP — Enterprise Research & Innovation Platform",
  description:
    "Platform terpadu Laboratorium Sistem Informasi untuk riset, layanan profesional, praktikum, mutu PPEPP, RKAT, Knowledge Graph, dan Chatbot RAG.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
