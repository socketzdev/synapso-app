"use client";

import React from "react";
import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { useUnifiedChat } from "../../context/chat-context";
import { UnifiedMessageListV2 } from "./unified-message-list-v2";
import UnifiedMessageItemV2 from "./unified-message-item-v2";
import UnifiedChatInputV2 from "./unified-chat-input-v2";
import { X, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export function UnifiedThreadPanel() {
  const { selectedThreadId, closeThread, activeChannelId } = useUnifiedChat();
  
  const parentMessage = useQuery(api.teamChat.getMessage, selectedThreadId ? { id: selectedThreadId } : "skip");
  const threadMessages = useQuery(api.teamChat.listThreadMessages, selectedThreadId ? { parentId: selectedThreadId } : "skip");

  if (!selectedThreadId) return null;

  return (
    <div className="w-[400px] border-l border-[#565856]/30 bg-[#1a1d21] flex flex-col h-full z-30 shadow-2xl animate-in slide-in-from-right duration-300 font-[-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,Helvetica,Arial,sans-serif]">
      <header className="h-[49px] px-4 flex items-center justify-between border-b border-[#565856]/30 bg-[#1a1d21]">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-primary/10">
            <MessageSquare className="size-4 text-primary" />
          </div>
          <div>
            <h3 className="text-[15px] font-black text-white">Thread</h3>
            <p className="text-[11px] text-[#ababad] font-medium opacity-60">in #channel</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="size-8 rounded-full text-[#ababad] hover:text-white hover:bg-[#565856]/30" onClick={closeThread}>
          <X className="size-4" />
        </Button>
      </header>

      <div className="flex-1 overflow-y-auto scrollbar-none hover:scrollbar-thin scrollbar-thumb-[#565856]">
        {/* Mensagem Pai */}
        {parentMessage && (
           <div className="border-b border-[#565856]/30 mb-4 pb-2">
              <UnifiedMessageItemV2 message={parentMessage as any} />
           </div>
        )}

        <div className="px-4 py-2 flex items-center gap-4">
           <div className="h-px flex-1 bg-[#565856]/30" />
           <span className="text-[11px] font-bold text-[#ababad] uppercase tracking-wider">
              {threadMessages?.length || 0} replies
           </span>
           <div className="h-px flex-1 bg-[#565856]/30" />
        </div>

        {/* Mensagens da Thread */}
        {!threadMessages ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="size-5 animate-spin text-[#ababad]" />
          </div>
        ) : (
          <div className="flex flex-col">
            {threadMessages.map((msg) => (
              <UnifiedMessageItemV2 key={msg._id} message={msg as any} isCompact />
            ))}
          </div>
        )}
      </div>

      {/* Input da Thread */}
      {activeChannelId && (
        <div className="pt-2 border-t border-[#565856]/30 bg-[#1a1d21]">
          <UnifiedChatInputV2 
            channelId={activeChannelId} 
            parentId={selectedThreadId} 
            placeholder="Reply..." 
          />
        </div>
      )}
    </div>
  );
}
