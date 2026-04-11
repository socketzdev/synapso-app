"use client";

import React from "react";
import { Doc, Id } from "../../../../../convex/_generated/dataModel";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageResponse } from "@/components/ai-elements/message";
import { MessageSquare, Smile, MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useChat } from "./team-chat-layout";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface MessageItemProps {
  message: Doc<"channelMessages">;
  isCompact?: boolean;
}

export function MessageItem({ message, isCompact = false }: MessageItemProps) {
  const { setSelectedThreadId } = useChat();
  const toggleReaction = useMutation(api.teamChat.toggleReaction);
  const reactions = useQuery(api.teamChat.getReactions, { messageId: message._id });

  const handleReaction = (emoji: string) => {
    toggleReaction({ messageId: message._id, emoji });
  };

  return (
    <div className={cn(
      "group flex items-start gap-3 px-4 py-0.5 hover:bg-white/[0.04] transition-colors relative",
      !isCompact && "mt-3 pt-2"
    )}>
      {/* Lógica de Avatar/Timestamp lateral estilo Slack */}
      <div className="w-10 shrink-0 flex flex-col items-center">
        {!isCompact ? (
          <Avatar className="size-9 border border-white/5 rounded-md shrink-0">
            <AvatarImage src={`https://avatar.vercel.sh/${message.userId}`} />
            <AvatarFallback className="bg-primary/20 text-xs font-bold uppercase">
              {message.userId.slice(0, 1)}
            </AvatarFallback>
          </Avatar>
        ) : (
          <div className="text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100 flex items-center justify-center pt-1 transition-opacity select-none h-5">
            {format(message.createdAt, "HH:mm")}
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        {!isCompact && (
          <div className="flex items-baseline gap-2 mb-0.5">
            <span className="font-bold text-[15px] hover:underline cursor-pointer text-foreground/90">
              {message.userId.slice(0, 10)}
            </span>
            <span className="text-[11px] text-muted-foreground/70 font-medium">
              {format(message.createdAt, "HH:mm")}
            </span>
            {message.type === "ai" && (
              <span className="bg-primary/10 text-primary text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">AI AGENT</span>
            )}
          </div>
        )}

        <div className={cn(
          "text-[15px] leading-snug text-foreground/90 font-normal break-words",
          isCompact && "leading-6"
        )}>
          <MessageResponse>{message.body}</MessageResponse>
        </div>

        {/* Reações compactas e elegantes */}
        {reactions && reactions.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {reactions.map(({ emoji, count }) => (
              <button
                key={emoji}
                onClick={() => handleReaction(emoji)}
                className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg border border-primary/20 bg-primary/5 hover:bg-primary/10 text-[11px] transition-all"
              >
                <span>{emoji}</span>
                <span className="font-bold text-primary/80">{count}</span>
              </button>
            ))}
            <button className="px-2 py-0.5 rounded-lg border border-dashed border-white/10 hover:bg-white/5 text-muted-foreground/50 hover:text-muted-foreground transition-colors opacity-0 group-hover:opacity-100">
               <Smile className="size-3" />
            </button>
          </div>
        )}

        {/* Thread Info (Compacta e colorida) */}
        {message.threadCount && message.threadCount > 0 && (
          <div className="flex items-center gap-2 mt-2 group/thread-btn">
            <button 
              onClick={() => setSelectedThreadId(message._id)}
              className="flex items-center gap-2 px-2 py-1 rounded bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 transition-all"
            >
              <div className="flex -space-x-1.5">
                {[1, 2].map((i) => (
                   <Avatar key={i} className="size-5 border-2 border-background"><AvatarFallback className="text-[6px] bg-sky-600/30">U</AvatarFallback></Avatar>
                ))}
              </div>
              <span className="text-[12px] font-bold text-sky-400 group-hover/thread-btn:underline">
                {message.threadCount} {message.threadCount === 1 ? "resposta" : "respostas"}
              </span>
              <span className="text-[10px] text-muted-foreground/60">Última há 5 min</span>
            </button>
          </div>
        )}
      </div>

      {/* Floating Actions (Visual Clean e Rápido) */}
      <div className="absolute -top-4 right-4 opacity-0 group-hover:opacity-100 transition-all flex items-center bg-card border border-white/10 rounded-lg shadow-2xl p-0.5 z-20 overflow-hidden ring-1 ring-white/5">
        <Button variant="ghost" size="icon-sm" className="size-8 hover:bg-primary/10 hover:text-primary" onClick={() => handleReaction("👍")}>
          <Smile className="size-4" />
        </Button>
        <Button variant="ghost" size="icon-sm" className="size-8 hover:bg-sky-500/10 hover:text-sky-500" onClick={() => setSelectedThreadId(message._id)}>
          <MessageSquare className="size-4" />
        </Button>
        <Button variant="ghost" size="icon-sm" className="size-8 hover:bg-amber-500/10 hover:text-amber-500">
          <Edit className="size-4" />
        </Button>
        <Button variant="ghost" size="icon-sm" className="size-8 hover:bg-destructive/10 hover:text-destructive">
          <Trash2 className="size-4" />
        </Button>
        <div className="w-[1px] h-4 bg-white/10 mx-1" />
        <Button variant="ghost" size="icon-sm" className="size-8">
          <MoreHorizontal className="size-4" />
        </Button>
      </div>
    </div>
  );
}
