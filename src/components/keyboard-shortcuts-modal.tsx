"use client";

import { useShortcutsStore } from "@/hooks/use-shortcuts-store";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { 
  Globe, 
  Navigation2, 
  Type, 
  CheckSquare, 
  MessageSquare, 
  Inbox, 
  FileText, 
  Layout, 
  PenTool, 
  RefreshCw,
  X
} from "lucide-react";
import { useState } from "react";

const CATEGORIES = [
  { id: "global", label: "Global", icon: Globe },
  { id: "navigation", label: "Navigation", icon: Navigation2 },
  { id: "text-editor", label: "Text editor", icon: Type },
  { id: "task-view", label: "Task View", icon: CheckSquare },
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "docs", label: "Docs", icon: FileText },
  { id: "views", label: "Views", icon: Layout },
  { id: "whiteboards", label: "Whiteboards", icon: PenTool },
  { id: "syncups", label: "SyncUps", icon: RefreshCw },
];

const SHORTCUTS: Record<string, { label: string; keys: string[] }[]> = {
  global: [
    { label: "Create task", keys: ["T"] },
    { label: "Create Reminder", keys: ["R"] },
    { label: "Open Search/Command Center", keys: ["Ctrl", "K"] },
    { label: "Open Synapso AI", keys: ["Alt", "K"] },
    { label: "Open Notepad", keys: ["N", "or", "P"] },
    { label: "Open/close sidebar", keys: ["Ctrl", "\\"] },
    { label: "Help Guide", keys: ["?"] },
  ],
  navigation: [
    { label: "Go to Home", keys: ["H"] },
    { label: "Go to Inbox", keys: ["I"] },
    { label: "Go to Dashboards", keys: ["D"] },
    { label: "Close any task or window", keys: ["Esc"] },
  ],
  "text-editor": [
    { label: "Bold", keys: ["Ctrl", "B"] },
    { label: "Italic", keys: ["Ctrl", "I"] },
    { label: "Underline", keys: ["Ctrl", "U"] },
  ],
};

export function KeyboardShortcutsModal() {
  const { isHelpOpen, setHelpOpen } = useShortcutsStore();
  const [activeTab, setActiveTab] = useState("global");

  return (
    <Dialog open={isHelpOpen} onOpenChange={setHelpOpen}>
      <DialogContent className="max-w-[900px] p-0 overflow-hidden bg-[#0C0C0C] border-[#1A1A1A] text-white shadow-2xl h-[600px] flex flex-col">
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-[240px] border-r border-[#1A1A1A] bg-[#0F0F0F] flex flex-col p-2 gap-1 overflow-y-auto">
            <div className="p-4 flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-purple-500 font-bold">command</span>
              <span className="font-bold text-sm tracking-tight uppercase text-gray-400">Keyboard Shortcuts</span>
            </div>
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeTab === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveTab(cat.id)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md transition-all text-[13px] font-medium group",
                    isActive 
                      ? "bg-[#1A1A1A] text-white shadow-inner" 
                      : "text-gray-500 hover:text-gray-300 hover:bg-[#141414]"
                  )}
                >
                  <Icon className={cn("size-4", isActive ? "text-purple-500" : "text-gray-600 group-hover:text-gray-400")} />
                  {cat.label}
                </button>
              );
            })}
            
            <div className="mt-auto p-4 border-t border-[#1A1A1A]">
               <div className="flex items-center gap-2 text-[12px] text-gray-500 hover:text-gray-300 cursor-pointer">
                  <FileText className="size-4" />
                  <span>Learn more</span>
               </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 flex flex-col bg-[#0C0C0C]">
            <DialogHeader className="p-6 pb-2">
              <div className="flex items-center justify-between">
                <div>
                   <DialogTitle className="text-2xl font-bold tracking-tight mb-1">
                    {CATEGORIES.find(c => c.id === activeTab)?.label}
                  </DialogTitle>
                  <p className="text-[13px] text-gray-500">
                    Shortcuts that are available on any screen of Synapso
                  </p>
                </div>
              </div>
            </DialogHeader>

            <ScrollArea className="flex-1 p-6 pt-4">
              <div className="space-y-6">
                <div className="space-y-1">
                   {SHORTCUTS[activeTab]?.map((shortcut, i) => (
                    <div 
                      key={i} 
                      className="flex items-center justify-between py-3 border-b border-[#1A1A1A] last:border-0 hover:bg-[#111111] px-2 rounded-lg transition-colors"
                    >
                      <span className="text-[14px] font-medium text-gray-300">{shortcut.label}</span>
                      <div className="flex items-center gap-1.5">
                        {shortcut.keys.map((key, ki) => (
                          <span key={ki} className="flex items-center gap-1.5">
                             {key === "or" ? (
                               <span className="text-[11px] text-gray-600 font-medium px-0.5">or</span>
                             ) : (
                               <Kbd className="bg-[#1A1A1A] border border-[#2A2A2A] text-white rounded-md px-2 h-7 min-w-[28px] font-bold shadow-sm">
                                 {key}
                               </Kbd>
                             )}
                          </span>
                        ))}
                      </div>
                    </div>
                  )) || (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-600">
                       <Layout className="size-12 mb-4 opacity-20" />
                       <span className="text-sm">No shortcuts defined for this category yet.</span>
                    </div>
                  )}
                </div>
              </div>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
