"use client";

import * as React from "react";
import { TeamSidebar } from "@/features/teams/components/team-sidebar";
import { CreateTeamModal } from "@/features/teams/components/create-team-modal";

type TeamsShellContextValue = {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  openCreateTeamModal: () => void;
};

const TeamsShellContext = React.createContext<TeamsShellContextValue | null>(
  null,
);

export function useTeamsShell() {
  const ctx = React.useContext(TeamsShellContext);
  if (!ctx) {
    throw new Error("useTeamsShell must be used within TeamsShell");
  }
  return ctx;
}

export function TeamsShell({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = React.useState("all-teams");
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  const value = React.useMemo(
    () => ({
      activeTab,
      setActiveTab,
      openCreateTeamModal: () => setIsModalOpen(true),
    }),
    [activeTab],
  );

  return (
    <TeamsShellContext.Provider value={value}>
      <div className="flex size-full min-h-0 overflow-hidden">
        <TeamSidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onCreateClick={() => setIsModalOpen(true)}
        />
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {children}
        </main>
        <CreateTeamModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      </div>
    </TeamsShellContext.Provider>
  );
}
