"use client";

import React, { useRef, useEffect, useState } from "react";
import { usePaginatedQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { UnifiedMessageItem } from "./unified-message-item";
import { Loader2, User, Calendar as CalendarIcon, MessageSquare, Sparkles, Plus, Users, Slack, PhoneCall } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useQuery } from "convex/react";
import { cn } from "@/lib/utils";
import { useSyncUp } from "@/features/syncup/context/syncup-context";
import { useUnifiedChat } from "../../context/chat-context";
import { useTheme } from "next-themes";
import { useProfileStore } from "@/features/members/hooks/use-profile-store";

import { format, isToday, isYesterday, startOfDay } from "date-fns";
import { ptBR } from "date-fns/locale";

interface MessageListProps {
  channelId: Id<"channels">;
  isSelfDM?: boolean;
}

function DateDivider({ date }: { date: number }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  let label = format(date, "EEEE, d 'de' MMMM", { locale: ptBR });
  
  if (isToday(date)) label = "Hoje";
  else if (isYesterday(date)) label = "Ontem";

  return (
    <div className="flex items-center gap-4 my-6 px-4">
      <div className={cn("h-px flex-1", isDark ? "bg-white/5" : "bg-black/5")} />
      <span className={cn(
        "text-[10px] uppercase tracking-widest font-medium font-mono px-2 transition-colors",
        isDark ? "text-muted-foreground/40 bg-[#0A0A0A]" : "text-zinc-400 bg-white"
      )}>
        {label}
      </span>
      <div className={cn("h-px flex-1", isDark ? "bg-white/5" : "bg-black/5")} />
    </div>
  );
}

