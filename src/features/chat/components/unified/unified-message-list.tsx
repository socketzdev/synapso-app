"use client";

import React, { useRef, useEffect } from "react";
import { usePaginatedQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { UnifiedMessageItem } from "./unified-message-item";
import { Loader2, User, Calendar as CalendarIcon, MessageSquare, Sparkles } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useQuery } from "convex/react";

import { format, isToday, isYesterday, startOfDay } from "date-fns";
import { ptBR } from "date-fns/locale";

interface MessageListProps {
  channelId: Id<"channels">;
  isSelfDM?: boolean;
}

function DateDivider({ date }: { date: number }) {
  let label = format(date, "EEEE, d 'de' MMMM", { locale: ptBR });
  
  if (isToday(date)) label = "Hoje";
  else if (isYesterday(date)) label = "Ontem";

  return (
    <div className="flex items-center gap-4 my-6 px-4">
      <div className="h-px flex-1 bg-white/5" />
      <span className="text-[10px] uppercase tracking-widest text-muted-foreground/40 font-black font-mono bg-background px-2">
        {label}
      </span>
      <div className="h-px flex-1 bg-white/5" />
    </div>
  );
}

function SlackDirectWelcome() {
  const me = useQuery(api.teamChat.getMe);
  
  return (
    <div className="flex-1 flex flex-col p-8 pt-16 max-w-3xl animate-in fade-in slide-in-from-bottom-2 duration-700">
      <div className="mb-6">
        <Avatar className="size-20 border-2 border-white/5 shadow-2xl rounded-full overflow-hidden">
          <AvatarImage src={me?.pictureUrl} className="object-cover" />
          <AvatarFallback className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-indigo-400 text-3xl font-bold flex items-center justify-center">
            {me?.name?.slice(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      </div>

      <h1 className="text-2xl font-black tracking-tight mb-2 text-foreground">
        This is your personal space
      </h1>
      <p className="text-muted-foreground text-[15px] leading-relaxed max-w-xl font-medium">
        It's just you and your brilliant ideas! Draft messages, set reminders, or store ideas and files for easy access later.
      </p>
      
      <div className="mt-8 flex items-center gap-2">
        <Button variant="outline" size="sm" className="h-8 text-xs bg-white/[0.02] border-white/5 hover:bg-white/5 rounded-md font-bold">
          Edit Profile
        </Button>
      </div>
    </div>
  );
}

export function UnifiedMessageList({ channelId, isSelfDM }: MessageListProps) {
  const { results: messages, status, loadMore } = usePaginatedQuery(
    api.teamChat.listMessages,
    { channelId },
    { initialNumItems: 50 }
  );

  const channel = useQuery(api.teamChat.getChannel, { id: channelId });
  const isActuallySelfDM = isSelfDM || channel?.name?.startsWith("dm_self_");

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages && messages.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  if (status === "LoadingFirstPage") {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto flex flex-col-reverse scrollbar-none">
      <div ref={bottomRef} />
      {messages?.map((message, i) => {
        const prevMessage = messages[i + 1]; 
        const isCompact = prevMessage && 
                          prevMessage.userId === message.userId && 
                          message.createdAt - prevMessage.createdAt < 300000;

        const showDivider = !prevMessage || 
                            startOfDay(message.createdAt).getTime() !== startOfDay(prevMessage.createdAt).getTime();

        return (
          <React.Fragment key={message._id}>
            <UnifiedMessageItem 
              message={message} 
              isCompact={!!isCompact && !showDivider} 
            />
            {showDivider && <DateDivider date={message.createdAt} />}
          </React.Fragment>
        );
      })}
      
      {messages?.length === 0 && isActuallySelfDM && (
        <SlackDirectWelcome />
      )}

      {status === "CanLoadMore" && (
        <button
          onClick={() => loadMore(50)}
          className="mx-auto my-4 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Carregar mensagens anteriores
        </button>
      )}
    </div>
  );
}
