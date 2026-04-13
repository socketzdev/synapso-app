"use client";

import React, { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useProfileStore } from "../hooks/use-profile-store";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, 
  MessageSquare, 
  Sparkles, 
  Mail, 
  Clock, 
  UserCircle, 
  MapPin, 
  Plus, 
  Search, 
  Filter,
  ChevronDown,
  Calendar as CalendarIcon,
  Circle
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

// Apple System Font Stack
const appleFontStack = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export function ProfileOverlay() {
  const { userId, isOpen, close } = useProfileStore();
  const user = useQuery(api.users.getFullProfile, userId ? { userId } : "skip");
  const updateProfile = useMutation(api.users.updateProfile);
  const me = useQuery(api.teamChat.getMe);

  const [activeTab, setActiveTab] = useState("activity");
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [description, setDescription] = useState("");

  React.useEffect(() => {
    if (user) setDescription(user.description || "");
  }, [user]);

  if (!isOpen || !userId) return null;

  const isMe = me?.userId === userId;
  const isOnline = true; // Simplified for UI

  const handleSaveDescription = async () => {
    try {
      await updateProfile({ userId, description });
      setIsEditingDescription(false);
      toast.success("Perfil atualizado");
    } catch (e) {
      toast.error("Erro ao atualizar perfil");
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex justify-end p-4 pointer-events-none">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
          className="absolute inset-0 pointer-events-auto"
        />
        
        <motion.div
          initial={{ x: "100%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "100%", opacity: 0 }}
          transition={{ type: "spring", damping: 30, stiffness: 300 }}
          className="relative w-full max-w-[360px] h-fit max-h-[calc(100vh-32px)] bg-[#0A0A0A] border border-white/10 rounded-[32px] shadow-[0_32px_64px_rgba(0,0,0,0.5)] flex flex-col pointer-events-auto my-auto overflow-hidden"
          style={{ fontFamily: appleFontStack }}
        >
          {/* Header */}
          <div className="p-5 pb-3 flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div className="relative group">
                <div className="size-20 rounded-[28px] overflow-hidden border border-white/10 shadow-2xl relative">
                  <Avatar className="size-full rounded-none">
                    <AvatarImage src={user?.pictureUrl} className="object-cover" />
                    <AvatarFallback className="text-2xl bg-indigo-500/20 text-indigo-300 font-bold">
                      {user?.name?.[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  {isMe && (
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                      <span className="text-[10px] font-bold uppercase tracking-wider">Change</span>
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 size-6 rounded-full bg-[#0A0A0A] flex items-center justify-center border border-white/10">
                   <div className="size-2.5 rounded-full bg-green-500 border-2 border-[#0A0A0A]" />
                </div>
              </div>
              
              <button 
                onClick={close}
                className="size-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all cursor-pointer"
              >
                <X className="size-4 text-white/60" />
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white tracking-tight">{user?.name}</h2>
                <ChevronDown className="size-3.5 text-white/20" />
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  {isEditingDescription ? (
                    <div className="flex items-center gap-2">
                      <Input 
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="h-7 bg-zinc-900 border-white/10 text-xs rounded-lg"
                        autoFocus
                        onBlur={handleSaveDescription}
                        onKeyDown={(e) => e.key === "Enter" && handleSaveDescription()}
                      />
                    </div>
                  ) : (
                    <p 
                      onClick={() => isMe && setIsEditingDescription(true)}
                      className={cn(
                        "text-[12px] font-medium transition-colors cursor-pointer",
                        user?.description ? "text-white/80" : "text-white/30 hover:text-white/50"
                      )}
                    >
                      {user?.description || "Add description..."}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-medium text-white/40">
                   <Circle className="size-1.5 fill-current opacity-20" />
                   <span>{isOnline ? "Online" : "Offline"}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="bg-white/5 border-white/5 hover:bg-white/10 text-white rounded-lg h-8 px-3 gap-2 transition-all active:scale-95 cursor-pointer">
                <MessageSquare className="size-3.5" />
              </Button>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold rounded-lg h-8 px-3 gap-2 flex-1 transition-all active:scale-95 cursor-pointer text-xs">
                <Sparkles className="size-3.5" />
                Get StandUp
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <div className="px-5 border-b border-white/5 flex items-center gap-5 h-10 overflow-x-auto scrollbar-none">
            {[
              { id: "activity", label: "Activity" },
              { id: "tasks", label: `Tasks (${user?.priorityTasks?.length || 0})` },
              { id: "comments", label: "Comments" },
              { id: "calendar", label: "Calendar" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative h-full text-[12px] font-bold transition-all whitespace-nowrap px-1 cursor-pointer",
                  activeTab === tab.id ? "text-white" : "text-white/40 hover:text-white/60"
                )}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-white rounded-full" 
                  />
                )}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto scrollbar-none">
            <div className="p-5 space-y-6 pb-20">
              {/* About Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-3 group">
                  <div className="size-7 rounded-lg bg-white/5 flex items-center justify-center shrink-0 border border-white/5">
                    <Mail className="size-3.5 text-white/40" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[9px] font-bold text-white/20 uppercase tracking-widest leading-none mb-0.5">Email</span>
                    <span className="text-[12px] font-medium text-white/90 truncate">{user?.email}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 group">
                  <div className="size-7 rounded-lg bg-white/5 flex items-center justify-center shrink-0 border border-white/5">
                    <Clock className="size-3.5 text-white/40" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[9px] font-bold text-white/20 uppercase tracking-widest leading-none mb-0.5">Local Time</span>
                    <span className="text-[12px] font-medium text-white/90 truncate">{format(new Date(), "h:mm a", { locale: ptBR })} local time</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 group">
                  <div className="size-7 rounded-lg bg-white/5 flex items-center justify-center shrink-0 border border-white/5">
                    <UserCircle className="size-3.5 text-white/40" />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-[9px] font-bold text-white/20 uppercase tracking-widest leading-none mb-0.5">Manager</span>
                    <button className="flex items-center justify-between group/sel cursor-pointer">
                      <span className={cn("text-[12px] font-medium", user?.managerName ? "text-white/90" : "text-white/30")}>
                        {user?.managerName || "Select manager"}
                      </span>
                      <ChevronDown className="size-3 text-white/20 group-hover/sel:text-white/40 transition-colors" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3 group">
                  <div className="size-7 rounded-lg bg-white/5 flex items-center justify-center shrink-0 border border-white/5">
                    <MapPin className="size-3.5 text-white/40" />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-[9px] font-bold text-white/20 uppercase tracking-widest leading-none mb-0.5">Department</span>
                    <span className={cn("text-[12px] font-medium", user?.department ? "text-white/90" : "text-white/30")}>
                      {user?.department || "Diretoria - Michigan"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Priorities */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[13px] font-bold text-white tracking-tight">Priorities</h3>
                    <div className="size-3.5 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                       <span className="text-[8px] text-white/40">i</span>
                    </div>
                  </div>
                  <button className="flex items-center gap-1 text-[10px] font-bold text-white/40 hover:text-white/60 transition-all cursor-pointer">
                    <Plus className="size-2.5" />
                    Add
                  </button>
                </div>
                
                <div className="border-2 border-dashed border-white/5 rounded-xl p-6 flex flex-col items-center justify-center gap-2.5 transition-all hover:border-white/10 group cursor-pointer">
                   <div className="size-7 rounded-full bg-white/5 flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform">
                      <Plus className="size-3.5 text-white/20" />
                   </div>
                   <p className="text-[11px] font-medium text-white/20 text-center">Add your most important tasks here.</p>
                </div>
              </div>

              {/* Activity Section Header */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-bold text-white tracking-tight">Activity</h3>
                  <div className="flex items-center gap-1">
                    <button className="size-6 rounded-md hover:bg-white/5 flex items-center justify-center transition-colors cursor-pointer text-white/40 hover:text-white">
                      <Search className="size-3" />
                    </button>
                    <button className="size-6 rounded-md hover:bg-white/5 flex items-center justify-center transition-colors cursor-pointer text-white/40 hover:text-white">
                      <Filter className="size-3" />
                    </button>
                  </div>
                </div>
                
                {/* Empty State Illustration */}
                <div className="flex flex-col items-center justify-center py-8 gap-3 opacity-20 group">
                   <div className="relative scale-75">
                      <div className="w-20 h-14 bg-white/10 rounded-xl border border-white/20 rotate-[-5deg] absolute -left-4 -top-2" />
                      <div className="w-20 h-14 bg-white/10 rounded-xl border border-white/20 rotate-[5deg] relative z-10" />
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex items-center justify-center size-5 bg-white/20 rounded-full border border-white/40 z-20">
                         <div className="w-1.5 h-0.5 bg-white/60 rounded-full" />
                      </div>
                   </div>
                   <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white">No recent activity</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
