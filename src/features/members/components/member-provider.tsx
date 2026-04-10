"use client";

import React, { createContext, useContext, ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import type { Member } from "@/features/members/lib/types";

interface MemberContextType {
  members: Member[];
  isLoading: boolean;
  getMemberById: (id: string) => Member | undefined;
}

const MemberContext = createContext<MemberContextType | undefined>(undefined);

export function MemberProvider({ children }: { children: ReactNode }) {
  const trpc = useTRPC();
  
  // Fetch members once at the top level
  const { data, isLoading } = useQuery(
    trpc.organization.listMembers.queryOptions({ limit: 100 })
  );

  const members = (data?.items ?? []) as Member[];

  const getMemberById = (id: string) => {
    return members.find((m) => m.id === id);
  };

  return (
    <MemberContext.Provider value={{ members, isLoading, getMemberById }}>
      {children}
    </MemberContext.Provider>
  );
}

export function useMembers() {
  const context = useContext(MemberContext);
  if (context === undefined) {
    throw new Error("useMembers must be used within a MemberProvider");
  }
  return context;
}