function SlackWelcomeChannel() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { startCall, joinCall } = useSyncUp();
  const { activeChannelId } = useUnifiedChat();
  const activeCall = useQuery(api.syncup.getActiveCall, activeChannelId ? { channelId: activeChannelId } : "skip");

  return (
    <div className="flex-1 flex flex-col justify-end p-10 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-1000 scrollbar-none">
      <div className="max-w-[480px] space-y-6">
        <div className="space-y-2">
          <h1 className={cn(
            "text-[22px] font-semibold tracking-tight transition-colors",
            isDark ? "text-[#EEEEEE]" : "text-zinc-900"
          )}>
            Chat in #Welcome
          </h1>
          <p className={cn(
            "text-[14px] leading-snug font-medium max-w-[420px] transition-colors",
            isDark ? "text-[#9A9A9A]" : "text-zinc-500"
          )}>
            Collaborate seamlessly across tasks and conversations. Start chatting with your team or connect tasks to stay on top of your work.
          </p>
        </div>

        <div className="space-y-2 max-w-[420px]">
          <Button 
            variant="outline" 
            className={cn(
              "w-full h-9 border-white/10 transition-all cursor-pointer active:scale-[0.98] font-medium text-xs flex items-center justify-center gap-2 rounded-lg",
              isDark ? "bg-zinc-900/50 hover:bg-zinc-900 text-[#EEEEEE]" : "bg-zinc-100/50 hover:bg-zinc-100 text-zinc-900 border-zinc-200"
            )}
          >
            <Plus className="size-3.5" />
            Add People
          </Button>
          <Button 
            variant="outline" 
            className={cn(
              "w-full h-9 border-white/10 transition-all cursor-pointer active:scale-[0.98] font-medium text-xs flex items-center justify-center gap-2 rounded-lg",
              isDark ? "bg-zinc-900/50 hover:bg-zinc-900 text-[#EEEEEE]" : "bg-zinc-100/50 hover:bg-zinc-100 text-zinc-900 border-zinc-200"
            )}
          >
            <div className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 127 127" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M27.2 80c0 7.3-5.9 13.2-13.2 13.2C6.7 93.2.8 87.3.8 80c0-7.3 5.9-13.2 13.2-13.2h13.2V80zm6.6 0c0-7.3 5.9-13.2 13.2-13.2 7.3 0 13.2 5.9 13.2 13.2v33c0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V80z" fill="#E01E5A"/>
                <path d="M47 27c-7.3 0-13.2-5.9-13.2-13.2C33.8 6.5 39.7.6 47 .6c7.3 0 13.2 5.9 13.2 13.2V27H47zm0 6.7c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H13.9C6.6 60.1.7 54.2.7 46.9c0-7.3 5.9-13.2 13.2-13.2H47z" fill="#36C5F0"/>
                <path d="M99.9 46.9c0-7.3 5.9-13.2 13.2-13.2 7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H99.9V46.9zm-6.6 0c0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V13.8C66.9 6.5 72.8.6 80.1.6c7.3 0 13.2 5.9 13.2 13.2v33.1z" fill="#2EB67D"/>
                <path d="M80.1 99.8c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V99.8h13.2zm0-6.6c-7.3 0-13.2-5.9-13.2-13.2 0-7.3 5.9-13.2 13.2-13.2h33.1c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H80.1z" fill="#ECB22E"/>
              </svg>
              <span>Import from Slack</span>
            </div>
          </Button>
        </div>

        <div className={cn("max-w-[420px] pt-4 border-t transition-colors", isDark ? "border-white/5" : "border-black/5")}>
          {activeCall ? (
            <div className={cn(
              "border rounded-xl p-4 flex flex-col gap-3 shadow-2xl animate-in zoom-in-95 transition-colors",
              isDark ? "bg-[#0F172A] border-blue-500/30" : "bg-blue-50 border-blue-200"
            )}>
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-blue-500 flex items-center justify-center">
                  <PhoneCall className="size-5 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className={cn("text-sm font-semibold", isDark ? "text-[#EEEEEE]" : "text-zinc-900")}>Join the SyncUp</h3>
                  <p className={cn("text-xs", isDark ? "text-blue-400" : "text-blue-600")}>{activeCall.participants.length} people in the call</p>
                </div>
              </div>
              <Button 
                onClick={() => joinCall(activeCall._id, activeChannelId!)}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold h-9 rounded-lg cursor-pointer transition-all active:scale-95"
              >
                Join
              </Button>
            </div>
          ) : (
            <div 
              onClick={() => activeChannelId && startCall(activeChannelId)}
              className={cn(
                "border rounded-xl p-3.5 flex items-center gap-4 transition-all cursor-pointer group shadow-lg",
                isDark ? "bg-[#0A1A12]/60 border-[#1A3A2A]/40 hover:bg-[#0A1A12]/80" : "bg-green-50 border-green-100 hover:bg-green-100/80"
              )}
            >
              <div className="shrink-0 group-hover:scale-105 transition-transform">
                <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="36" height="36" rx="6" fill="#143125"/>
                  <rect x="6" y="6" width="24" height="24" rx="6" fill="#30A46C"/>
                  <path d="M20.1799 19.7887L21.4278 20.4127C21.839 20.6183 22.0618 21.0737 21.9716 21.5245C21.6393 23.1859 20.2814 24.4873 18.6209 24.1502C17.1605 23.8538 15.3351 23.1333 13.6675 21.4657C12.013 19.8112 11.2907 18.0014 10.99 16.5469C10.6427 14.8671 11.9608 13.4911 13.6427 13.1547C14.0784 13.0676 14.5209 13.269 14.7413 13.6547L15.2476 14.5407C15.5629 15.0925 15.4699 15.7872 15.0204 16.2366L14.918 16.339C14.578 16.6791 14.4324 17.1718 14.6187 17.6152C14.828 18.1134 15.1909 18.7833 15.7817 19.3515C16.3646 19.9121 17.023 20.2745 17.5128 20.4912C17.9467 20.6832 18.434 20.5133 18.7187 20.1337C19.0584 19.6807 19.6735 19.5355 20.1799 19.7887Z" fill="white"/>
                  <path fillRule="evenodd" clipRule="evenodd" d="M17.9183 14.333C17.9183 13.9648 18.2167 13.6664 18.5849 13.6664C20.5399 13.6664 21.5849 15.3804 21.5849 16.8204C21.5849 17.1886 21.2864 17.4871 20.9183 17.4871C20.5501 17.4871 20.2516 17.1886 20.2516 16.8204C20.2516 15.8899 19.5954 14.9997 18.5849 14.9997C18.2167 14.9997 17.9183 14.7012 17.9183 14.333Z" fill="white"/>
                  <path fillRule="evenodd" clipRule="evenodd" d="M18.2175 11.4903C18.2206 11.1219 18.5215 10.8232 18.8894 10.8232C20.5767 10.8232 22.0062 11.4629 23.0093 12.5562C24.0078 13.6443 24.55 15.1435 24.55 16.8147C24.55 17.183 24.2517 17.4842 23.8838 17.4874C23.5158 17.4905 23.2175 17.1944 23.2175 16.8261C23.2175 15.4423 22.7706 14.2764 22.0245 13.4633C21.2831 12.6552 20.2126 12.1574 18.8781 12.1574C18.5101 12.1574 18.2144 11.8587 18.2175 11.4903Z" fill="white"/>
                </svg>
              </div>
              <div className="flex-1 text-left">
                <h3 className={cn("text-sm font-semibold", isDark ? "text-[#EEEEEE]" : "text-zinc-900")}>Start SyncUp</h3>
                <p className={cn("text-[11px] font-medium", isDark ? "text-[#9A9A9A]" : "text-zinc-500")}>Jump on a voice call or video call</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SlackDirectWelcome() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const me = useQuery(api.teamChat.getMe);
  const { open } = useProfileStore();
  
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-in fade-in slide-in-from-bottom-2 duration-700 scrollbar-none">
      <div className="mb-6">
        <Avatar className="size-24 border-2 border-white/5 shadow-2xl rounded-full overflow-hidden">
          <AvatarImage src={me?.pictureUrl} className="object-cover" />
          <AvatarFallback className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-indigo-400 text-4xl font-medium flex items-center justify-center">
            {me?.name?.slice(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      </div>

      <h1 className="text-3xl font-medium tracking-tight mb-3 text-foreground">
        This is your personal space
      </h1>
      <p className="text-muted-foreground text-[16px] leading-relaxed max-w-lg font-normal">
        It's just you and your brilliant ideas! Draft messages, set reminders, or store ideas and files for easy access later.
      </p>
      
      <div className="mt-8 flex items-center justify-center gap-2">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => me && open(me.userId)}
          className={cn(
            "h-9 px-6 text-xs rounded-full font-medium transition-all cursor-pointer",
            isDark ? "bg-white/[0.02] border-white/5 hover:bg-white/5" : "bg-black/[0.02] border-black/5 hover:bg-black/5"
          )}
        >
          Edit Profile
        </Button>
      </div>
    </div>
  );
}

export function UnifiedMessageList({ channelId, isSelfDM }: MessageListProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { results: messages, status, loadMore } = usePaginatedQuery(
    api.teamChat.listMessages,
    { channelId },
    { initialNumItems: 50 }
  );

  const channel = useQuery(api.teamChat.getChannel, { id: channelId });
  const isActuallySelfDM = isSelfDM || channel?.name?.startsWith("dm_self_");
  const isWelcomeChannel = channel?.name?.toLowerCase() === "welcome";

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages && messages.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  if (status === "LoadingFirstPage") {
    return (
      <div className={cn("flex-1 flex items-center justify-center transition-colors duration-200", isDark ? "bg-[#0A0A0A]" : "bg-white")}>
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className={cn(
      "flex-1 overflow-y-auto flex scrollbar-none transition-colors duration-200",
      isDark ? "bg-[#0A0A0A]" : "bg-white",
      messages?.length === 0 ? "flex-col items-center justify-center" : "flex-col-reverse"
    )}>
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
      
      {messages?.length === 0 && (
        <>
          {isActuallySelfDM && <SlackDirectWelcome />}
          {isWelcomeChannel && !isActuallySelfDM && <SlackWelcomeChannel />}
        </>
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
