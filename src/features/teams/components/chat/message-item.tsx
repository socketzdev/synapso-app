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
      "group flex items-start gap-4 px-4 py-2 hover:bg-white/[0.02] transition-colors relative",
      isCompact ? "py-1" : "py-4 mt-2"
    )}>
      {!isCompact && (
        <Avatar className="size-9 border border-white/5 rounded-lg shrink-0">
          <AvatarImage src={`https://avatar.vercel.sh/${message.userId}`} />
          <AvatarFallback className="bg-primary/20 text-xs">U</AvatarFallback>
        </Avatar>
      )}

      {isCompact && (
        <div className="w-9 shrink-0 text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100 flex items-center justify-center pt-1 transition-opacity">
          {format(message.createdAt, "HH:mm")}
        </div>
      )}

      <div className="flex-1 min-w-0 space-y-1">
        {!isCompact && (
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm hover:underline cursor-pointer">{message.userId.slice(0, 10)}</span>
            <span className="text-[10px] text-muted-foreground">{format(message.createdAt, "HH:mm")}</span>
            {message.type === "ai" && (
              <span className="bg-primary/10 text-primary text-[8px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">AI AGENT</span>
            )}
          </div>
        )}

        <div className="text-sm leading-relaxed text-foreground/90">
          <MessageResponse>{message.body}</MessageResponse>
        </div>

        {/* Reações */}
        {reactions && Object.keys(reactions).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {Object.entries(reactions).map(([emoji, count]) => (
              <button
                key={emoji}
                onClick={() => handleReaction(emoji)}
                className="flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-[10px] transition-colors"
              >
                <span>{emoji}</span>
                <span className="font-bold text-muted-foreground">{count}</span>
              </button>
            ))}
          </div>
        )}

        {/* Thread Info */}
        {message.threadCount && message.threadCount > 0 && (
          <button 
            onClick={() => setSelectedThreadId(message._id)}
            className="flex items-center gap-2 mt-2 px-2 py-1 rounded bg-primary/5 hover:bg-primary/10 border border-primary/20 transition-all group/thread"
          >
            <div className="flex -space-x-1">
               <Avatar className="size-4 border border-background"><AvatarFallback className="text-[6px]">U</AvatarFallback></Avatar>
            </div>
            <span className="text-xs font-bold text-primary group-hover/thread:underline">
              {message.threadCount} {message.threadCount === 1 ? "resposta" : "respostas"}
            </span>
            <span className="text-[10px] text-muted-foreground">Última há 5 min</span>
          </button>
        )}
      </div>

      {/* Floating Actions */}
      <div className="absolute -top-3 right-4 opacity-0 group-hover:opacity-100 transition-all flex items-center bg-card border border-white/10 rounded-lg shadow-xl p-0.5 z-20">
        <Button variant="ghost" size="icon-sm" className="size-8" onClick={() => handleReaction("👍")}>
          <Smile className="size-4" />
        </Button>
        <Button variant="ghost" size="icon-sm" className="size-8" onClick={() => setSelectedThreadId(message._id)}>
          <MessageSquare className="size-4" />
        </Button>
        <Button variant="ghost" size="icon-sm" className="size-8">
          <Edit className="size-4" />
        </Button>
        <Button variant="ghost" size="icon-sm" className="size-8">
          <MoreHorizontal className="size-4" />
        </Button>
      </div>
    </div>
  );
}
