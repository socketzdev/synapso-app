"use client";

import React, { useState, useRef, useEffect } from "react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { useUnifiedChat } from "../../context/chat-context";
import { 
  Send, 
  Mic, 
  Paperclip, 
  Smile, 
  Loader2, 
  StopCircle, 
  Plus, 
  AtSign, 
  Hash, 
  Layout, 
  Camera, 
  CheckSquare, 
  Check, 
  ChevronDown,
  BrainCircuit,
  Zap,
  MessageSquare,
  Type
} from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface ChatInputProps {
  channelId: Id<"channels">;
  parentId?: Id<"channelMessages">;
  placeholder?: string;
}

export function UnifiedChatInput({ channelId, parentId, placeholder }: ChatInputProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { teamId } = useUnifiedChat();
  const me = useQuery(api.teamChat.getMe);
  const channel = useQuery(api.teamChat.getChannel, { id: channelId });
  
  const isSelf = channel?.name?.startsWith("dm_self_");
  const targetName = isSelf ? me?.name || "Socket" : channel?.name || "Canal";
  
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const sendMessage = useMutation(api.teamChat.sendMessage);
  const updatePresence = useMutation(api.teamChat.updatePresence);

  // --- Presence Tracking ---
  useEffect(() => {
    if (channelId && teamId) {
      // Mark as online when channel changes
      updatePresence({ teamId: teamId as any, status: "online", channelId });
      
      // Heartbeat to keep online status
      const interval = setInterval(() => {
        updatePresence({ teamId: teamId as any, status: "online", channelId });
      }, 30000); // Every 30s
      
      return () => clearInterval(interval);
    }
  }, [channelId, teamId, updatePresence]);

  // --- Autocomplete States ---
  const [suggestionType, setSuggestionType] = useState<"member" | "channel" | "command" | null>(null);
  const [suggestionFilter, setSuggestionFilter] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const members = useQuery(api.users.list) || [];
  const channels = useQuery(api.teamChat.listChannels, { teamId: teamId as any }) || [];
  const commands = [
    { id: "shrug", name: "shrug", desc: "Append ¯\\_(ツ)_/¯", value: "¯\\_(ツ)_/¯" },
    { id: "ai", name: "ai", desc: "Ask Synapso Intelligence", value: "/ai " },
    { id: "giphy", name: "giphy", desc: "Search and send a GIF", value: "/giphy " },
    { id: "remind", name: "remind", desc: "Set a reminder", value: "/remind " },
  ];

  const filteredMembers = members.filter(m => m.name.toLowerCase().includes(suggestionFilter.toLowerCase())).slice(0, 5);
  const filteredChannels = channels.filter(c => c.name.toLowerCase().includes(suggestionFilter.toLowerCase())).slice(0, 5);
  const filteredCommands = commands.filter(c => c.name.toLowerCase().includes(suggestionFilter.toLowerCase())).slice(0, 5);

  const showSuggestions = suggestionType !== null;
  const currentItems = suggestionType === "member" ? filteredMembers : suggestionType === "channel" ? filteredChannels : filteredCommands;

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const cursorPosition = e.target.selectionStart;
    setMessage(value);

    // Typing indicator logic
    if (teamId && channelId) {
      if (!isTyping) {
        setIsTyping(true);
        updatePresence({ teamId: teamId as any, status: "typing", channelId });
      }
      
      const timeout = setTimeout(() => {
        setIsTyping(false);
        updatePresence({ teamId: teamId as any, status: "online", channelId });
      }, 3000);
      
      // Clear existing timeout if any
      (window as any)._typingTimeout && clearTimeout((window as any)._typingTimeout);
      (window as any)._typingTimeout = timeout;
    }

    // Lógica de detecção de gatilho
    const textBeforeCursor = value.substring(0, cursorPosition);
    const lastWord = textBeforeCursor.split(/\s/).pop() || "";

    if (lastWord.startsWith("@")) {
      setSuggestionType("member");
      setSuggestionFilter(lastWord.slice(1));
      setSelectedIndex(0);
    } else if (lastWord.startsWith("#")) {
      setSuggestionType("channel");
      setSuggestionFilter(lastWord.slice(1));
      setSelectedIndex(0);
    } else if (lastWord.startsWith("/") && textBeforeCursor.length === lastWord.length) {
      setSuggestionType("command");
      setSuggestionFilter(lastWord.slice(1));
      setSelectedIndex(0);
    } else {
      setSuggestionType(null);
    }
  };

  const applySuggestion = (selected: any) => {
    if (!textareaRef.current) return;
    const cursorPosition = textareaRef.current.selectionStart;
    const textBeforeCursor = message.substring(0, cursorPosition);
    const textAfterCursor = message.substring(cursorPosition);
    const words = textBeforeCursor.split(/\s/);
    words.pop(); // Remove o gatilho parcial

    const prefix = words.join(" ");
    const replacement = suggestionType === "member" ? `@${selected.name} ` : suggestionType === "channel" ? `#${selected.name} ` : selected.value;
    const newText = (prefix ? prefix + " " : "") + replacement + textAfterCursor;
    
    setMessage(newText);
    setSuggestionType(null);
    
    setTimeout(() => {
      textareaRef.current?.focus();
      const newPos = (prefix ? prefix.length + 1 : 0) + replacement.length;
      textareaRef.current?.setSelectionRange(newPos, newPos);
    }, 0);
  };

  const insertFormatting = (prefix: string, suffix: string = prefix) => {
    // ... (manter conforme anterior)
    if (!textareaRef.current) return;
    
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const text = message;
    const selected = text.substring(start, end);
    
    const newText = text.substring(0, start) + prefix + selected + suffix + text.substring(end);
    setMessage(newText);
    
    setTimeout(() => {
      textareaRef.current?.focus();
      textareaRef.current?.setSelectionRange(start + prefix.length, end + prefix.length);
    }, 0);
  };

  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const onEmojiClick = (emoji: string) => {
    setMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!message.trim()) return;

    let body = message.trim();

    // Lógica de Slash Commands no envio
    if (body.startsWith("/shrug")) {
      body = body.replace("/shrug", "") + " ¯\\_(ツ)_/¯";
    }

    if (body.startsWith("/giphy")) {
      toast.info("Giphy search coming soon!");
      // Futuro: integrar com API do Giphy
      return;
    }

    if (body.startsWith("/remind")) {
      toast.success("Reminder set! (Simulated)");
      // Futuro: agendar tarefa via Convex Crons
    }

    setMessage("");
    
    try {
      await sendMessage({
        channelId,
        body: body.trim(),
        parentId,
        type: body.startsWith("/ai") ? "ai" : "text"
      });
      if (textareaRef.current) {
        textareaRef.current.style.height = "inherit";
      }
    } catch (error) {
      toast.error("Erro ao enviar mensagem");
      setMessage(body);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showSuggestions) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % currentItems.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + currentItems.length) % currentItems.length);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        if (currentItems[selectedIndex]) {
          applySuggestion(currentItems[selectedIndex]);
        }
        return;
      }
      if (e.key === "Escape") {
        setSuggestionType(null);
        return;
      }
    }

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const startRecording = () => {
    setIsRecording(true);
    toast.info("Gravação iniciada...");
    setTimeout(() => {
      setIsRecording(false);
      setMessage(prev => prev + " [Áudio Transcrito]");
      toast.success("Áudio processado!");
    }, 3000);
  };

  return (
    <div className="p-4 pt-0">
      <div className={cn(
        "relative group/input border rounded-xl focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary/40 transition-all shadow-2xl overflow-hidden",
        isDark ? "bg-zinc-900/50 border-white/10" : "bg-zinc-50 border-zinc-200"
      )}>
        
        {/* Suggestion Popover */}
        {showSuggestions && currentItems.length > 0 && (
          <div className={cn(
            "absolute bottom-full left-4 border rounded-lg shadow-2xl min-w-[200px] mb-2 overflow-hidden z-50 animate-in slide-in-from-bottom-2",
            isDark ? "bg-zinc-950 border-white/10" : "bg-white border-black/10 text-zinc-900"
          )}>
            <div className={cn(
              "px-3 py-1.5 border-b",
              isDark ? "border-white/5 bg-white/5" : "border-black/5 bg-black/5"
            )}>
              <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                {suggestionType === "member" ? "Membros" : suggestionType === "channel" ? "Canais" : "Comandos"}
              </span>
            </div>
            {currentItems.map((item: any, idx) => (
              <div
                key={item._id || item.id}
                className={cn(
                  "px-3 py-2 text-sm cursor-pointer flex items-center justify-between transition-colors",
                  idx === selectedIndex 
                    ? (isDark ? "bg-primary/20 text-primary" : "bg-primary/10 text-primary") 
                    : (isDark ? "hover:bg-white/5 text-muted-foreground" : "hover:bg-black/5 text-zinc-600")
                )}
                onClick={() => applySuggestion(item)}
              >
                <div className="flex items-center gap-2">
                  {suggestionType === "member" && (
                     <div className="size-5 rounded-full bg-zinc-800 flex items-center justify-center overflow-hidden border border-white/5">
                        {item.pictureUrl ? <img src={item.pictureUrl} alt="" className="size-full object-cover" /> : item.name[0]}
                     </div>
                  )}
                  {suggestionType === "channel" && <Hash className="size-3" />}
                  {suggestionType === "command" && <Zap className="size-3 text-indigo-400" />}
                  <span>{item.name}</span>
                </div>
                {suggestionType === "command" && (
                   <span className="text-[10px] opacity-50">{item.desc}</span>
                )}
              </div>
            ))}
          </div>
        )}

        <Textarea
          ref={textareaRef}
          value={message}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || `Write to ${targetName}, press 'space' for AI, '/' for commands`}
          className={cn(
            "min-h-[44px] w-full resize-none bg-transparent px-4 py-3 text-sm focus-visible:ring-0 focus-visible:ring-offset-0 border-none scrollbar-none transition-colors",
            isDark ? "text-white placeholder:text-muted-foreground/40" : "text-zinc-900 placeholder:text-zinc-400"
          )}
          rows={1}
          onInput={(e) => {
            const target = e.target as HTMLTextAreaElement;
            target.style.height = "inherit";
            target.style.height = `${Math.min(target.scrollHeight, 200)}px`;
          }}
        />

        <div className={cn(
          "flex items-center justify-between px-3 py-2 border-t transition-colors",
          isDark ? "border-white/5 bg-black/20" : "border-black/5 bg-zinc-50"
        )}>
          <div className="flex items-center gap-0">
            {/* Plus Button with Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className={cn(
                  "flex items-center justify-center size-7 rounded-full cursor-pointer mr-2 transition-colors",
                  isDark ? "bg-white/5 hover:bg-white/10" : "bg-black/5 hover:bg-black/10"
                )}>
                  <Plus className="size-4 text-muted-foreground" />
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" side="top" className={cn(
                "w-56 border shadow-2xl animate-in fade-in zoom-in-95 duration-100",
                isDark ? "bg-zinc-950 border-white/10 text-[#EEEEEE]" : "bg-white border-black/10 text-zinc-900"
              )}>
                <DropdownMenuLabel className={cn(
                  "text-[10px] uppercase tracking-widest px-3 py-2 transition-colors",
                  isDark ? "font-semibold text-muted-foreground/50" : "font-medium text-zinc-400"
                )}>
                  Add to message
                </DropdownMenuLabel>
                <DropdownMenuItem className="gap-2 px-3 py-2 cursor-pointer focus:bg-white/5" onClick={() => fileInputRef.current?.click()}>
                  <Paperclip className="size-4 text-primary" />
                  <div className="flex flex-col">
                    <span className="text-sm">Upload from computer</span>
                    <span className="text-[10px] text-muted-foreground">Files, images, docs</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2 px-3 py-2 cursor-pointer focus:bg-white/5">
                  <Camera className="size-4 text-emerald-400" />
                  <div className="flex flex-col">
                    <span className="text-sm">Record a clip</span>
                    <span className="text-[10px] text-muted-foreground">Video or audio message</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuSeparator className={isDark ? "bg-white/5" : "bg-black/5"} />
                <DropdownMenuItem className="gap-2 px-3 py-2 cursor-pointer focus:bg-white/5">
                  <BrainCircuit className="size-4 text-purple-400" />
                  <div className="flex flex-col">
                    <span className="text-sm">AI Context</span>
                    <span className="text-[10px] text-muted-foreground">Attach context for agents</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2 px-3 py-2 cursor-pointer focus:bg-white/5">
                  <CheckSquare className="size-4 text-blue-400" />
                  <div className="flex flex-col">
                    <span className="text-sm">Create Task</span>
                    <span className="text-[10px] text-muted-foreground">Add to project board</span>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <input 
              type="file" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={(e) => {
                if(e.target.files?.[0]) toast.success(`Arquivo selecionado: ${e.target.files[0].name}`);
              }} 
            />

            {/* Ícones da Esquerda */}
            <Button variant="ghost" size="icon" className={cn(
              "size-7 transition-colors",
              isDark ? "text-indigo-400 hover:text-indigo-300 hover:bg-white/5" : "text-indigo-600 hover:text-indigo-700 hover:bg-black/5"
            )}>
              <BrainCircuit className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" className={cn(
              "size-7 transition-colors",
              isDark ? "text-muted-foreground hover:text-foreground hover:bg-white/5" : "text-zinc-500 hover:text-zinc-900 hover:bg-black/5"
            )} onClick={() => insertFormatting("**", "**")}>
              <Type className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" className={cn(
              "size-7 transition-colors",
              isDark ? "text-muted-foreground hover:text-foreground hover:bg-white/5" : "text-zinc-500 hover:text-zinc-900 hover:bg-black/5"
            )} onClick={() => insertFormatting("[", "](url)")}>
              <AtSign className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" className={cn(
              "size-7 transition-colors",
              isDark ? "text-muted-foreground hover:text-foreground hover:bg-white/5" : "text-zinc-500 hover:text-zinc-900 hover:bg-black/5"
            )}>
              <MessageSquare className="size-4" />
            </Button>
            
            {/* Emoji Picker Popover */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-foreground hover:bg-white/5">
                  <Smile className="size-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent side="top" align="start" className={cn(
                "w-[280px] p-0 border shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100",
                isDark ? "bg-zinc-950 border-white/10 text-[#EEEEEE]" : "bg-white border-black/10 text-zinc-900"
              )}>
                <div className={cn(
                  "p-3 border-b flex justify-between items-center transition-colors",
                  isDark ? "border-white/5 bg-white/5" : "border-black/5 bg-black/5"
                )}>
                   <span className="text-[10px] uppercase font-medium tracking-widest text-muted-foreground">Pick an emoji</span>
                </div>
                <div className="grid grid-cols-7 gap-1 p-2 max-h-[250px] overflow-y-auto scrollbar-none">
                  {["😊", "😂", "🥰", "😎", "🤔", "🙄", "🤨", "😐", "😑", "😶", "😏", "😒", "🤤", "😴", "😷", "🤒", "🤕", "🤑", "🤠", "😈", "👿", "👹", "👺", "🤡", "💩", "👻", "💀", "👽", "👾", "🤖", "🎃", "😺", "😸", "😹", "😻", "😼", "😽", "🙀", "😿", "😾"].map(emoji => (
                    <button 
                      key={emoji} 
                      className="size-8 flex items-center justify-center text-lg hover:bg-white/10 rounded transition-colors"
                      onClick={() => onEmojiClick(emoji)}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            <div className="w-px h-4 bg-white/10 mx-2" />

            <Button variant="ghost" size="icon" className={cn(
              "size-7 transition-colors",
              isDark ? "text-muted-foreground hover:text-foreground hover:bg-white/5" : "text-zinc-500 hover:text-zinc-900 hover:bg-black/5"
            )}>
              <Camera className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" className={cn(
              "size-7 transition-colors",
              isDark ? "text-muted-foreground hover:text-foreground hover:bg-white/5" : "text-zinc-500 hover:text-zinc-900 hover:bg-black/5"
            )}>
              <Mic className="size-4" />
            </Button>

            <div className={cn("w-px h-4 mx-2 transition-colors", isDark ? "bg-white/10" : "bg-black/10")} />

            <Button variant="ghost" size="icon" className={cn(
              "size-7 transition-colors",
              isDark ? "text-muted-foreground hover:text-foreground hover:bg-white/5" : "text-zinc-500 hover:text-zinc-900 hover:bg-black/5"
            )}>
              <CheckSquare className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" className={cn(
              "size-7 transition-colors",
              isDark ? "text-muted-foreground hover:text-foreground hover:bg-white/5" : "text-zinc-500 hover:text-zinc-900 hover:bg-black/5"
            )}>
              <Layout className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" className={cn(
              "size-7 transition-colors",
              isDark ? "text-muted-foreground hover:text-foreground hover:bg-white/5" : "text-zinc-500 hover:text-zinc-900 hover:bg-black/5"
            )}>
              <Zap className="size-4" />
            </Button>
          </div>

          <div className="flex items-center group/send">
            <button 
                className={cn(
                  "flex items-center justify-center size-8 rounded-l-md transition-all bg-transparent border-r",
                  !message.trim() ? "text-muted-foreground/30" : (isDark ? "text-muted-foreground hover:text-white" : "text-zinc-500 hover:text-zinc-900"),
                  isDark ? "border-white/10" : "border-black/10"
                )}
                disabled={!message.trim()}
                onClick={() => handleSubmit()}
            >
              <Send className="size-4" />
            </button>
            <button 
                className={cn(
                  "flex items-center justify-center size-8 w-5 rounded-r-md transition-all bg-transparent",
                  !message.trim() ? "text-muted-foreground/30" : (isDark ? "text-muted-foreground hover:text-white" : "text-zinc-500 hover:text-zinc-900")
                )}
                disabled={!message.trim()}
            >
              <ChevronDown className="size-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
