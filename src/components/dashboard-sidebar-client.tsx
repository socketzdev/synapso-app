"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type Preloaded } from "convex/react";
import { useAuth } from "@workos-inc/authkit-nextjs/components";
import {
  Layers,
  Bot,
  Calendar,
  Settings,
  UserPlus,
  ChevronsRight,
  Sparkles,
  Users,
} from "lucide-react";
import UserButton from "@/components/user-button";
import { Button } from "@/components/ui/button";
import { useAskAIStore } from "@/features/brain/hooks/use-ask-ai-store";
import WorkspaceHeader from "@/components/workspace-header";
import InviteMemberDialog from "@/features/members/components/invite-member-dialog";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/hooks/use-sidebar-store";
import { AskAISidebar } from "@/features/brain/components/ask-ai-sidebar";
import { api } from "../../convex/_generated/api";
import SearchModal from "@/components/SearchModal";
import { Search } from "lucide-react";
import { Kbd } from "@/components/ui/kbd";

const navItems = [
  { title: "Spaces", url: "/dashboard", icon: Layers },
  { title: "Chat", url: "/dashboard/chat", icon: Calendar },
  { title: "Agents", url: "/dashboard/agents", icon: Bot },
  { title: "Teams", url: "/dashboard/teams", icon: Users },
  { title: "Settings", url: "/dashboard/settings", icon: Settings },
];

interface Props {
  children: React.ReactNode;
  preloadedCurrentThread: Preloaded<typeof api.brain.getCurrentThread>;
}

export default function DashboardSidebarClient({
  children,
  preloadedCurrentThread,
}: Props) {
  const pathname = usePathname();
  const { sidebarOpen, openSidebar } = useSidebar();
  const { open } = useAskAIStore();
  const { role } = useAuth();
  const [searchOpen, setSearchOpen] = React.useState(false);

  const isActive = (url: string) => {
    if (url === "/dashboard")
      return (
        pathname === "/dashboard" || pathname.startsWith("/dashboard/lists")
      );
    return pathname.startsWith(url);
  };

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  return (
    <div className="flex h-screen flex-col overflow-hidden px-2 pb-2">
      <header className="flex h-12 shrink-0 items-center justify-between bg-background border-b mb-2 -mx-2 px-4 shadow-sm">
        <div className="flex items-center gap-4">
          <WorkspaceHeader />
        </div>

        {/* Exact Match Search Pill - More Compact */}
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center">
          <button 
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 px-3 py-1 bg-[#222] hover:bg-[#2A2A2A] border border-[#2A2A2A] rounded-full transition-all group w-[320px] shadow-sm ml-auto mr-auto"
          >
            <Search className="size-4 text-gray-500 group-hover:text-gray-300 transition-colors" />
            <div className="flex items-baseline gap-1.5 flex-1 overflow-hidden">
               <span className="text-[13px] text-gray-400 font-semibold tracking-tight">Search</span>
               <span className="text-[11px] text-gray-600 font-medium">Ctrl K</span>
            </div>
            
            <div 
              onClick={(e) => {
                e.stopPropagation();
                open();
              }}
              className="flex items-center justify-center p-1 cursor-pointer transition-all hover:scale-110 active:scale-95 group/ai"
            >
               <Sparkles className="size-3.5 text-purple-500 transition-transform duration-500 group-hover/ai:rotate-[360deg]" />
            </div>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" className="h-8 gap-2 hover:bg-muted" onClick={open}>
            <Sparkles className="size-4 text-purple-500" />
            <span className="hidden sm:inline">Ask AI</span>
          </Button>
          <div className="w-[1px] h-4 bg-border mx-1" />
          <UserButton />
        </div>
      </header>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden gap-2">
        {/* Icon sidebar */}
        <aside className="flex w-16 shrink-0 flex-col rounded-lg bg-primary">
          {!sidebarOpen && (
            <div className="flex justify-center border-b border-primary-foreground/15 py-2">
              <button
                onClick={openSidebar}
                className="text-primary-foreground/80 transition-colors hover:text-primary-foreground"
                aria-label="Open sidebar"
              >
                <span className="flex size-9 items-center justify-center rounded-lg transition-colors hover:bg-primary-foreground/10">
                  <ChevronsRight className="size-4" />
                </span>
              </button>
            </div>
          )}
          <nav className="flex flex-1 flex-col items-center gap-2 py-1">
            {navItems.map((item) => {
              const active = isActive(item.url);
              return (
                <Link
                  key={item.title}
                  prefetch={true}
                  href={item.url}
                  className="group flex flex-col items-center gap-1 px-2 py-1 text-sm font-medium text-primary-foreground"
                >
                  <span
                    className={cn(
                      "flex size-9 items-center justify-center rounded-lg transition-colors",
                      active
                        ? "bg-primary-foreground text-primary"
                        : "group-hover:bg-primary-foreground/10",
                    )}
                  >
                    <item.icon className="size-4" />
                  </span>
                  <span className="text-xs font-medium">{item.title}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex flex-col items-center gap-2 border-t border-primary-foreground/20 pb-2">
            <InviteMemberDialog
              canInvite={role === "admin"}
              trigger={
                <button
                  type="button"
                  className="group flex flex-col items-center gap-1 px-2 py-1 text-xs font-medium text-primary-foreground/70 transition-colors hover:text-primary-foreground"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg transition-colors group-hover:bg-primary-foreground/10">
                    <UserPlus className="size-4" />
                  </span>
                  <span className="text-xs font-medium">Invite</span>
                </button>
              }
            />
          </div>
        </aside>

        <main className="flex flex-1 overflow-hidden border rounded-lg">
          {children}
        </main>

        <AskAISidebar preloadedCurrentThread={preloadedCurrentThread} />
      </div>
    </div>
  );
}
