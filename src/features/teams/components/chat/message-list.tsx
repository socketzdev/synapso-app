"use client";

import React from "react";
import { Id } from "../../../../../convex/_generated/dataModel";
import { usePaginatedQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { MessageItem } from "./message-item";
import { format, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MessageListProps {
  channelId: Id<"channels">;
}

export function MessageList({ channelId }: MessageListProps) {
  const { results: messages, status, loadMore } = usePaginatedQuery(
    api.teamChat.listMessages,
    { channelId },
    { initialNumItems: 50 }
  );

  if (!messages) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Lógica de agrupamento e divisores de data
  // Invertemos a ordem de exibição (CSS flex-col-reverse) para o scroll ficar no fundo
  return (
    <div className="flex-1 overflow-y-auto flex flex-col-reverse relative">
      <div className="pb-4">
        {messages.map((message, index) => {
          const prevMessage = messages[index + 1]; // +1 porque a lista está invertida
          
          // Verifica se deve mostrar o divisor de data
          const showDateDivider = !prevMessage || !isSameDay(message.createdAt, prevMessage.createdAt);
          
          // Verifica se deve usar o modo compacto (mesmo autor e tempo próximo < 5 min)
          const isCompact = prevMessage && 
                           prevMessage.userId === message.userId && 
                           (message.createdAt - prevMessage.createdAt < 300000) &&
                           !showDateDivider;

          return (
            <React.Fragment key={message._id}>
              {showDateDivider && (
                <div className="flex items-center px-4 py-6">
                  <div className="flex-1 h-[1px] bg-white/5" />
                  <span className="px-4 text-[11px] font-bold text-muted-foreground uppercase tracking-widest bg-background">
                    {format(message.createdAt, "EEEE, d 'de' MMMM", { locale: ptBR })}
                  </span>
                  <div className="flex-1 h-[1px] bg-white/5" />
                </div>
              )}
              <MessageItem message={message} isCompact={isCompact} />
            </React.Fragment>
          );
        })}

        {status === "CanLoadMore" && (
          <div className="p-4 flex justify-center">
            <Button variant="ghost" size="sm" onClick={() => loadMore(50)} className="text-xs text-muted-foreground">
              Carregar mensagens anteriores...
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
