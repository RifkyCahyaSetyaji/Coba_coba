import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { ModuleWorkspace } from "@/components/ModuleWorkspace";
import { MODULE_MAP } from "@/lib/modules";
import { requireUser } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export default async function DynamicModulePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const user = await requireUser();
  const { slug } = await params;
  const mod = MODULE_MAP[slug];

  if (!mod) {
    notFound();
  }

  return (
    <AppShell user={user}>
      <ModuleWorkspace mod={mod} />
    </AppShell>
  );
}
