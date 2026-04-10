"use client";

import { useQuery } from "convex/react";
import { useParams } from "next/navigation";
import { api } from "../../../../../../convex/_generated/api";
import { Id } from "../../../../../../convex/_generated/dataModel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Loader2, Users } from "lucide-react";

export default function TeamDetailsPage() {
  const params = useParams();
  const teamId = params.teamId as Id<"teams">;
  
  const team = useQuery(api.teams.get, { id: teamId });

  if (team === undefined) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (team === null) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center">
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">Team not found</h2>
          <p className="text-sm text-muted-foreground">The team you are looking for does not exist or has been deleted.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 p-8 space-y-8 animate-in fade-in transition-all">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">{team.name}</h1>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="font-mono">
              {teamId}
            </Badge>
            <span className="text-sm text-muted-foreground flex items-center gap-1.5">
              <Users className="size-3.5" />
              {team.memberCount} members
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className="space-y-4">
            <h2 className="text-lg font-semibold border-b pb-2">Description</h2>
            <p className="text-muted-foreground leading-relaxed">
              {team.description || "No description provided for this team."}
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold border-b pb-2">Members</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {team.members.map((userId) => (
                <div key={userId} className="flex items-center gap-3 p-4 rounded-lg border bg-card/50 transition-colors hover:bg-card">
                  <Avatar className="size-10">
                    <AvatarImage src={`https://avatar.vercel.sh/${userId}`} />
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                  <div className="overflow-hidden">
                    <p className="text-sm font-medium truncate">{userId}</p>
                    <p className="text-xs text-muted-foreground">{userId === team.ownerId ? "Owner" : "Member"}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <div className="p-6 rounded-xl border bg-muted/30 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">About this team</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Owner ID:</span>
                <span className="font-medium truncate ml-4">{team.ownerId}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Visibility:</span>
                <span className="font-medium">Private</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
