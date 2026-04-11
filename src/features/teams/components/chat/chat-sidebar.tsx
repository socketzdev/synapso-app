"use client";

import React from "react";
import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { useChat } from "./team-chat-layout";
import { 
  Hash, 
  Lock, 
  Plus, 
  ChevronDown, 
  Users, 
  Bot, 
  Settings,
  Circle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { NotificationCenter } from "./notification-center";

export function ChatSidebar() {
  const { teamId, activeChannelId, setActiveChannelId } = useChat();
  
  const team = useQuery(api.teams.get, { id: teamId });
  const channels = useQuery(api.teamChat.listChannels, { teamId });
  const members = useQuery(api.teams.getMembers, { teamId });
  const presence = useQuery(api.teamChat.listPresence, { teamId });
  const agents = useQuery(api.agentsCreation.listOrgAgents, {}); // Assume que existe

  if (!team) return <div className="w-64 bg-background border-r" />;

  const getPresenceStatus = (userId: string) => {
    const p = presence?.find(p => p.userId === userId);
    return p?.status || "offline";
  };

  return (
    <div className="w-64 flex flex-col bg-background border-r border-white/5 h-full shrink-0">
      {/* Team Header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-white/5 hover:bg-white/5 cursor-pointer transition-all group">
        <div className="flex items-center gap-2 overflow-hidden flex-1">
          <div className={cn("size-7 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-lg ring-1 ring-white/10", team.color || "bg-indigo-500")}>
            {team.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col min-w-0">
            <h2 className="font-bold text-sm truncate group-hover:text-primary transition-colors">{team.name}</h2>
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Circle className="size-1.5 fill-green-500 text-green-500" />
              <span>Online</span>
            </div>
          </div>
          <ChevronDown className="size-3 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        
        <div className="flex items-center gap-1 ml-2">
          <NotificationCenter />
          <Button variant="ghost" size="icon-sm" className="size-8 rounded-lg hover:bg-white/5">
            <Settings className="size-4 text-muted-foreground hover:text-foreground transition-colors" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 space-y-6">
        {/* Canais */}
        <section>
          <div className="px-4 mb-2 flex items-center justify-between group">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Channels</h3>
            <Button variant="ghost" size="icon" className="size-5 opacity-0 group-hover:opacity-100 transition-opacity">
              <Plus className="size-3" />
            </Button>
          </div>
          <div className="space-y-[1px]">
            {channels?.map((channel) => (
              <button
                key={channel._id}
                onClick={() => setActiveChannelId(channel._id)}
                className={cn(
                  "w-full px-4 py-1.5 flex items-center gap-2 text-sm transition-colors",
                  activeChannelId === channel._id 
                    ? "bg-primary/20 text-primary font-medium" 
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                )}
              >
                {channel.type === "public" ? <Hash className="size-4" /> : <Lock className="size-4" />}
                <span className="truncate">{channel.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Agentes de IA */}
        <section>
          <div className="px-4 mb-2 flex items-center justify-between group">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">AI Agents</h3>
            <Bot className="size-3 text-muted-foreground" />
          </div>
          <div className="space-y-[1px]">
            {agents?.map((agent) => (
              <button
                key={agent._id}
                className="w-full px-4 py-1.5 flex items-center gap-3 text-sm text-muted-foreground hover:bg-white/5 hover:text-foreground transition-colors group"
              >
                <Avatar className="size-5 border border-white/10 group-hover:border-primary/50 transition-colors">
                  <AvatarImage src={agent.avatar} />
                  <AvatarFallback className="text-[8px] bg-primary/20">AI</AvatarFallback>
                </Avatar>
                <span className="truncate">{agent.name}</span>
                <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                  @agent
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Membros */}
        <section>
          <div className="px-4 mb-2 flex items-center justify-between group">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Members</h3>
            <Users className="size-3 text-muted-foreground" />
          </div>
          <div className="space-y-[1px]">
            {members?.map((member) => {
              const status = getPresenceStatus(member.userId);
              return (
                <div
                  key={member._id}
                  className="w-full px-4 py-1.5 flex items-center gap-3 text-sm text-muted-foreground hover:bg-white/5 transition-colors cursor-pointer group"
                >
                  <div className="relative">
                    <Avatar className="size-5 border border-white/5">
                      <AvatarImage src={`https://avatar.vercel.sh/${member.userId}`} />
                      <AvatarFallback className="text-[8px]">{member.userId.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className={cn(
                      "absolute -bottom-0.5 -right-0.5 size-2 rounded-full border-2 border-background",
                      status === "online" ? "bg-green-500" : status === "typing" ? "bg-primary animate-pulse" : "bg-muted"
                    )} />
                  </div>
                  <span className="truncate">{member.userId.slice(0, 10)}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
