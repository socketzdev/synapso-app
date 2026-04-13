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
import { useUnifiedChat } from "../../context/chat-context";
import { format } from "date-fns";
import { useTheme } from "next-themes";
import { useProfileStore } from "@/features/members/hooks/use-profile-store";

interface MessageItemProps {
  message: Doc<"channelMessages"> & {
    profile?: {
      name: string;
      pictureUrl?: string;
    };
    user?: {
      name?: string;
      image?: string;
    };
  };
  isCompact?: boolean;
}

export function UnifiedMessageItem({ message, isCompact = false }: MessageItemProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { setSelectedThreadId } = useUnifiedChat();
  const { open } = useProfileStore();
  const toggleReaction = useMutation(api.teamChat.toggleReaction);
  const reactions = useQuery(api.teamChat.getReactions, { messageId: message._id });

  const [isEditing, setIsEditing] = React.useState(false);
  const [editText, setEditText] = React.useState(message.body);

  const editMessage = useMutation(api.teamChat.editMessage);
  const deleteMessage = useMutation(api.teamChat.deleteMessage);

  const handleEdit = async () => {
    if (!editText.trim() || editText === message.body) {
      setIsEditing(false);
      return;
    }
    try {
      await editMessage({ id: message._id, body: editText.trim() });
      setIsEditing(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async () => {
    if (confirm("Deseja apagar esta mensagem?")) {
      await deleteMessage({ id: message._id });
    }
  };

  const handleReaction = async (emoji: string) => {
    try {
      await toggleReaction({ messageId: message._id, emoji });
    } catch (e) {
      console.error(e);
    }
  };

  const renderLinkPreview = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const match = text.match(urlRegex);
    if (!match) return null;

    const url = match[0];
    const isGiphy = url.includes("giphy.com");
    const isGoogle = url.includes("google.com");
    const isGithub = url.includes("github.com");
    const isNotion = url.includes("notion.so");

    let type = "Link";
    let color = "border-primary";
    let icon = "🔗";
    let title = "Página Web";
    let description = "Conteúdo detectado no link compartilhado. Clique para abrir de forma segura.";

    if (isGiphy) {
      type = "Giphy";
      color = "border-pink-500";
      icon = "🎬";
      title = "GIF Animado";
      description = "Um GIF compartilhado via Giphy.";
    } else if (isGoogle) {
      type = "Google Drive";
      color = "border-blue-500";
      icon = "📁";
      title = "Documento Google";
      description = "Acesso rápido ao arquivo no Google Workspace.";
    } else if (isGithub) {
      type = "GitHub";
      color = "border-zinc-100";
      icon = "🐙";
      title = "Repositório GitHub";
      description = "Visualização de código ou pull request.";
    } else if (isNotion) {
      type = "Notion";
      color = "border-zinc-400";
      icon = "📓";
      title = "Página do Notion";
      description = "Documentação ou base de conhecimento.";
    }

    return (
      <div className={cn("mt-3 p-3 bg-white/5 border-l-4 rounded-r-lg max-w-sm animate-in fade-in slide-in-from-left-2 shadow-xl", color)}>
         <div className="flex items-center gap-2 mb-1.5">
            <div className="size-4 rounded bg-white/10 flex items-center justify-center">
               <span className="text-[10px]">{icon}</span>
            </div>
            <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">{type}</span>
         </div>
         <h4 className="text-xs font-medium text-foreground mb-1 mt-1 truncate">{title}</h4>
         <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2 mb-3">
            {description}
         </p>
         <div className="aspect-video rounded-md bg-zinc-950 overflow-hidden border border-white/5 relative group/img cursor-pointer">
            <div className={cn("size-full flex items-center justify-center bg-white/5 italic text-[10px] text-muted-foreground transition-all group-hover/img:scale-105", isGithub && "bg-zinc-800")}>
               {isGiphy ? "GIPHY_PREVIEW" : "PREVIEW_PLACEHOLDER"}
            </div>
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[1px]">
               <span className="text-[11px] font-medium px-3 py-1.5 bg-white/10 rounded-full border border-white/20">Abrir {type}</span>
            </div>
         </div>
         <div className="mt-3 text-[10px] text-primary hover:underline cursor-pointer truncate font-mono opacity-60">{url}</div>
      </div>
    );
  };

  return (
    <div className={cn(
      "group flex items-start gap-4 px-4 py-1 transition-colors relative",
      isDark ? "hover:bg-white/[0.02]" : "hover:bg-black/[0.02]",
      !isCompact && "mt-2 pt-2"
    )}>
      {!isCompact && (
        <Avatar 
          className={cn(
            "size-9 border rounded-xl shrink-0 shadow-sm transition-colors cursor-pointer hover:opacity-80 active:scale-95",
            isDark ? "border-white/10" : "border-black/10"
          )}
          onClick={() => open(message.userId)}
        >
          <AvatarImage src={message.profile?.pictureUrl || message.user?.image} className="object-cover" />
          <AvatarFallback className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 text-indigo-400 text-[11px] font-semibold font-mono flex items-center justify-center">
            {(message.profile?.name || message.user?.name || "U").slice(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}

      {isCompact && (
        <div className="w-9 shrink-0 text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100 flex items-center justify-center pt-1 transition-opacity font-mono">
          {format(message.createdAt, "HH:mm")}
        </div>
      )}

      <div className="flex-1 min-w-0 space-y-1">
        {!isCompact && (
          <div className="flex items-center gap-2 mb-0.5">
            <span 
              onClick={() => open(message.userId)}
              className={cn(
                "font-bold text-[13px] hover:underline cursor-pointer leading-none tracking-tight transition-colors",
                isDark ? "text-white" : "text-zinc-900"
              )}
            >
              {message.profile?.name || message.user?.name || "Member"}
            </span>
            <span className="text-[10px] text-muted-foreground font-medium opacity-60 mt-0.5">{format(message.createdAt, "HH:mm")}</span>
            {message.type === "ai" && (
              <span className="bg-primary/10 text-primary text-[8px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider border border-primary/20">AI</span>
            )}
            {message.editedAt && (
              <span className="text-[9px] text-muted-foreground italic">(editado)</span>
            )}
          </div>
        )}

        {isEditing ? (
          <div className="mt-1 space-y-2">
            <textarea
              className="w-full bg-zinc-900 border border-white/10 rounded-md p-3 text-sm focus:outline-none focus:border-primary/50 transition-all min-h-[80px]"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              autoFocus
            />
            <div className="flex items-center gap-2">
              <Button size="sm" variant="default" className="h-7 text-[11px] px-3 transition-all" onClick={handleEdit}>
                Salvar
              </Button>
              <Button size="sm" variant="ghost" className="h-7 text-[11px] px-3 text-muted-foreground" onClick={() => setIsEditing(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        ) : (
          <div className={cn(
            "text-[14px] leading-relaxed markdown-content transition-colors",
            isDark ? "text-[#EEEEEE]" : "text-zinc-800"
          )}>
            <MessageResponse>{message.body}</MessageResponse>
            {isCompact && message.editedAt && (
               <span className="text-[9px] text-muted-foreground italic ml-2">(editado)</span>
            )}
            {renderLinkPreview(message.body)}
          </div>
        )}

        {/* Reações */}
        {reactions && reactions.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {reactions.map(({ emoji, count }: { emoji: string; count: number }) => (
              <button
                key={emoji}
                onClick={() => handleReaction(emoji)}
                className={cn(
                  "flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-[10px] transition-colors"
                )}
              >
                <span>{emoji}</span>
                <span className="font-medium text-muted-foreground">{count}</span>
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
            <span className="text-xs font-medium text-primary group-hover/thread:underline">
              {message.threadCount} {message.threadCount === 1 ? "resposta" : "respostas"}
            </span>
          </button>
        )}
      </div>

      {/* Floating Actions */}
      {!isEditing && (
        <div className={cn(
          "absolute -top-3 right-4 opacity-0 group-hover:opacity-100 transition-all flex items-center border rounded-lg shadow-xl p-0.5 z-20",
          isDark ? "bg-zinc-900 border-white/10" : "bg-white border-black/10"
        )}>
          <Button variant="ghost" size="icon" className="size-8" onClick={() => handleReaction("👍")}>
            <Smile className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" className="size-8" onClick={() => setSelectedThreadId(message._id)}>
            <MessageSquare className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" className="size-8" onClick={() => setIsEditing(true)}>
            <Edit className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" className="size-8 text-red-400 hover:text-red-500 hover:bg-red-500/10" onClick={handleDelete}>
            <Trash2 className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" className="size-8">
            <MoreHorizontal className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
