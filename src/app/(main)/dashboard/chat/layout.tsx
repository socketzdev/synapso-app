import { UnifiedChatLayout } from "@/features/chat/components/unified/unified-chat-layout";
import React from "react";

const layout = ({ children }: { children: React.ReactNode }) => {
  return <UnifiedChatLayout>{children}</UnifiedChatLayout>;
};

export default layout;
