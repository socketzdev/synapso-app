"use client";

import React, { createContext, useContext, useState } from "react";
import { Id } from "../../../../../convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Loader2 } from "lucide-react";
import { ChatSidebar } from "./chat-sidebar";
import { MessageArea } from "./message-area";
import { ThreadPanel } from "./thread-panel";
import { AnimatePresence, motion } from "framer-motion";

interface ChatContextType {
  teamId: Id<"teams">;
  activeChannelId: Id<"channels"> | null;
  setActiveChannelId: (id: Id<"channels">) => void;
  selectedThreadId: Id<"channelMessages"> | null;
  setSelectedThreadId: (id: Id<"channelMessages"> | null) => void;
}

const ChatContext = createContext<ChatContextType | null>(null);

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) throw new Error("useChat must be used within TeamChatProvider");
  return context;
};

interface TeamChatLayoutProps {
  teamId: Id<"teams">;
}

export function TeamChatLayout({ teamId }: TeamChatLayoutProps) {
  const [activeChannelId, setActiveChannelId] = useState<Id<"channels"> | null>(null);
  const [selectedThreadId, setSelectedThreadId] = useState<Id<"channelMessages"> | null>(null);

  const channels = useQuery(api.teamChat.listChannels, { teamId });

  // Seleciona o canal "geral" por padrão se nenhum estiver selecionado
  React.useEffect(() => {
    if (!activeChannelId && channels && channels.length > 0) {
      const general = channels.find(c => c.name === "geral") || channels[0];
      setActiveChannelId(general._id);
    }
  }, [channels, activeChannelId]);

  if (!channels) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <ChatContext.Provider value={{ 
      teamId, 
      activeChannelId, 
      setActiveChannelId,
      selectedThreadId,
      setSelectedThreadId
    }}>
      <div className="flex h-full w-full overflow-hidden bg-background text-foreground">
        {/* Sidebar de Canais */}
        <ChatSidebar />

        {/* Área Principal de Chat */}
        <main className="flex flex-1 flex-col overflow-hidden border-x border-white/5 relative">
          {activeChannelId ? (
            <MessageArea channelId={activeChannelId} />
          ) : (
            <div className="flex flex-1 items-center justify-center text-muted-foreground italic">
              Selecione um canal para começar...
            </div>
          )}
        </main>

        {/* Painel de Threads (Estilo Slack) */}
        <AnimatePresence>
          {selectedThreadId && (
            <motion.aside
              initial={{ x: 350, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 350, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-[400px] border-l border-white/5 bg-card/30"
            >
              <ThreadPanel messageId={selectedThreadId} onClose={() => setSelectedThreadId(null)} />
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </ChatContext.Provider>
  );
}
