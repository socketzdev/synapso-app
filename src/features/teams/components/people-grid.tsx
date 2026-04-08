import { 
  Users, 
  Search, 
  LayoutGrid, 
  List as ListIcon, 
  ChevronDown,
  Download,
  UserPlus,
  Upload
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PeopleCard } from "./people-card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useAuth } from "@workos-inc/authkit-nextjs/components";

export function PeopleGrid() {
  const { user } = useAuth();
  const members = useQuery(api.teams.listAllMembers);

  const handleExport = () => {
    if (!members || members.length === 0) return;

    // 1. Prepare data (ID, name resolution logic)
    const exportData = members.map((member) => {
      const isMe = user?.id === member.userId;
      return {
        id: member.userId,
        name: isMe ? (user.firstName || "Me") : `Member ${member.userId.slice(0, 4)}`,
        role: member.role,
        status: member.status,
      };
    });

    // 2. Build CSV string
    const headers = ["ID", "Name", "Role", "Status"];
    const csvContent = [
      headers.join(","),
      ...exportData.map(row => `${row.id},${row.name},${row.role},${row.status}`)
    ].join("\n");

    // 3. Trigger Download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `all_people_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filterChips = [
    { label: "Status", value: "status" },
    { label: "Team", value: "team" },
    { label: "Account type", value: "account" },
    { label: "Manager", value: "manager" },
    { label: "Sort", value: "sort" },
  ];

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-background">
      {/* Header Area */}
      <header className="flex h-12 items-center justify-between px-4 mt-2 shrink-0">
        <h1 className="text-xl font-bold">All People</h1>
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="h-8 gap-2 border-white/10 bg-muted/30 hover:bg-muted/50 rounded-lg text-xs font-semibold">
                <Upload className="size-3.5 rotate-180" />
                Export
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-52 p-4 bg-[#141414] border-white/10 rounded-xl shadow-2xl">
              <div className="space-y-4">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Export as...</p>
                <div className="flex items-center gap-3 p-2 rounded-lg bg-white/5 border border-white/5 cursor-pointer">
                  <div className="size-4 rounded-full border-2 border-blue-500 flex items-center justify-center">
                    <div className="size-2 rounded-full bg-blue-500" />
                  </div>
                  <span className="text-sm font-medium text-white">CSV (.csv)</span>
                </div>
                <div className="pt-2 border-t border-white/5">
                  <Button 
                    onClick={handleExport}
                    className="w-full h-9 gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-lg shadow-blue-900/20"
                  >
                    <Download className="size-3.5" />
                    Download
                  </Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
          <Button variant="default" size="sm" className="h-8 gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold">
            Invite
          </Button>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="flex items-center justify-between p-4 shrink-0">
        <div className="flex items-center gap-2">
          {filterChips.map((chip) => (
            <Button 
              key={chip.value}
              variant="outline" 
              size="sm" 
              className="h-8 px-3 text-[11px] font-medium border-white/5 bg-muted/20 hover:bg-muted/30 rounded-full gap-1"
            >
              {chip.label}
              <ChevronDown className="size-3 opacity-50" />
            </Button>
          ))}
        </div>
        
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="size-8">
            <Search className="size-4 text-muted-foreground" />
          </Button>
          <div className="flex items-center gap-1 bg-muted/50 p-0.5 rounded-lg border border-white/5">
            <Button variant="ghost" size="icon" className="size-7">
              <ListIcon className="size-4 text-muted-foreground" />
            </Button>
            <Button variant="secondary" size="icon" className="size-7 bg-white/10 shadow-sm ring-1 ring-white/10">
              <LayoutGrid className="size-4 text-white" />
            </Button>
          </div>
        </div>
      </div>

      {/* Grid Content */}
      <div className="flex-1 overflow-y-auto p-6 pt-2">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          {members?.map((member) => {
            const isMe = user?.id === member.userId;
            return (
              <PeopleCard 
                key={member.userId}
                name={isMe ? (user.firstName || "jenasxz") : `Member ${member.userId.slice(0, 4)}`}
                role={member.role}
                imageUrl={isMe ? (user.profilePictureUrl || undefined) : undefined}
                status={member.status}
              />
            );
          })}

          {!members && (
            <div className="col-span-full h-40 flex items-center justify-center opacity-50">
               Loading members...
            </div>
          )}

          {members?.length === 0 && (
            <div className="col-span-full h-40 flex items-center justify-center opacity-50">
               No people found in your organization.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
