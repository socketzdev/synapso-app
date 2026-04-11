"use client";

import React, { useState, useRef, useEffect } from "react";
import { Id } from "../../../../../convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { 
  SendHorizontal, 
  Plus, 
  Smile, 
  AtSign, 
  Paperclip,
  Mic
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { VoiceInputButton } from "@/components/ai-elements/voice-input-button";
import { cn } from "@/lib/utils";
import { useChat } from "./team-chat-layout";

interface ChatInputProps {
  channelId: Id<"channels">;
  parentId?: Id<"channelMessages">;
  placeholder?: string;
}

export function ChatInput({ channelId, parentId, placeholder }: ChatInputProps) {
  const { teamId } = useChat();
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const sendMessage = useMutation(api.teamChat.sendMessage);
  const updatePresence = useMutation(api.teamChat.updatePresence);

  // Sistema de "Digitando..."
  useEffect(() => {
    if (message.length > 0 && !isTyping) {
      setIsTyping(true);
      updatePresence({ teamId, status: "typing", channelId });
    } else if (message.length === 0 && isTyping) {
      setIsTyping(false);
      updatePresence({ teamId, status: "online", channelId });
    }

    const timeout = setTimeout(() => {
      if (isTyping) {
        setIsTyping(false);
        updatePresence({ teamId, status: "online", channelId });
      }
    }, 3000);

    return () => clearTimeout(timeout);
  }, [message, teamId, channelId]);

  const handleSend = async () => {
    if (!message.trim()) return;
    
    const body = message.trim();
    setMessage("");
    
    try {
      await sendMessage({
        channelId,
        body,
        parentId,
      });
      
      // Auto-focus de volta no input
      textareaRef.current?.focus();
    } catch (error) {
      console.error("Erro ao enviar mensagem:", error);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="px-4 pb-6 pt-2">
      <div className="flex flex-col rounded-xl border border-white/10 bg-card overflow-hidden focus-within:ring-1 focus-within:ring-primary/50 transition-all">
        <Textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder || "Escreva uma mensagem..."}
          className="min-h-[44px] w-full resize-none border-0 bg-transparent px-4 py-3 focus-visible:ring-0 text-sm leading-relaxed"
          rows={1}
        />

        <div className="flex items-center justify-between px-2 pb-2">
          <div className="flex items-center gap-0.5">
            <Button variant="ghost" size="icon-sm" className="size-8 text-muted-foreground hover:text-foreground">
              <Plus className="size-4" />
            </Button>
            <div className="h-4 w-[1px] bg-white/5 mx-1" />
            <Button variant="ghost" size="icon-sm" className="size-8 text-muted-foreground hover:text-foreground">
               <Smile className="size-4" />
            </Button>
            <Button variant="ghost" size="icon-sm" className="size-8 text-muted-foreground hover:text-foreground">
               <AtSign className="size-4" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <VoiceInputButton 
              currentValue={message}
              onTranscript={(text) => setMessage(text)}
              onFinalTranscript={(text) => setMessage(text)}
              className="size-8"
            />
            <Button 
              size="icon-sm" 
              className={cn(
                "size-8 rounded-lg transition-all",
                message.trim() ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              )}
              onClick={handleSend}
              disabled={!message.trim()}
            >
              <SendHorizontal className="size-4" />
            </Button>
          </div>
        </div>
      </div>
      
      {/* Indicador de Digitação Coletivo (Será feito no MessageArea) */}
    </div>
  );
}
