"use client";

import React from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { useUnifiedChat } from "../../context/chat-context";
import { 
  Hash, 
  Lock, 
  Plus, 
  ChevronRight,
  SquarePen,
  ChevronDown,
  Columns,
  Clock,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function UnifiedSidebar() {
  const router = useRouter();
  const { 
    teamId, 
    activeChannelId, 
    setActiveChannelId,
    setSelectedThreadId
  } = useUnifiedChat();
  
  const getOrCreateDirectChannel = useMutation(api.teamChat.getOrCreateDirectChannel);
  
  const me = useQuery(api.teamChat.getMe);
  const activeTeam = useQuery(api.teams.get, teamId ? { id: teamId } : "skip");
  const channels = useQuery(api.teamChat.listChannels, teamId ? { teamId } : "skip");

  const bgColor = "#111111";
  const textColor = "#EEEEEE";
  const mutedTextColor = "#9A9A9A"; // Just a bit darker than #EEEEEE for hierarchy

  if (!activeTeam) return <div className={`w-64 bg-[${bgColor}] border-r border-white/5 shadow-2xl`} />;

  return (
    <div className={cn(
      "w-64 flex flex-col h-full shrink-0 border-r border-white/5 antialiased transition-colors duration-200",
      `bg-[${bgColor}] text-[${textColor}]`
    )} style={{ backgroundColor: bgColor, color: textColor }}>
      
      {/* Precision Header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-white/[0.03]">
        <h1 className="text-[16px] font-bold tracking-tight text-[#EEEEEE]">Chat</h1>
        <div className="flex items-center gap-0.5 bg-white/[0.03] rounded-md p-1 border border-white/[0.05] hover:bg-white/[0.06] transition-all cursor-pointer group">
          <SquarePen className="size-3.5 text-[#EEEEEE]/70 group-hover:text-[#EEEEEE]" />
          <ChevronDown className="size-2.5 text-[#EEEEEE]/30" />
        </div>
      </div>

      <ScrollArea className="flex-1 px-2.5 py-4">
        <div className="space-y-7">
          {/* Favorites */}
          <section>
            <div className="px-3 mb-1.5 flex items-center gap-2 group cursor-pointer hover:text-white transition-colors">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9A9A9A]">Favorites</span>
            </div>
            {/* Favorites placeholder */}
          </section>

          {/* Channels */}
          <section>
            <div className="flex items-center gap-1 px-3 mb-1.5 group cursor-pointer hover:text-white transition-colors">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9A9A9A]">Channels</span>
              <ChevronRight className="size-2.5 text-[#9A9A9A] opacity-40 group-hover:opacity-100" />
            </div>
            <div className="space-y-[1px]">
              {channels?.filter(c => !c.name.startsWith("dm_")).map((channel) => (
                <button
                  key={channel._id}
                  onClick={() => {
                    setActiveChannelId(channel._id);
                    setSelectedThreadId(null);
                    router.push(`/dashboard/chat`);
                  }}
                  className={cn(
                    "w-full px-3 py-1 flex items-center gap-2 rounded-md transition-all group relative text-left",
                    activeChannelId === channel._id 
                      ? "bg-white/[0.08] text-[#EEEEEE] font-semibold" 
                      : "text-[#9A9A9A] hover:bg-white/[0.03] hover:text-[#EEEEEE]"
                  )}
                >
                  <Hash className="size-3.5 opacity-50 shrink-0" />
                  <span className="text-[13px] truncate flex-1">{channel.name}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Direct Messages */}
          <section>
             <div className="px-3 mb-1.5 flex items-center gap-2 group cursor-pointer hover:text-white transition-colors">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9A9A9A]">Direct Messages</span>
            </div>
            <div className="space-y-[1px]">
              {me && (
                <button
                  onClick={async () => {
                    if (!teamId) return;
                    try {
                      const channelId = await getOrCreateDirectChannel({ teamId, targetUserId: me.userId });
                      setActiveChannelId(channelId);
                      setSelectedThreadId(null);
                      router.push(`/dashboard/chat`);
                    } catch (e) {
                      toast.error("Error opening self DM");
                    }
                  }}
                  className={cn(
                    "w-full px-3 py-1.5 flex items-center gap-2.5 rounded-md transition-all group relative text-left",
                    "bg-white/[0.06] text-[#EEEEEE] border border-white/[0.03] shadow-sm"
                  )}
                >
                  <div className="relative shrink-0">
                    <Avatar className="size-5 border border-white/10 rounded-full">
                      <AvatarImage src={me.pictureUrl} />
                      <AvatarFallback className="bg-indigo-500/20 text-[9px] text-indigo-200 font-bold">
                        {me.name?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full bg-[#2bac76] border-2 border-[#111111]" />
                  </div>
                  <div className="flex items-center gap-1 truncate">
                    <span className="text-[13px] font-bold tracking-tight">{me.name}</span>
                    <span className="text-[10px] text-[#9A9A9A] font-medium">— You</span>
                  </div>
                </button>
              )}
              
              <button 
                className="w-full px-3 py-1.5 flex items-center gap-2.5 text-[#9A9A9A] hover:bg-white/[0.03] hover:text-[#EEEEEE] rounded-md transition-all group mt-1"
              >
                <Plus className="size-3.5 opacity-40 shrink-0" />
                <span className="text-[13px] font-medium">New message</span>
              </button>
            </div>
          </section>
        </div>
      </ScrollArea>

      {/* Toolbar */}
      <div className="p-3.5 mt-auto border-t border-white/[0.03] flex items-center justify-between bg-[#111111]">
        <div className="flex items-center gap-1 bg-white/[0.02] rounded-md p-0.5 border border-white/[0.04] shadow-inner">
          <Button variant="ghost" size="icon" className="size-6 rounded-sm hover:bg-white/[0.04] text-[#9A9A9A] hover:text-[#EEEEEE]">
            <Columns className="size-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="size-6 rounded-sm hover:bg-white/[0.04] text-[#9A9A9A] hover:text-[#EEEEEE]">
            <Clock className="size-3.5" />
          </Button>
        </div>
        <Button variant="ghost" size="icon" className="size-7 rounded-sm hover:bg-white/[0.03] text-[#9A9A9A] hover:text-[#EEEEEE]">
          <Settings className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}

// Dropdown Helper
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function DropdownMenuWrapper({ teams, activeTeam, setTeamId }: any) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-9 px-1.5 hover:bg-white/[0.03] text-[#EEEEEE] gap-2 transition-all group">
          <div className={cn("size-5.5 rounded-md border border-white/10 flex items-center justify-center text-[10px] font-black group-hover:border-white/20 transition-all", activeTeam.color || "bg-primary")}>
            {activeTeam.name.charAt(0).toUpperCase()}
          </div>
          <span className="font-bold text-[14px] truncate max-w-[140px] tracking-tight">{activeTeam.name}</span>
          <ChevronDown className="size-3 opacity-30 group-hover:opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64 bg-[#111111] border-white/5 text-[#EEEEEE] shadow-2xl">
        <div className="px-2 py-1.5 text-[10px] font-black text-[#9A9A9A] uppercase tracking-widest">Select Team</div>
        {teams?.map((t: any) => (
          <DropdownMenuItem 
            key={t._id} 
            onClick={() => setTeamId(t._id)}
            className="flex items-center gap-2 cursor-pointer hover:bg-white/5 transition-colors"
          >
            <div className={cn("size-5 rounded flex items-center justify-center text-[8px] font-black", t.color || "bg-indigo-500")}>
              {t.name.charAt(0).toUpperCase()}
            </div>
            <span className="truncate text-sm font-medium">{t.name}</span>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator className="bg-white/5" />
        <DropdownMenuItem className="flex items-center gap-2 cursor-pointer hover:bg-white/5 text-primary transition-colors text-sm font-bold">
          <Plus className="size-4" />
          <span>New Team</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
