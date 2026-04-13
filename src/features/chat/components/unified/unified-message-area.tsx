"use client";

import React, { useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { useTheme } from "next-themes";
import { api } from "../../../../../convex/_generated/api";
import { useUnifiedChat } from "../../context/chat-context";
import { UnifiedMessageList } from "./unified-message-list";
import { UnifiedChatInput } from "./unified-chat-input";
import { 
  Hash, 
  Search, 
  Settings, 
  MessageSquare, 
  Star, 
  Phone, 
  Video, 
  Info,
  MoreVertical,
  Activity,
  MoreHorizontal,
  PhoneCall
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Id } from "../../../../../convex/_generated/dataModel";
import { cn } from "@/lib/utils";
import { useSyncUp } from "@/features/syncup/context/syncup-context";
import { useProfileStore } from "@/features/members/hooks/use-profile-store";

export function UnifiedMessageArea() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { activeChannelId, setActiveChannelId, teamId } = useUnifiedChat();
  const { startCall } = useSyncUp();
  const { open } = useProfileStore();
  
  const channel = useQuery(api.teamChat.getChannel, activeChannelId ? { id: activeChannelId } : "skip");
  const channels = useQuery(api.teamChat.listChannels, teamId ? { teamId } : "skip");
  const presence = useQuery(api.teamChat.listPresence, teamId ? { teamId } : "skip");
  const me = useQuery(api.teamChat.getMe);
  const toggleFavorite = useMutation(api.teamChat.toggleFavorite);

  // Auto-select general channel if none active
  useEffect(() => {
    if (!activeChannelId && channels && channels.length > 0) {
      const general = channels.find(c => c.name.toLowerCase() === "geral") || channels[0];
      setActiveChannelId(general._id as Id<"channels">);
    }
  }, [activeChannelId, channels, setActiveChannelId]);

  if (!activeChannelId) {
    return (
      <div className={cn(
        "flex-1 flex flex-col items-center justify-center text-center p-8 backdrop-blur-sm transition-colors duration-200",
        isDark ? "bg-[#0A0A0A]/20" : "bg-white/20"
      )}>
         <div className="size-20 rounded-3xl bg-primary/10 flex items-center justify-center mb-6 border border-primary/20 shadow-[0_0_30px_rgba(var(--primary),0.1)]">
            <MessageSquare className="size-10 text-primary" />
         </div>
         <h2 className="text-2xl font-semibold mb-2 text-foreground tracking-tight">Select a conversation</h2>
         <p className="text-muted-foreground max-w-sm text-sm font-medium">
           Choose a channel or team member from the sidebar to start collaborating.
         </p>
      </div>
    );
  }

  if (!channel) return <div className="flex-1 bg-zinc-950/20" />;

  const activeInChannel = presence?.filter(p => p.channelId === activeChannelId && (p.status === "online" || p.status === "typing")) || [];
  
  // Combine real presence with a fallback for "me"
  const displayUsers = [...activeInChannel];
  if (me && !displayUsers.find(p => p.userId === me.userId)) {
    displayUsers.push({
      _id: "me" as any,
      userId: me.userId,
      status: "online",
      channelId: activeChannelId as any,
      lastSeen: Date.now(),
      teamId: teamId as any,
      pictureUrl: me.pictureUrl,
      name: me.name
    });
  }

  const handleToggleFavorite = async () => {
    try {
      await toggleFavorite({ id: channel._id });
    } catch (error) {
      console.error("Failed to toggle favorite:", error);
    }
  };

  const isSelfDM = channel.name.startsWith("dm_self_");
  const displayName = isSelfDM ? `${me?.name} (You)` : channel.name;

  return (
    <div className={cn(
      "flex-1 flex flex-col min-w-0 relative overflow-hidden transition-colors duration-200",
      isDark ? "bg-[#0A0A0A]" : "bg-white"
    )}>
      {/* Header Area */}
      <header className={cn(
        "h-12 px-4 flex items-center justify-between border-b backdrop-blur-md z-10 shrink-0 transition-colors duration-200",
        isDark ? "border-white/5 bg-[#0A0A0A]/60" : "border-black/5 bg-white/60"
      )}>
        <div className="flex items-center gap-2 overflow-hidden">
          {isSelfDM ? (
            <div className="relative">
              <Avatar className={cn(
                "size-8 rounded-full border transition-colors",
                isDark ? "border-white/10" : "border-black/10"
              )}>
                <AvatarImage src={me?.pictureUrl} />
                <AvatarFallback className="bg-primary/10 text-primary font-semibold text-[10px]">
                  {displayName.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="absolute bottom-0 right-0 size-2.5 bg-green-500 rounded-full border-2 border-zinc-950" />
            </div>
          ) : (
            <div className="flex items-center justify-center size-7">
              <Hash className={cn("size-4.5", isDark ? "text-white/40" : "text-zinc-400")} />
            </div>
          )}
          
          <div className="flex items-center gap-1.5 min-w-0">
            <h2 className={cn(
              "font-semibold text-[14px] truncate transition-colors",
              isDark ? "text-white" : "text-zinc-900"
            )}>{displayName}</h2>
            <div className="flex items-center gap-0.5 ml-0.5">
              <Button variant="ghost" size="icon" className={cn(
                "size-6 transition-colors",
                isDark ? "text-muted-foreground hover:text-white" : "text-zinc-500 hover:text-zinc-900"
              )}>
                <MoreHorizontal className="size-3.5" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleToggleFavorite}
                className={cn(
                  "size-6 transition-colors",
                  channel.isFavorite ? "text-yellow-500 hover:text-yellow-600" : (isDark ? "text-muted-foreground hover:text-white" : "text-zinc-500 hover:text-zinc-900")
                )}
              >
                <Star className={cn("size-3.5", channel.isFavorite && "fill-current")} />
              </Button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
           {displayUsers.length > 0 && (
             <div className="flex -space-x-1.5 items-center mr-3">
                {displayUsers.slice(0, 5).map((p: any) => (
                   <Avatar 
                     key={p._id} 
                     onClick={() => open(p.userId)}
                     className={cn(
                       "size-6.5 border-2 rounded-full shadow-sm ring-1 transition-colors cursor-pointer hover:scale-110 active:scale-95 z-10 hover:z-20",
                       isDark ? "border-zinc-950 ring-white/5 bg-zinc-800" : "border-white ring-black/5 bg-zinc-100"
                     )}
                   >
                      <AvatarImage src={p.pictureUrl} className="object-cover" />
                      <AvatarFallback className="text-[9px] bg-primary/20 text-primary font-medium flex items-center justify-center">
                        {(p.name || p.userId).slice(0, 1).toUpperCase()}
                      </AvatarFallback>
                   </Avatar>
                ))}
                {displayUsers.length > 5 && (
                  <div className={cn(
                    "size-6.5 rounded-full bg-primary/10 border-2 flex items-center justify-center text-[9px] text-primary font-semibold shadow-sm z-10 transition-colors",
                    isDark ? "border-zinc-900" : "border-white"
                  )}>
                     +{displayUsers.length - 5}
                  </div>
                )}
             </div>
           )}

           <div className={cn(
             "h-5 w-[1px] mx-1.5 transition-colors",
             isDark ? "bg-white/5" : "bg-black/5"
           )} />

           <Button 
             variant="ghost" 
             size="icon" 
             className={cn(
               "size-7.5 rounded-md transition-all",
               isDark ? "hover:bg-white/5 text-muted-foreground hover:text-white" : "hover:bg-black/5 text-zinc-500 hover:text-zinc-900"
             )}
             onClick={() => activeChannelId && startCall(activeChannelId)}
           >
             <PhoneCall className="size-3.5" />
           </Button>
           <Button variant="ghost" size="icon" className={cn(
             "size-7.5 rounded-md transition-all",
             isDark ? "hover:bg-white/5 text-muted-foreground hover:text-white" : "hover:bg-black/5 text-zinc-500 hover:text-zinc-900"
           )}>
             <Video className="size-3.5" />
           </Button>
           <Button variant="ghost" size="icon" className={cn(
             "size-7.5 rounded-md transition-all",
             isDark ? "hover:bg-white/5 text-muted-foreground hover:text-white" : "hover:bg-black/5 text-zinc-500 hover:text-zinc-900"
           )}>
             <Search className="size-3.5" />
           </Button>
           <Button variant="ghost" size="icon" className={cn(
             "size-7.5 rounded-md transition-all",
             isDark ? "hover:bg-white/5 text-muted-foreground hover:text-white" : "hover:bg-black/5 text-zinc-500 hover:text-zinc-900"
           )}>
             <Info className="size-3.5" />
           </Button>
           <Button variant="ghost" size="icon" className={cn(
             "size-7.5 rounded-md transition-all",
             isDark ? "hover:bg-white/5 text-muted-foreground hover:text-white" : "hover:bg-black/5 text-zinc-500 hover:text-zinc-900"
           )}>
             <MoreVertical className="size-3.5" />
           </Button>
        </div>
      </header>

      {/* Message List */}
      <UnifiedMessageList channelId={channel._id} />

      {/* Chat Input */}
      <UnifiedChatInput channelId={channel._id} />
    </div>
  );
}
