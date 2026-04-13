"use client";

import React from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { useUnifiedChat } from "../../context/chat-context";
import { 
  Hash, 
  Lock, 
  Plus, 
  ChevronRight,
  SquarePen,
  ChevronDown,
  Columns,
  Clock,
  Settings,
  MoreHorizontal,
  Trash2,
  Star,
  Video,
  MessageSquare
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTheme } from "next-themes";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { DeleteConfirmDialog } from "@/components/delete-confirm-dialog";

export function UnifiedSidebar() {
  const router = useRouter();
  const { theme } = useTheme();
  const { 
    teamId,
    setTeamId,
    activeChannelId, 
    setActiveChannelId,
    setSelectedThreadId
  } = useUnifiedChat();
  
  const getOrCreateDirectChannel = useMutation(api.teamChat.getOrCreateDirectChannel);
  const createChannel = useMutation(api.teamChat.createChannel);
  const deleteChannel = useMutation(api.teamChat.deleteChannel);
  const toggleFavorite = useMutation(api.teamChat.toggleFavorite);
  
  const me = useQuery(api.teamChat.getMe);
  const activeTeam = useQuery(api.teams.get, teamId ? { id: teamId } : "skip");
  const channels = useQuery(api.teamChat.listChannels, teamId ? { teamId } : "skip");
  const activeCalls = useQuery(api.syncup.listActiveCalls);
  const teams = useQuery(api.teams.listAll);

  const [newChannelName, setNewChannelName] = React.useState("");
  const [isCreating, setIsCreating] = React.useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = React.useState(false);
  
  // Delete confirmation state
  const [deleteId, setDeleteId] = React.useState<Id<"channels"> | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);
  const [deletingName, setDeletingName] = React.useState("");

  // Collapsible states
  const [isFavoritesOpen, setIsFavoritesOpen] = React.useState(true);
  const [isChannelsOpen, setIsChannelsOpen] = React.useState(true);
  const [isDirectMessagesOpen, setIsDirectMessagesOpen] = React.useState(true);

  const handleCreateChannel = async () => {
    if (!teamId || !newChannelName.trim()) return;
    setIsCreating(true);
    try {
      const channelId = await createChannel({
        teamId,
        name: newChannelName.trim().toLowerCase().replace(/\s+/g, "-"),
        type: "public"
      });
      setNewChannelName("");
      setIsPopoverOpen(false);
      setActiveChannelId(channelId);
      toast.success("Channel created");
    } catch (error) {
      toast.error("Failed to create channel");
    } finally {
      setIsCreating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteChannel({ id: deleteId });
      toast.success("Canal excluído");
      if (activeChannelId === deleteId) {
        setActiveChannelId(null);
      }
    } catch (err) {
      toast.error("Erro ao excluir canal");
    } finally {
      setDeleteId(null);
      setIsDeleteDialogOpen(false);
    }
  };

  const isDark = theme === "dark";
  const bgColor = isDark ? "#111111" : "#F9F9F9";
  const textColor = isDark ? "#EEEEEE" : "#1A1A1A";
  const mutedTextColor = isDark ? "#9A9A9A" : "#666666"; 

  if (!activeTeam) return <div className="w-64 border-r border-black/5 dark:border-white/5 shadow-2xl transition-colors duration-200" style={{ backgroundColor: bgColor }} />;

  return (
    <div className={cn(
      "w-64 flex flex-col h-full shrink-0 border-r antialiased transition-colors duration-200",
      isDark ? "border-white/5" : "border-black/5"
    )} style={{ backgroundColor: bgColor, color: textColor }}>
      
      {/* Precision Header */}
      <div className={cn(
        "h-12 px-4 flex items-center justify-between border-b transition-colors duration-200",
        isDark ? "border-white/[0.03]" : "border-black/[0.03]"
      )}>
        <div className="flex items-center gap-2">
          <div className={cn(
            "p-1.5 rounded-lg transition-colors",
            isDark ? "bg-primary/10" : "bg-primary/5"
          )}>
            <MessageSquare className="size-4 text-primary" />
          </div>
          <span className="font-semibold text-sm tracking-tight">Chat</span>
        </div>
        <div className={cn(
          "flex items-center gap-0.5 rounded-md p-1 border hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer group",
          isDark ? "bg-white/[0.03] border-white/[0.05]" : "bg-black/[0.03] border-black/[0.05]"
        )}>
          <SquarePen className={cn(
            "size-3.5 group-hover:text-current transition-colors",
            isDark ? "text-[#EEEEEE]/70" : "text-[#1A1A1A]/70"
          )} />
          <ChevronDown className={cn(
            "size-2.5 transition-colors",
            isDark ? "text-[#EEEEEE]/30" : "text-[#1A1A1A]/30"
          )} />
        </div>
      </div>

      <ScrollArea className="flex-1 px-2.5 py-4 scrollbar-none">
        <div className="space-y-7">
          {/* Favorites */}
          <section>
            <div 
              onClick={() => setIsFavoritesOpen(!isFavoritesOpen)}
              className={cn(
                "px-1 mb-1.5 flex items-center gap-1 group cursor-pointer transition-colors",
                isDark ? "hover:text-white" : "hover:text-black"
              )}
            >
              <span className={cn(
                "text-[13px] font-medium transition-colors ml-1",
                isDark ? "text-[#EEEEEE]/70 group-hover:text-[#EEEEEE]" : "text-[#1A1A1A]/70 group-hover:text-[#1A1A1A]"
              )}>Favorites</span>
              <div className="size-4 flex items-center justify-center">
                <ChevronRight className={cn("size-3.5 text-[#9A9A9A] opacity-0 group-hover:opacity-100 transition-all", isFavoritesOpen && "rotate-90")} />
              </div>
            </div>
            {isFavoritesOpen && (
              <div className="space-y-[1px]">
                {channels?.filter(c => c.isFavorite).map((channel) => (
                  <div key={channel._id} className="group/channel relative">
                    <button
                      onClick={() => {
                        setActiveChannelId(channel._id);
                        setSelectedThreadId(null);
                        router.push(`/dashboard/chat`);
                      }}
                      className={cn(
                        "w-full px-2 py-1 flex items-center gap-2 rounded-md transition-all relative text-left cursor-pointer pr-8",
                        activeChannelId === channel._id 
                          ? (isDark ? "bg-white/[0.08] text-[#EEEEEE]" : "bg-black/[0.08] text-[#1A1A1A]") 
                          : (isDark ? "text-[#9A9A9A] hover:bg-white/[0.03] hover:text-[#EEEEEE]" : "text-[#666666] hover:bg-black/[0.03] hover:text-[#1A1A1A]")
                      )}
                    >
                      {channel.name.startsWith("dm_self_") ? (
                        <div className="relative shrink-0 mr-0.5">
                          <Avatar className="size-5 border border-white/10 rounded-full">
                            <AvatarImage src={me?.pictureUrl} />
                            <AvatarFallback className="bg-indigo-500/20 text-[9px] text-indigo-200 font-medium">
                              {me?.name?.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full bg-[#2bac76] border-2 border-[#111111]" />
                        </div>
                      ) : (
                        <Hash className="size-3.5 opacity-50 shrink-0" />
                      )}
                      <span className="text-[13px] truncate flex-1">
                        {channel.name.startsWith("dm_self_") ? `${me?.name} (You)` : channel.name}
                      </span>
                      {activeCalls?.some(call => call.channelId === channel._id) && (
                        <div className="absolute right-8 top-1/2 -translate-y-1/2 flex items-center justify-center size-5 bg-blue-500/20 rounded-full group-hover/channel:opacity-0 transition-opacity">
                           <Video className="size-3 text-blue-400 animate-pulse" />
                        </div>
                      )}
                    </button>
                    
                    <div className="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 group-hover/channel:opacity-100 transition-opacity flex items-center gap-0.5">
                      <button 
                        onClick={async (e) => {
                          e.stopPropagation();
                          await toggleFavorite({ id: channel._id });
                        }}
                        className="p-1 hover:bg-white/10 rounded text-yellow-400 transition-all cursor-pointer hover:scale-110 active:scale-90"
                      >
                        <Star className="size-3.5 fill-current" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Channels */}
          <section>
            <div className="flex items-center justify-between px-1 mb-1.5 group cursor-default">
              <div 
                onClick={() => setIsChannelsOpen(!isChannelsOpen)}
                className="flex items-center gap-1 cursor-pointer hover:text-white transition-colors"
              >
                <span className="text-[13px] font-medium text-[#EEEEEE]/70 group-hover:text-[#EEEEEE] transition-colors ml-1">Channels</span>
                <div className="size-4 flex items-center justify-center">
                  <ChevronRight className={cn("size-3.5 text-[#9A9A9A] opacity-0 group-hover:opacity-100 transition-all", isChannelsOpen && "rotate-90")} />
                </div>
              </div>
              
              <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                <PopoverTrigger asChild>
                  <button className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-white/5 rounded transition-all text-[#9A9A9A] hover:text-[#EEEEEE] cursor-pointer mr-0.5">
                    <Plus className="size-3.5" />
                  </button>
                </PopoverTrigger>
                <PopoverContent side="right" align="start" className="w-64 bg-[#111111] border-white/10 text-[#EEEEEE] p-0 shadow-2xl">
                  <div className="p-3 border-b border-white/5">
                    <h3 className="text-sm font-medium mb-1">Create a channel</h3>
                    <p className="text-[11px] text-[#9A9A9A]">Channels are where your team communicates. They’re best when organized around a topic — #marketing, for example.</p>
                  </div>
                  <div className="p-3 space-y-3">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-medium text-[#EEEEEE]/70 uppercase tracking-wider">Name</label>
                      <div className="relative">
                        <Hash className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-[#9A9A9A]" />
                        <Input 
                          value={newChannelName}
                          onChange={(e) => setNewChannelName(e.target.value)}
                          placeholder="e.g. plan-budget" 
                          className="bg-black/20 border-white/5 h-9 pl-8 text-sm focus:border-indigo-500/50 transition-all text-[#EEEEEE]"
                          onKeyDown={(e) => e.key === 'Enter' && handleCreateChannel()}
                          autoFocus
                        />
                      </div>
                    </div>
                    <Button 
                      disabled={isCreating || !newChannelName.trim()}
                      onClick={handleCreateChannel}
                      className="w-full bg-[#EEEEEE] text-black hover:bg-white font-medium h-9 cursor-pointer"
                    >
                      {isCreating ? "Creating..." : "Create"}
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            {isChannelsOpen && (
              <div className="space-y-[1px]">
                {channels?.filter(c => !c.name.startsWith("dm_")).map((channel) => (
                  <div key={channel._id} className="group/channel relative">
                    <button
                      onClick={() => {
                        setActiveChannelId(channel._id);
                        setSelectedThreadId(null);
                        router.push(`/dashboard/chat`);
                      }}
                      className={cn(
                        "w-full px-2 py-1 flex items-center gap-2 rounded-md transition-all relative text-left cursor-pointer pr-8",
                        activeChannelId === channel._id 
                          ? (isDark ? "bg-white/[0.08] text-[#EEEEEE]" : "bg-black/[0.08] text-[#1A1A1A]") 
                          : (isDark ? "text-[#9A9A9A] hover:bg-white/[0.03] hover:text-[#EEEEEE]" : "text-[#666666] hover:bg-black/[0.03] hover:text-[#1A1A1A]")
                      )}
                    >
                      <Hash className="size-3.5 opacity-50 shrink-0" />
                      <span className="text-[13px] truncate flex-1">{channel.name}</span>
                      {activeCalls?.some(call => call.channelId === channel._id) && (
                        <div className="absolute right-8 top-1/2 -translate-y-1/2 flex items-center justify-center size-5 bg-blue-500/20 rounded-full group-hover/channel:opacity-0 transition-opacity">
                           <Video className="size-3 text-blue-400 animate-pulse" />
                        </div>
                      )}
                    </button>
                    
                    <div className="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 group-hover/channel:opacity-100 transition-opacity flex items-center gap-0.5">
                      <button 
                        onClick={async (e) => {
                          e.stopPropagation();
                          await toggleFavorite({ id: channel._id });
                        }}
                        className={cn(
                          "p-1 hover:bg-white/10 rounded transition-all cursor-pointer hover:scale-110 active:scale-90",
                          channel.isFavorite ? "text-yellow-400" : "text-[#9A9A9A] hover:text-[#EEEEEE]"
                        )}
                      >
                        <Star className={cn("size-3.5", channel.isFavorite && "fill-current")} />
                      </button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="p-1 hover:bg-white/10 rounded text-[#9A9A9A] hover:text-[#EEEEEE] transition-colors cursor-pointer">
                            <MoreHorizontal className="size-3.5" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40 bg-[#111111] border-white/10 text-[#EEEEEE] shadow-2xl">
                          <DropdownMenuItem 
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteId(channel._id);
                              setDeletingName(channel.name);
                              setIsDeleteDialogOpen(true);
                            }}
                            className="flex items-center gap-2 cursor-pointer text-red-400 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                          >
                            <Trash2 className="size-3.5" />
                            <span className="text-xs font-medium">Excluir canal</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Direct Messages */}
          <section>
             <div 
               onClick={() => setIsDirectMessagesOpen(!isDirectMessagesOpen)}
               className={cn(
                 "px-1 mb-1.5 flex items-center gap-1 group cursor-pointer transition-colors",
                 isDark ? "hover:text-white" : "hover:text-black"
               )}
             >
              <span className={cn(
                "text-[13px] font-medium transition-colors ml-1",
                isDark ? "text-[#EEEEEE]/70 group-hover:text-[#EEEEEE]" : "text-[#1A1A1A]/70 group-hover:text-[#1A1A1A]"
              )}>Direct Messages</span>
              <div className="size-4 flex items-center justify-center">
                <ChevronRight className={cn("size-3.5 text-[#9A9A9A] opacity-0 group-hover:opacity-100 transition-all", isDirectMessagesOpen && "rotate-90")} />
              </div>
            </div>
            {isDirectMessagesOpen && (
              <div className="space-y-[1px]">
                {me && (
                  <div className="group/channel relative">
                    <button
                      onClick={async () => {
                        if (!teamId) return;
                        try {
                          const channelId = await getOrCreateDirectChannel({ teamId, targetUserId: me.userId });
                          setActiveChannelId(channelId);
                          setSelectedThreadId(null);
                          router.push(`/dashboard/chat`);
                        } catch (e) {
                          toast.error("Error opening self DM");
                        }
                      }}
                      className={cn(
                        "w-full px-2 py-1.5 flex items-center gap-2.5 rounded-md transition-all relative text-left cursor-pointer pr-14",
                        (activeChannelId as any)?.startsWith?.("dm_self_") || activeChannelId === (channels?.find(c => c.name.startsWith("dm_self_"))?._id)
                          ? (isDark ? "bg-white/[0.08] text-[#EEEEEE]" : "bg-black/[0.08] text-[#1A1A1A]") 
                          : (isDark ? "text-[#9A9A9A] hover:bg-white/[0.03] hover:text-[#EEEEEE]" : "text-[#666666] hover:bg-black/[0.03] hover:text-[#1A1A1A]")
                      )}
                    >
                      <div className="relative shrink-0">
                        <Avatar className="size-5 border border-white/10 rounded-full">
                          <AvatarImage src={me.pictureUrl} />
                          <AvatarFallback className="bg-indigo-500/20 text-[9px] text-indigo-200 font-medium">
                            {me.name?.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full bg-[#2bac76] border-2 border-[#111111]" />
                      </div>
                      <div className="flex items-center gap-1 truncate">
                        <span className="text-[13px] font-medium tracking-tight">{me.name}</span>
                        <span className={cn("text-[10px] font-medium", isDark ? "text-[#9A9A9A]" : "text-[#666666]")}>— You</span>
                      </div>
                    </button>
                    
                    <div className="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 group-hover/channel:opacity-100 transition-opacity flex items-center gap-0.5">
                      {channels?.find(c => c.name.startsWith("dm_self_")) && (
                        <button 
                          onClick={async (e) => {
                            e.stopPropagation();
                            const selfChannel = channels.find(c => c.name.startsWith("dm_self_"));
                            if (selfChannel) await toggleFavorite({ id: selfChannel._id });
                          }}
                          className={cn(
                            "p-1 hover:bg-white/10 rounded transition-all cursor-pointer hover:scale-110 active:scale-90",
                            channels?.find(c => c.name.startsWith("dm_self_"))?.isFavorite ? "text-yellow-400" : (isDark ? "text-[#9A9A9A] hover:text-[#EEEEEE]" : "text-[#666666] hover:text-[#1A1A1A]")
                          )}
                        >
                          <Star className={cn("size-3.5", channels?.find(c => c.name.startsWith("dm_self_"))?.isFavorite && "fill-current")} />
                        </button>
                      )}
                    </div>
                  </div>
                )}
                
                <button 
                  className={cn(
                    "w-full px-2 py-1.5 flex items-center gap-2.5 rounded-md transition-all group mt-1 cursor-pointer",
                    isDark ? "text-[#9A9A9A] hover:bg-white/[0.03] hover:text-[#EEEEEE]" : "text-[#666666] hover:bg-black/[0.03] hover:text-[#1A1A1A]"
                  )}
                >
                  <Plus className="size-3.5 opacity-40 shrink-0" />
                  <span className="text-[13px] font-medium">New message</span>
                </button>
              </div>
            )}
          </section>
        </div>
      </ScrollArea>

      {/* Toolbar */}
      <div className={cn(
        "p-3.5 mt-auto border-t flex items-center justify-between transition-colors",
        isDark ? "border-white/[0.03] bg-[#111111]" : "border-black/[0.03] bg-[#F9F9F9]"
      )}>
        <div className={cn(
          "flex items-center gap-1 rounded-md p-0.5 border shadow-inner",
          isDark ? "bg-white/[0.02] border-white/[0.04]" : "bg-black/[0.02] border-black/[0.04]"
        )}>
          <Button variant="ghost" size="icon" className={cn("size-6 rounded-sm transition-colors", isDark ? "hover:bg-white/[0.04] text-[#9A9A9A] hover:text-[#EEEEEE]" : "hover:bg-black/[0.04] text-[#666666] hover:text-[#1A1A1A]")}>
            <Columns className="size-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className={cn("size-6 rounded-sm transition-colors", isDark ? "hover:bg-white/[0.04] text-[#9A9A9A] hover:text-[#EEEEEE]" : "hover:bg-black/[0.04] text-[#666666] hover:text-[#1A1A1A]")}>
            <Clock className="size-3.5" />
          </Button>
        </div>
        <Button variant="ghost" size="icon" className={cn("size-7 rounded-sm transition-colors", isDark ? "hover:bg-white/[0.03] text-[#9A9A9A] hover:text-[#EEEEEE]" : "hover:bg-black/[0.03] text-[#666666] hover:text-[#1A1A1A]")}>
          <Settings className="size-3.5" />
        </Button>
      </div>

      <DeleteConfirmDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Excluir canal"
        description={`Deseja realmente excluir o canal #${deletingName}? Esta ação não pode ser desfeita.`}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

// Dropdown Helper
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function DropdownMenuWrapper({ teams, activeTeam, setTeamId }: any) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-9 px-1.5 hover:bg-white/[0.03] text-[#EEEEEE] gap-2 transition-all group">
          <div className={cn("size-5.5 rounded-md border border-white/10 flex items-center justify-center text-[10px] font-medium group-hover:border-white/20 transition-all", activeTeam.color || "bg-primary")}>
            {activeTeam.name.charAt(0).toUpperCase()}
          </div>
          <span className="font-medium text-[14px] truncate max-w-[140px] tracking-tight">{activeTeam.name}</span>
          <ChevronDown className="size-3 opacity-30 group-hover:opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64 bg-[#111111] border-white/5 text-[#EEEEEE] shadow-2xl">
        <div className="px-2 py-1.5 text-[10px] font-medium text-[#9A9A9A] uppercase tracking-widest">Select Team</div>
        {teams?.map((t: any) => (
          <DropdownMenuItem 
            key={t._id} 
            onClick={() => setTeamId(t._id)}
            className="flex items-center gap-2 cursor-pointer hover:bg-white/5 transition-colors"
          >
            <div className={cn("size-5 rounded flex items-center justify-center text-[8px] font-medium", t.color || "bg-indigo-500")}>
              {t.name.charAt(0).toUpperCase()}
            </div>
            <span className="truncate text-sm font-medium">{t.name}</span>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator className="bg-white/5" />
        <DropdownMenuItem className="flex items-center gap-2 cursor-pointer hover:bg-white/5 text-primary transition-colors text-sm font-medium">
          <Plus className="size-4" />
          <span>New Team</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
