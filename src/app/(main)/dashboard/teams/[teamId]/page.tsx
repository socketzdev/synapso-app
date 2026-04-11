"use client";

import { useParams } from "next/navigation";
import { Id } from "../../../../../../convex/_generated/dataModel";
import { TeamChatLayout } from "@/features/teams/components/chat/team-chat-layout";

export default function TeamDetailsPage() {
  const params = useParams();
  const teamId = params.teamId as Id<"teams">;
  
  return <TeamChatLayout teamId={teamId} />;
}
