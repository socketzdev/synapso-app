"use client";

import * as React from "react";
import { TeamSidebar } from "@/features/teams/components/team-sidebar";
import { TeamGrid } from "@/features/teams/components/team-grid";
import { PeopleGrid } from "@/features/teams/components/people-grid";
import { CreateTeamModal } from "@/features/teams/components/create-team-modal";

export default function TeamsPage() {
  const [activeTab, setActiveTab] = React.useState("all-teams");
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  return (
    <div className="flex size-full overflow-hidden">
      <TeamSidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onCreateClick={() => setIsModalOpen(true)}
      />
      
      <main className="flex flex-1 overflow-hidden">
        {activeTab === "all-teams" && <TeamGrid />}
        {activeTab === "all-people" && <PeopleGrid />}
        {activeTab === "analytics" && (
          <div className="flex flex-1 items-center justify-center text-muted-foreground italic">
            Analytics section coming soon...
          </div>
        )}
      </main>

      <CreateTeamModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
