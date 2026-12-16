import { AppShell } from "@/components/AppShell";
import { KnowledgeGraphClient } from "@/components/KnowledgeGraphClient";
import { queryKnowledgeGraph } from "@/lib/intelligence";
import { requireUser } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export default async function KnowledgeGraphPage() {
  const user = await requireUser();
  const initial = queryKnowledgeGraph("");

  return (
    <AppShell user={user}>
      <KnowledgeGraphClient initialIndexed={initial.stats.indexed} />
    </AppShell>
  );
}
