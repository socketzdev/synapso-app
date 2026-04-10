"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { 
  Users, 
  User, 
  BarChart3, 
  Plus, 
  ChevronDown,
  UserPlus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { getIcon } from "@/components/icon-picker";


interface TeamSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onCreateClick: () => void;
}

export function TeamSidebar({ activeTab, setActiveTab, onCreateClick }: TeamSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const myTeams = useQuery(api.teams.getMyTeams);
  const allPeople = useQuery(api.teams.listAllMembers);

  const isTeamsListRoute =
    pathname === "/dashboard/teams" || pathname === "/dashboard/teams/";

  const categories = [
    { id: "all-teams", name: "All Teams", icon: Users },
    { id: "all-people", name: "All People", icon: User },
    { id: "analytics", name: "Analytics", icon: BarChart3 },
  ];

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r bg-background">
      <div className="flex h-12 items-center justify-between px-4 border-b">
        <h2 className="text-sm font-semibold">Teams</h2>
        <div className="flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-7 px-1.5 flex items-center gap-0.5 hover:bg-accent/50 group"
              >
                <Plus className="size-4" />
                <ChevronDown className="size-3 text-muted-foreground group-hover:text-foreground transition-colors" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-[#141414] border-white/10 text-white">
              <DropdownMenuItem 
                onClick={onCreateClick}
                className="gap-3 cursor-pointer focus:bg-white/10"
              >
                <Plus className="size-4" />
                <span className="text-sm">Create Team</span>
              </DropdownMenuItem>
              <DropdownMenuItem 
                className="gap-3 cursor-pointer focus:bg-white/10"
              >
                <UserPlus className="size-4" />
                <span className="text-sm">Invite People</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <div className="px-2 space-y-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setActiveTab(cat.id);
                if (!isTeamsListRoute) {
                  router.push("/dashboard/teams");
                }
              }}
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors cursor-pointer",
                activeTab === cat.id && isTeamsListRoute
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground",
              )}
            >
              <cat.icon className="size-4" />
              <span className="flex-1 text-left">{cat.name}</span>
              <span className="text-[10px] text-muted-foreground/50 tabular-nums">
                {cat.id === "all-teams"
                  ? (myTeams?.length || 0)
                  : cat.id === "all-people"
                    ? (allPeople?.length ?? "")
                    : ""}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-8 px-4">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
            My Teams
          </h3>
          <div className="mt-2 space-y-1">
            {myTeams?.map((team: any) => {
              const Icon = getIcon(team.icon);
              const teamPath = `/dashboard/teams/${team._id}`;
              const isTeamRoute = pathname === teamPath;
              return (
                <button
                  key={team._id}
                  type="button"
                  onClick={() => router.push(teamPath)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors cursor-pointer",
                    isTeamRoute
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground",
                  )}
                >
                  <div className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded text-white font-bold",
                    team.color || "bg-indigo-500"
                  )}>
                    <Icon className="size-3" />
                  </div>
                  <span className="truncate flex-1 text-left">{team.name}</span>
                </button>
              );
            })}
            {myTeams?.length === 0 && (
              <p className="px-3 py-2 text-xs text-muted-foreground/50 italic">
                No teams yet
              </p>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
