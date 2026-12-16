import { AppShell } from "@/components/AppShell";
import { RagChatbotClient } from "@/components/RagChatbotClient";
import { buildRagCorpus } from "@/lib/intelligence";
import { requireUser } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export default async function RagChatbotPage() {
  const user = await requireUser();
  const docs = buildRagCorpus();

  return (
    <AppShell user={user}>
      <RagChatbotClient totalDocs={docs.length} />
    </AppShell>
  );
}
