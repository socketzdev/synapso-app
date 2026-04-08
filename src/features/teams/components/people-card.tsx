import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface PeopleCardProps {
  name: string;
  role: string;
  imageUrl?: string;
  status: "online" | "offline";
}

export function PeopleCard({ name, role, imageUrl, status }: PeopleCardProps) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-white/5 bg-[#0d0d0d] transition-all hover:border-white/10 cursor-pointer">
      {/* Large Square Avatar Container */}
      <div className="aspect-square w-full overflow-hidden bg-muted/20 relative">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={name} 
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-4xl font-bold text-white/20">
            {name.slice(0, 1).toUpperCase()}
          </div>
        )}
      </div>

      {/* Info Info */}
      <div className="flex flex-col p-4 space-y-1">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-foreground truncate">{name}</h3>
          <div className={cn(
            "size-2.5 rounded-full border-2 border-[#0d0d0d]",
            status === "online" ? "bg-emerald-500" : "bg-transparent border-muted-foreground/30"
          )} />
        </div>
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{role}</p>
      </div>
    </div>
  );
}
