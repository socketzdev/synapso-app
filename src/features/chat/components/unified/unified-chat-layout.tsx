"use client";

import React from "react";
import { ChatProvider } from "../../context/chat-context";
import { UnifiedSidebar } from "./unified-sidebar";
import { UnifiedMessageArea } from "./unified-message-area";
import { UnifiedThreadPanel } from "./unified-thread-panel";
import { usePathname } from "next/navigation";
import { UserSync } from "./user-sync";

import { useTheme } from "next-themes";

export function UnifiedChatLayout({ children }: { children?: React.ReactNode }) {
  const pathname = usePathname();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const isBaseChat = pathname === "/dashboard/chat";

  return (
    <ChatProvider>
      <UserSync />
      <div className={cn(
        "flex flex-1 h-full overflow-hidden scrollbar-none transition-colors duration-200",
        isDark ? "bg-zinc-950/40" : "bg-zinc-100/40"
      )}>
        <UnifiedSidebar />
        <main className="flex-1 flex overflow-hidden relative scrollbar-none">
          {isBaseChat ? <UnifiedMessageArea /> : children}
          <UnifiedThreadPanel />
        </main>
      </div>
    </ChatProvider>
  );
}

import { cn } from "@/lib/utils";
