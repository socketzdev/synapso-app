import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function TaskCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-card p-3 border animate-pulse">
      <Skeleton className="h-4 w-3/4" />
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Skeleton className="size-5 rounded-full" />
          <Skeleton className="h-3 w-16" />
        </div>
        <Skeleton className="h-3 w-12" />
      </div>
    </div>
  );
}

export function BoardColumnSkeleton() {
  return (
    <div className="flex flex-col gap-3 min-w-75 flex-1 p-2">
      <div className="flex items-center justify-between px-2 mb-3">
        <Skeleton className="h-5 w-24 rounded-sm" />
        <Skeleton className="h-4 w-8" />
      </div>
      <div className="flex flex-col gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <TaskCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function TaskListSkeleton() {
  return (
    <div className="flex flex-col gap-4 mt-4 w-full">
      {Array.from({ length: 2 }).map((_, i) => (
        <div key={i} className="flex flex-col gap-2">
           <div className="flex items-center gap-2 px-2">
             <Skeleton className="size-4" />
             <Skeleton className="h-5 w-24 rounded-sm" />
           </div>
           <div className="w-full border rounded-lg overflow-hidden">
             <div className="h-10 bg-muted/50 border-b px-2 flex items-center gap-4">
                <Skeleton className="h-4 w-[40%]" />
                <Skeleton className="h-4 w-[20%]" />
                <Skeleton className="h-4 w-[20%]" />
                <Skeleton className="h-4 w-[20%]" />
             </div>
             {Array.from({ length: 3 }).map((_, j) => (
               <div key={j} className="h-12 border-b last:border-0 px-2 flex items-center gap-4">
                 <Skeleton className="h-4 w-[40%]" />
                 <Skeleton className="h-4 w-[20%]" />
                 <Skeleton className="h-4 w-[20%]" />
                 <Skeleton className="h-4 w-[20%]" />
               </div>
             ))}
           </div>
        </div>
      ))}
    </div>
  );
}
