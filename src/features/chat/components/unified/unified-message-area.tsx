"use client";

import React, { useEffect } from "react";
import { useQuery } from "convex/react";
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
  Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Id } from "../../../../../convex/_generated/dataModel";

export function UnifiedMessageArea() {
  const { activeChannelId, setActiveChannelId, teamId } = useUnifiedChat();
  
  const channel = useQuery(api.teamChat.getChannel, activeChannelId ? { id: activeChannelId } : "skip");
  const channels = useQuery(api.teamChat.listChannels, teamId ? { teamId } : "skip");
  const presence = useQuery(api.teamChat.listPresence, teamId ? { teamId } : "skip");
  const me = useQuery(api.teamChat.getMe);

  // Auto-select general channel if none active
  useEffect(() => {
    if (!activeChannelId && channels && channels.length > 0) {
      const general = channels.find(c => c.name.toLowerCase() === "geral") || channels[0];
      setActiveChannelId(general._id as Id<"channels">);
    }
  }, [activeChannelId, channels, setActiveChannelId]);

  if (!activeChannelId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-zinc-950/20 text-center p-8 backdrop-blur-sm">
         <div className="size-20 rounded-3xl bg-primary/10 flex items-center justify-center mb-6 border border-primary/20 shadow-[0_0_30px_rgba(var(--primary),0.1)]">
            <MessageSquare className="size-10 text-primary" />
         </div>
         <h2 className="text-2xl font-black mb-2 text-foreground tracking-tight">Select a conversation</h2>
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

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-zinc-950/20 relative overflow-hidden">
      {/* Header Area */}
      <header className="h-14 px-4 flex items-center justify-between border-b border-white/5 bg-zinc-950/40 backdrop-blur-md z-10 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20 shadow-lg">
             <Hash className="size-4 text-primary" />
          </div>
          <div className="flex flex-col min-w-0">
             <div className="flex items-center gap-2">
                <h2 className="font-black text-sm text-foreground truncate">{channel.name}</h2>
                <Button variant="ghost" size="icon" className="size-4 text-muted-foreground hover:text-primary transition-colors">
                   <Star className="size-3" />
                </Button>
             </div>
             <p className="text-[10px] text-muted-foreground font-mono truncate uppercase flex items-center gap-1.5">
                <Activity className="size-2.5 text-green-500" />
                Active Channel
             </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
           {displayUsers.length > 0 && (
             <div className="flex -space-x-1 items-center mr-4">
                {displayUsers.slice(0, 5).map((p: any) => (
                   <Avatar key={p._id} className="size-7 border-2 border-zinc-900 rounded-full shadow-xl ring-1 ring-white/5 bg-zinc-800">
                      <AvatarImage src={p.pictureUrl} className="object-cover" />
                      <AvatarFallback className="text-[10px] bg-primary/20 text-primary font-bold flex items-center justify-center">
                        {(p.name || p.userId).slice(0, 1).toUpperCase()}
                      </AvatarFallback>
                   </Avatar>
                ))}
                {displayUsers.length > 5 && (
                  <div className="size-7 rounded-full bg-primary/10 border-2 border-zinc-900 flex items-center justify-center text-[10px] text-primary font-black shadow-lg z-10">
                     +{displayUsers.length - 5}
                  </div>
                )}
             </div>
           )}

           <div className="h-6 w-[1px] bg-white/5 mx-2" />

           <Button variant="ghost" size="icon" className="size-8 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all">
             <Phone className="size-4" />
           </Button>
           <Button variant="ghost" size="icon" className="size-8 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all">
             <Video className="size-4" />
           </Button>
           <Button variant="ghost" size="icon" className="size-8 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all">
             <Search className="size-4" />
           </Button>
           <Button variant="ghost" size="icon" className="size-8 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all">
             <Info className="size-4" />
           </Button>
           <Button variant="ghost" size="icon" className="size-8 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all">
             <MoreVertical className="size-4" />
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
