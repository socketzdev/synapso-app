"use client";

import React from "react";
import { Id } from "../../../../../convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { MessageList } from "./message-list";
import { ChatInput } from "./chat-input";
import { 
  Hash, 
  Lock, 
  Info, 
  UserPlus, 
  Search,
  Bell
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChat } from "./team-chat-layout";

interface MessageAreaProps {
  channelId: Id<"channels">;
}

export function MessageArea({ channelId }: MessageAreaProps) {
  const { teamId } = useChat();
  const channel = useQuery(api.teamChat.getChannel, { id: channelId });
  const presence = useQuery(api.teamChat.listPresence, { teamId });

  if (!channel) return null;

  // Filtra quem está digitando neste canal específico
  const typers = presence?.filter(p => p.status === "typing" && p.channelId === channelId);

  return (
    <div className="flex flex-1 flex-col h-full bg-background overflow-hidden relative">
      {/* Header do Canal */}
      <header className="h-14 px-5 flex items-center justify-between border-b border-white/5 bg-background/50 backdrop-blur-sm z-20">
        <div className="flex flex-col overflow-hidden">
          <div className="flex items-center gap-1.5">
            {channel.type === "public" ? <Hash className="size-4 text-muted-foreground" /> : <Lock className="size-4 text-muted-foreground" />}
            <h2 className="font-bold text-sm truncate">{channel.name}</h2>
          </div>
          {channel.description && (
            <p className="text-[10px] text-muted-foreground truncate">{channel.description}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="size-8">
            <UserPlus className="size-4 text-muted-foreground" />
          </Button>
          <div className="h-4 w-[1px] bg-white/5 mx-1" />
          <Button variant="ghost" size="icon" className="size-8">
            <Search className="size-4 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="size-8">
            <Bell className="size-4 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="size-8">
            <Info className="size-4 text-muted-foreground" />
          </Button>
        </div>
      </header>

      {/* Lista de Mensagens */}
      <MessageList channelId={channelId} />

      {/* Indicador de Digitação (Estilo Slack) */}
      <div className="h-4 px-6 mb-1">
        {typers && typers.length > 0 && (
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground animate-in fade-in slide-in-from-bottom-1 transition-all">
            <div className="flex items-center gap-1">
              <span className="font-bold">
                {typers.length === 1 ? typers[0].userId.slice(0, 10) : `${typers.length} pessoas`}
              </span>
              <span>{typers.length === 1 ? "está digitando..." : "estão digitando..."}</span>
            </div>
            {/* Animação de pontinhos */}
            <div className="flex gap-0.5 mt-0.5">
              <div className="size-1 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <div className="size-1 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <div className="size-1 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        )}
      </div>

      {/* Input Central */}
      <ChatInput channelId={channelId} placeholder={`Mensagem em #${channel.name}`} />
    </div>
  );
}
