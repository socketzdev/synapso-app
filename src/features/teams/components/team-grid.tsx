"use client";

import * as React from "react";
import { 
  Edit2, 
  Trash2, 
  X,
  Search, 
  LayoutGrid, 
  List as ListIcon, 
  MoreHorizontal,
  ChevronDown,
  Users
} from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CreateTeamModal } from "./create-team-modal";
import { DeleteConfirmDialog } from "@/components/delete-confirm-dialog";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { getIcon } from "@/components/icon-picker";
import { useAuth } from "@workos-inc/authkit-nextjs/components";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useRouter } from "next/navigation";

export function TeamGrid() {
  const router = useRouter();
  const { user } = useAuth();
  const teams = useQuery(api.teams.listAll);
  const removeTeam = useMutation(api.teams.remove);
  const removeMember = useMutation(api.teams.removeMember);

  const [editingTeam, setEditingTeam] = React.useState<any>(null);
  const [deletingTeamId, setDeletingTeamId] = React.useState<any>(null);

  const handleDelete = async () => {
    if (!deletingTeamId) return;
    try {
      await removeTeam({ id: deletingTeamId });
      toast.success("Team deleted successfully");
    } catch (error) {
      toast.error("Failed to delete team");
    } finally {
      setDeletingTeamId(null);
    }
  };

  const handleRemoveMember = async (teamId: any, userId: string) => {
    try {
      await removeMember({ teamId, userId });
      toast.success("Member removed");
    } catch (error) {
      toast.error("Failed to remove member");
    }
  };

  const filterChips = [
    { label: "Members", value: "members" },
    { label: "Created", value: "created" },
    { label: "Creator", value: "creator" },
    { label: "Sort", value: "sort" },
  ];

  return (
    <TooltipProvider>
      <div className="flex flex-1 flex-col overflow-hidden bg-background">
        {/* Header Area */}
        <header className="flex h-12 items-center justify-between border-b px-4 shrink-0">
          <h1 className="text-sm font-semibold">All Teams</h1>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="size-8">
              <Search className="size-4 text-muted-foreground" />
            </Button>
            <div className="flex items-center gap-1 bg-muted/50 p-0.5 rounded-md border border-white/5">
              <Button variant="ghost" size="icon" className="size-7">
                <ListIcon className="size-4 text-muted-foreground" />
              </Button>
              <Button variant="secondary" size="icon" className="size-7 bg-white shadow-sm ring-1 ring-black/5">
                <LayoutGrid className="size-4 text-primary" />
              </Button>
            </div>
          </div>
        </header>

        {/* Filter Bar */}
        <div className="flex items-center gap-2 p-4 border-b shrink-0">
          {filterChips.map((chip) => (
            <Button 
              key={chip.value}
              variant="outline" 
              size="sm" 
              className="h-7 px-3 text-[11px] font-medium border-white/10 bg-muted/30 hover:bg-muted/50 rounded-full gap-1"
            >
              {chip.label}
              <ChevronDown className="size-3 opacity-50" />
            </Button>
          ))}
        </div>

        {/* Grid Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {teams?.map((team: any) => {
              const Icon = getIcon(team.icon);
              const isOwner = user?.id === team.ownerId;

              return (
                <div 
                  key={team._id}
                  role="button"
                  tabIndex={0}
                  onClick={() => router.push(`/dashboard/teams/${team._id}`)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      router.push(`/dashboard/teams/${team._id}`);
                    }
                  }}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d0d] transition-all hover:border-white/20 cursor-pointer"
                >
                  {/* Card Header/Banner */}
                  <div className={cn("h-24 w-full relative", team.color || "bg-indigo-500")}>
                    <div className="absolute inset-0 bg-black/40" />
                    {/* Visual placeholder for team thumb */}
                    <div className="absolute inset-4 rounded-xl bg-white/5 border border-white/10 flex flex-col p-3 gap-2">
                       <div className="h-2.5 w-12 rounded bg-white/5" />
                       <div className="h-2.5 w-24 rounded bg-white/10" />
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="flex flex-col p-4 pt-0 -mt-5 relative z-10">
                    <div className="flex items-end justify-between">
                      <div className={cn(
                        "flex size-10 items-center justify-center rounded-xl text-white shadow-xl ring-4 ring-[#0d0d0d]",
                        team.color || "bg-indigo-500"
                      )}>
                        <Icon className="size-5" />
                      </div>
                    </div>

                    <div className="mt-4 space-y-1">
                      <h3 className="font-bold text-foreground truncate">{team.name}</h3>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground">{team.memberCount} members</p>
                        <div className="flex -space-x-2">
                          {team.members?.slice(0, 4).map((mId: string) => {
                            const isMe = user?.id === mId;
                            return (
                              <Tooltip key={mId}>
                                <TooltipTrigger asChild>
                                  <div className="relative group/avatar cursor-pointer">
                                    <Avatar className="size-6 border-2 border-[#0d0d0d] shadow-sm transition-transform hover:scale-110">
                                      {isMe && user?.profilePictureUrl ? (
                                        <AvatarImage src={user.profilePictureUrl} />
                                      ) : null}
                                      <AvatarFallback className="bg-primary/20 text-[8px] font-bold text-white">
                                        {mId.slice(0, 2).toUpperCase()}
                                      </AvatarFallback>
                                    </Avatar>
                                    {isOwner && (
                                      <div 
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleRemoveMember(team._id, mId);
                                        }}
                                        className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-full opacity-0 group-hover/avatar:opacity-100 transition-opacity"
                                      >
                                        <X className="size-3 text-white" />
                                      </div>
                                    )}
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="bg-[#1a1a1a] border-white/10 text-white text-[10px]">
                                  {isMe ? (user?.firstName || "jenasxz") : `Member: ${mId.slice(0, 8)}`}
                                </TooltipContent>
                              </Tooltip>
                            );
                          })}
                          {team.memberCount > 4 && (
                            <div className="size-6 rounded-full bg-muted border-2 border-[#0d0d0d] flex items-center justify-center text-[8px] font-bold">
                              +{team.memberCount - 4}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Hover Actions */}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="size-8 rounded-full bg-black/80 text-white hover:bg-black">
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-32 border-white/10 bg-[#1a1a1a] text-white">
                        <DropdownMenuItem 
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingTeam({
                              id: team._id,
                              name: team.name,
                              description: team.description,
                              icon: team.icon,
                              color: team.color || "bg-indigo-500",
                            });
                          }}
                          className="gap-2 cursor-pointer focus:bg-white/10"
                        >
                          <Edit2 className="size-3.5" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeletingTeamId(team._id);
                          }}
                          className="gap-2 text-red-400 cursor-pointer focus:bg-red-500/10 focus:text-red-400"
                        >
                          <Trash2 className="size-3.5" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              );
            })}

            {teams?.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-center border-2 border-dashed rounded-3xl opacity-50">
                 <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Users className="size-8" />
                 </div>
                 <h3 className="text-lg font-semibold">No teams found</h3>
                 <p className="text-sm text-muted-foreground">Get started by creating your first team!</p>
              </div>
            )}
          </div>
        </div>

        <CreateTeamModal 
          isOpen={!!editingTeam}
          onClose={() => setEditingTeam(null)}
          initialData={editingTeam}
        />

        <DeleteConfirmDialog
          open={!!deletingTeamId}
          onOpenChange={(open) => !open && setDeletingTeamId(null)}
          onConfirm={handleDelete}
          title="Delete Team"
          description="Are you sure you want to delete this team? This action cannot be undone and all members will lose access."
        />
      </div>
    </TooltipProvider>
  );
}
