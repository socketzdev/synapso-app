"use client";

import React from "react";
import { ChatProvider } from "../../context/chat-context";
import { UnifiedSidebar } from "./unified-sidebar";
import { UnifiedMessageArea } from "./unified-message-area";
import { UnifiedThreadPanel } from "./unified-thread-panel";
import { usePathname } from "next/navigation";
import { UserSync } from "./user-sync";

export function UnifiedChatLayout({ children }: { children?: React.ReactNode }) {
  const pathname = usePathname();
  const isBaseChat = pathname === "/dashboard/chat";

  return (
    <ChatProvider>
      <UserSync />
      <div className="flex flex-1 h-full overflow-hidden bg-zinc-950/40">
        <UnifiedSidebar />
        <main className="flex-1 flex overflow-hidden relative">
          {isBaseChat ? <UnifiedMessageArea /> : children}
          <UnifiedThreadPanel />
        </main>
      </div>
    </ChatProvider>
  );
}
