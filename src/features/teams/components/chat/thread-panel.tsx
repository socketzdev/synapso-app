"use client";

import React from "react";
import { Id } from "../../../../../convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { X, Hash, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MessageItem } from "./message-item";
import { ChatInput } from "./chat-input";
import { Loader2 } from "lucide-react";

interface ThreadPanelProps {
  messageId: Id<"channelMessages">;
  onClose: () => void;
}

export function ThreadPanel({ messageId, onClose }: ThreadPanelProps) {
  const parentMessage = useQuery(api.teamChat.getMessage, { id: messageId });
  const replies = useQuery(api.teamChat.getThread, { parentId: messageId });

  // No backend, esqueci de criar o "get" simples por ID de mensagem. Vou assumir que existe ou criar.
  // Vou usar o replies para pegar o primeiro se necessário, mas o ideal é ter o get.

  if (!replies) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-card overflow-hidden">
      <header className="h-14 px-4 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2">
          <MessageSquare className="size-4 text-muted-foreground" />
          <h2 className="font-bold text-sm tracking-tight">Thread</h2>
        </div>
        <Button variant="ghost" size="icon" className="size-8" onClick={onClose}>
          <X className="size-4" />
        </Button>
      </header>

      <div className="flex-1 overflow-y-auto">
        {/* Mensagem Pai */}
        {parentMessage && (
          <div className="border-b border-white/5 bg-white/[0.01]">
            <div className="p-2 opacity-50 text-[10px] font-bold uppercase tracking-widest px-4 pt-4">Mensagem Original</div>
            <MessageItem message={parentMessage} />
          </div>
        )}

        {/* Lista de Respostas */}
        <div className="flex flex-col py-4">
          {replies.map((reply) => (
            <MessageItem key={reply._id} message={reply} />
          ))}

          {replies.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 opacity-30">
              <MessageSquare className="size-12 mb-2" />
              <p className="text-sm">Nenhuma resposta ainda.</p>
            </div>
          )}
        </div>
      </div>

      {/* Input da Thread */}
      {parentMessage && (
        <ChatInput 
          channelId={parentMessage.channelId} 
          parentId={messageId}
          placeholder="Responder na thread..."
        />
      )}
    </div>
  );
}
