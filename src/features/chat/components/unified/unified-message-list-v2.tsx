"use client";

import React, { useRef, useEffect, useMemo } from "react";
import { usePaginatedQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import UnifiedMessageItemV2 from "./unified-message-item-v2";
import { Loader2 } from "lucide-react";
import { useQuery } from "convex/react";
import { format, isToday, isYesterday, startOfDay } from "date-fns";
import { enUS } from "date-fns/locale";

interface MessageListProps {
  channelId: Id<"channels">;
}

function DateDividerV2({ date }: { date: number }) {
  let label = format(date, "EEEE, MMMM do", { locale: enUS });
  
  if (isToday(date)) label = "Today";
  else if (isYesterday(date)) label = "Yesterday";

  return (
    <div className="relative flex items-center justify-center my-6 px-4 group/divider">
      <div className="absolute inset-0 flex items-center px-4" aria-hidden="true">
        <div className="w-full border-t border-[#565856]/50"></div>
      </div>
      <div className="relative flex items-center justify-center px-4 bg-[#1a1d21] border border-[#565856]/50 rounded-full h-7 shadow-sm transition-colors group-hover/divider:border-[#ababad]">
        <span className="text-[13px] font-bold text-white px-1">
          {label}
        </span>
      </div>
    </div>
  );
}

export function UnifiedMessageListV2({ channelId }: MessageListProps) {
  const { results: messages, status, loadMore } = usePaginatedQuery(
    api.teamChat.listMessages,
    { channelId },
    { initialNumItems: 50 }
  );

  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    if (messages && messages.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  if (status === "LoadingFirstPage") {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#1a1d21]">
        <Loader2 className="size-6 animate-spin text-[#ababad]" />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto flex flex-col-reverse scrollbar-none hover:scrollbar-thin scrollbar-thumb-[#565856] bg-[#1a1d21] font-[-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,Helvetica,Arial,sans-serif]">
      <div ref={bottomRef} className="h-4" />
      
      {messages?.map((message, i) => {
        const prevMessage = messages[i + 1]; // Paginação desc: next is previous chronological
        const isCompact = prevMessage && 
                          prevMessage.userId === message.userId && 
                          message.createdAt - prevMessage.createdAt < 300000; // 5 mins

        const showDivider = !prevMessage || 
                            startOfDay(message.createdAt).getTime() !== startOfDay(prevMessage.createdAt).getTime();

        return (
          <React.Fragment key={message._id}>
            <UnifiedMessageItemV2 
              message={message as any} 
              isCompact={!!isCompact && !showDivider} 
            />
            {showDivider && <DateDividerV2 date={message.createdAt} />}
          </React.Fragment>
        );
      })}

      {status === "CanLoadMore" && (
        <div className="flex justify-center py-4">
          <button
            onClick={() => loadMore(50)}
            className="text-xs text-[#ababad] hover:text-white transition-colors"
          >
            Load previous messages
          </button>
        </div>
      )}
      
      <div className="h-4" />
    </div>
  );
}
