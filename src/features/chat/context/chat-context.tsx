"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Id } from "../../../../convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

interface ChatContextType {
  teamId: Id<"teams"> | null;
  setTeamId: (id: Id<"teams"> | null) => void;
  activeChannelId: Id<"channels"> | null;
  setActiveChannelId: (id: Id<"channels"> | null) => void;
  selectedThreadId: Id<"channelMessages"> | null;
  setSelectedThreadId: (id: Id<"channelMessages"> | null) => void;
  currentUserId: Id<"users"> | null;
  isThreadOpen: boolean;
  closeThread: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [teamId, setTeamId] = useState<Id<"teams"> | null>(null);
  const [activeChannelId, setActiveChannelId] = useState<Id<"channels"> | null>(null);
  const [selectedThreadId, setSelectedThreadId] = useState<Id<"channelMessages"> | null>(null);

  // Auto-select first team if none selected
  const teams = useQuery(api.teams.listAll);
  const me = useQuery(api.teamChat.getMe);
  
  useEffect(() => {
    if (!teamId && teams && teams.length > 0) {
      setTeamId(teams[0]._id as Id<"teams">);
    }
  }, [teams, teamId]);

  const closeThread = () => setSelectedThreadId(null);

  return (
    <ChatContext.Provider
      value={{
        teamId,
        setTeamId,
        activeChannelId,
        setActiveChannelId,
        selectedThreadId,
        setSelectedThreadId,
        currentUserId: me?._id || null,
        isThreadOpen: !!selectedThreadId,
        closeThread,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useUnifiedChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useUnifiedChat must be used within a ChatProvider");
  }
  return context;
}
