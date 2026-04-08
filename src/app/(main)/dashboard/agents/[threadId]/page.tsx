import { api } from "../../../../../../convex/_generated/api";
import { AgentChatSection } from "@/features/agents/components/agent-chat-section";
import { AgentDetailsSidebar } from "@/features/agents/components/agent-details-sidebar";

interface PageProps {
  params: Promise<{ threadId: string }>;
}

import { preloadQuery } from "convex/nextjs";
import { withAuth } from "@workos-inc/authkit-nextjs";

interface PageProps {
  params: Promise<{ threadId: string }>;
}

const page = async ({ params }: PageProps) => {
  const { threadId } = await params;
  const { accessToken } = await withAuth({ ensureSignedIn: true });

  const preloadedAgent = await preloadQuery(
    api.agentsCreation.getAgentByThreadId,
    { threadId },
    { token: accessToken },
  );

  return (
    <div className="flex size-full overflow-hidden">
      <AgentChatSection threadId={threadId} />
      <AgentDetailsSidebar preloadedAgent={preloadedAgent} />
    </div>
  );
};
export default page;
