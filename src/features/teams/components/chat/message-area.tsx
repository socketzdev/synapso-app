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

import { useState, useRef, useEffect } from "react";
import { 
  Hash, 
  Lock, 
  Info, 
  UserPlus, 
  Search,
  Bell,
  X,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useChat } from "./team-chat-layout";
import { format } from "date-fns";

interface MessageAreaProps {
  channelId: Id<"channels">;
}

export function MessageArea({ channelId }: MessageAreaProps) {
  const { teamId } = useChat();
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const channel = useQuery(api.teamChat.getChannel, { id: channelId });
  const presence = useQuery(api.teamChat.listPresence, { teamId });
  const searchResults = useQuery(api.teamChat.searchMessages, { 
    channelId, 
    query: searchQuery 
  });

  if (!channel) return null;

  // Filtra quem está digitando neste canal específico
  const typers = presence?.filter(p => p.status === "typing" && p.channelId === channelId);

  return (
    <div className="flex flex-1 flex-col h-full bg-background overflow-hidden relative">
      {/* Header do Canal */}
      <header className="h-14 px-5 flex items-center justify-between border-b border-white/5 bg-background/50 backdrop-blur-sm z-30">
        {!isSearching ? (
          <>
            <div className="flex flex-col overflow-hidden">
              <div className="flex items-center gap-1.5">
                {channel.type === "public" ? <Hash className="size-4 text-muted-foreground" /> : <Lock className="size-4 text-muted-foreground" />}
                <h2 className="font-bold text-[15px] truncate">{channel.name}</h2>
              </div>
              {channel.description && (
                <p className="text-[11px] text-muted-foreground truncate leading-none mt-1 opacity-70">{channel.description}</p>
              )}
            </div>

            <div className="flex items-center gap-1">
              <Button 
                variant="ghost" 
                size="icon-sm" 
                className="size-8 text-muted-foreground hover:text-foreground"
                onClick={() => setIsSearching(true)}
              >
                <Search className="size-4" />
              </Button>
              <Button variant="ghost" size="icon-sm" className="size-8 text-muted-foreground hover:text-foreground">
                <Bell className="size-4" />
              </Button>
              <Button variant="ghost" size="icon-sm" className="size-8 text-muted-foreground hover:text-foreground">
                <Info className="size-4" />
              </Button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center gap-3 animate-in fade-in zoom-in-95 duration-200">
            <div className="relative flex-1 max-w-2xl mx-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input 
                autoFocus
                placeholder={`Buscar em #${channel.name}`}
                className="w-full bg-white/5 border-white/10 pl-10 h-9 text-sm focus-visible:ring-primary/50"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setIsSearching(false)}
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs font-bold text-primary hover:bg-primary/10"
              onClick={() => {
                setIsSearching(false);
                setSearchQuery("");
              }}
            >
              Cancelar
            </Button>
          </div>
        )}

        {/* Overlay de Resultados de Busca */}
        {isSearching && searchQuery.length >= 2 && (
          <div className="absolute top-14 left-0 right-0 max-h-[400px] bg-card border-b border-white/10 shadow-2xl z-40 overflow-y-auto animate-in slide-in-from-top-1 duration-200">
            <div className="p-2 space-y-1">
              {searchResults && searchResults.length > 0 ? (
                searchResults.map((result: any) => (
                  <button 
                    key={result._id}
                    className="w-full text-left p-3 rounded-lg hover:bg-white/5 transition-colors flex flex-col gap-1 group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-primary">{result.profile?.name || "User"}</span>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Clock className="size-3" />
                        {format(result.createdAt, "d 'de' MMM, HH:mm")}
                      </span>
                    </div>
                    <p className="text-sm text-foreground/80 line-clamp-2 group-hover:text-foreground">
                      {result.body}
                    </p>
                  </button>
                ))
              ) : (
                <div className="p-8 text-center">
                  <p className="text-sm text-muted-foreground">Nenhum resultado para "{searchQuery}"</p>
                </div>
              )}
            </div>
            <div className="p-2 border-t border-white/5 bg-black/10">
              <p className="text-[10px] text-center text-muted-foreground">Pressione ESC para fechar</p>
            </div>
          </div>
        )}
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
