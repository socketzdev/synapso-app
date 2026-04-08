import { preloadQuery } from "convex/nextjs";
import { ChatView } from "@/features/chat/components/chat-view";
import { api } from "../../../../../../convex/_generated/api";
import { withAuth } from "@workos-inc/authkit-nextjs";

interface PageProps {
  params: Promise<{ threadId: string }>;
}

const page = async ({ params }: PageProps) => {
  const { threadId } = await params;

  const { accessToken } = await withAuth({ ensureSignedIn: true });

  const preloadedChatThread = await preloadQuery(
    api.chat.getThread,
    { threadId },
    { token: accessToken },
  );

  return <ChatView preloadedChatThread={preloadedChatThread} />;
};

export default page;
