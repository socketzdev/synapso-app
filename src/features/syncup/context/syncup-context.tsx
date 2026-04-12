"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";

interface SyncUpContextType {
  activeRoomId: string | null;
  activeCallId: Id<"calls"> | null;
  isMinimized: boolean;
  startCall: (channelId: string) => Promise<void>;
  joinCall: (callId: Id<"calls">, channelId: string) => Promise<void>;
  leaveCall: () => Promise<void>;
  setMinimized: (minimized: boolean) => void;
}

const SyncUpContext = createContext<SyncUpContextType | undefined>(undefined);

export function SyncUpProvider({ children }: { children: ReactNode }) {
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [activeCallId, setActiveCallId] = useState<Id<"calls"> | null>(null);
  const [isMinimized, setIsMinimized] = useState(false);

  const convexStartCall = useMutation(api.syncup.startCall);
  const convexJoinCall = useMutation(api.syncup.joinCall);
  const convexLeaveCall = useMutation(api.syncup.leaveCall);

  const startCall = async (channelId: string) => {
    const callId = await convexStartCall({ channelId: channelId as any });
    setActiveCallId(callId);
    setActiveRoomId(channelId);
    setIsMinimized(false);
  };

  const joinCall = async (callId: Id<"calls">, channelId: string) => {
    await convexJoinCall({ callId });
    setActiveCallId(callId);
    setActiveRoomId(channelId);
    setIsMinimized(false);
  };

  const leaveCall = async () => {
    if (activeCallId) {
      await convexLeaveCall({ callId: activeCallId });
    }
    setActiveRoomId(null);
    setActiveCallId(null);
    setIsMinimized(false);
  };

  return (
    <SyncUpContext.Provider
      value={{
        activeRoomId,
        activeCallId,
        isMinimized,
        startCall,
        joinCall,
        leaveCall,
        setMinimized: setIsMinimized,
      }}
    >
      {children}
    </SyncUpContext.Provider>
  );
}

export function useSyncUp() {
  const context = useContext(SyncUpContext);
  if (context === undefined) {
    throw new Error("useSyncUp must be used within a SyncUpProvider");
  }
  return context;
}
