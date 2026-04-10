"use client";

import { TeamGrid } from "@/features/teams/components/team-grid";
import { PeopleGrid } from "@/features/teams/components/people-grid";
import { useTeamsShell } from "./teams-shell";

export default function TeamsPage() {
  const { activeTab } = useTeamsShell();

  return (
    <>
      {activeTab === "all-teams" && <TeamGrid />}
      {activeTab === "all-people" && <PeopleGrid />}
      {activeTab === "analytics" && (
        <div className="flex flex-1 items-center justify-center text-muted-foreground italic">
          Analytics section coming soon...
        </div>
      )}
    </>
  );
}
