"use client";

import { useState } from "react";
import { usePaginatedQuery, useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { PER_PAGE } from "@/lib/constants";
import { toast } from "sonner";

export function ThreadList() {
  const router = useRouter();
  const [navigatingAgentId, setNavigatingAgentId] =
    useState<string | null>(null);

  const getOrCreateThread = useMutation(api.chat.getOrCreateThread);
  
  // Fetch Convex Agents
  const {
    results: agents,
    isLoading,
    status,
    loadMore,
  } = usePaginatedQuery(
    api.agentsCreation.listAgents,
    {},
    { initialNumItems: PER_PAGE },
  );

  const handleAgentClick = async (agentId: string) => {
    try {
      setNavigatingAgentId(agentId);
      const targetThreadId = await getOrCreateThread({ agentId: agentId as Id<"agents"> });
      router.push(`/dashboard/chat/${targetThreadId}`);
    } catch (e) {
      console.error("Navigation error:", e);
      toast.error("Failed to start conversation");
    } finally {
      setNavigatingAgentId(null);
    }
  };

  return (
    <div className="flex flex-col gap-0.5">
      {isLoading && (!agents || agents.length === 0) ? (
        <div className="flex flex-col gap-2 px-2 py-4">
          {Array.from({ length: 10 }, (_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-lg px-2 py-2.5"
            >
              <Skeleton className="size-9 rounded-full" />
              <div className="flex-1">
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : (!agents || agents.length === 0) && status === "Exhausted" ? (
        <div className="px-2 py-4 text-center">
          <p className="text-sm text-muted-foreground">
            No agents yet.
          </p>
        </div>
      ) : (
        agents?.map((agent) => {
          const isNavigating = navigatingAgentId === agent._id;

          return (
            <button
              key={agent._id}
              type="button"
              onClick={() => handleAgentClick(agent._id)}
              disabled={isNavigating}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left text-sm transition-colors hover:bg-muted cursor-pointer",
                isNavigating && "opacity-50 cursor-not-allowed"
              )}
            >
              <Avatar className="size-6 shrink-0 border border-border/40">
                <AvatarImage src={agent.avatar} alt={`${agent.name} avatar`} />
                <AvatarFallback className="bg-primary/5 text-[10px] font-bold text-primary">
                  {agent.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-medium text-foreground">
                    {agent.name}
                  </p>
                </div>
              </div>
            </button>
          );
        })
      )}

      <InfiniteScroll
        status={status}
        isLoading={isLoading}
        loadMore={loadMore}
        numItems={PER_PAGE}
      />
    </div>
  );
}
