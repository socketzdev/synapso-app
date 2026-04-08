"use client";

import * as React from "react";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from "@/components/ui/popover";
import { IconPickerWithColor, getIcon } from "@/components/icon-picker";
import { cn } from "@/lib/utils";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";

interface CreateTeamModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: {
    id: Id<"teams">;
    name: string;
    description?: string;
    icon: string;
    color: string;
  };
}

const DEFAULT_ICON = "Users";
const DEFAULT_COLOR = "bg-indigo-500";

export function CreateTeamModal({ isOpen, onClose, initialData }: CreateTeamModalProps) {
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [selectedIcon, setSelectedIcon] = React.useState(DEFAULT_ICON);
  const [selectedColor, setSelectedColor] = React.useState(DEFAULT_COLOR);
  const [showIconPicker, setShowIconPicker] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);

  const createTeam = useMutation(api.teams.create);
  const updateTeam = useMutation(api.teams.update);

  React.useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setDescription(initialData.description || "");
      setSelectedIcon(initialData.icon);
      setSelectedColor(initialData.color);
    } else {
      setName("");
      setDescription("");
      setSelectedIcon(DEFAULT_ICON);
      setSelectedColor(DEFAULT_COLOR);
    }
  }, [initialData, isOpen]);

  const handleReset = () => {
    if (initialData) {
      setName(initialData.name);
      setDescription(initialData.description || "");
      setSelectedIcon(initialData.icon);
      setSelectedColor(initialData.color);
    } else {
      setSelectedIcon(DEFAULT_ICON);
      setSelectedColor(DEFAULT_COLOR);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsLoading(true);
    try {
      if (initialData) {
        await updateTeam({
          id: initialData.id,
          name: name.trim(),
          description: description.trim() || undefined,
          icon: selectedIcon,
          color: selectedColor,
        });
        toast.success("Team updated successfully");
      } else {
        await createTeam({
          name: name.trim(),
          description: description.trim() || undefined,
          icon: selectedIcon,
          color: selectedColor,
        });
        toast.success("Team created successfully");
      }
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Failed to create team");
    } finally {
      setIsLoading(false);
    }
  };

  const SelectedIconComponent = getIcon(selectedIcon);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] border-white/10 bg-background shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Create Team</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Use Teams to easily create groups of people you can assign to tasks, mention in comments, or add as watchers.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Popover open={showIconPicker} onOpenChange={setShowIconPicker}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "flex size-14 shrink-0 items-center justify-center rounded-xl text-white transition-all hover:scale-105 active:scale-95 shadow-lg",
                      selectedColor
                    )}
                  >
                    <SelectedIconComponent className="size-7" />
                  </button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-[320px] p-0 border-white/10 bg-background/95 backdrop-blur-xl shadow-2xl">
                  <IconPickerWithColor
                    icon={selectedIcon}
                    color={selectedColor}
                    onIconChange={setSelectedIcon}
                    onColorChange={setSelectedColor}
                    onReset={handleReset}
                  />
                </PopoverContent>
              </Popover>
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="name" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Team name
                </Label>
                <Input
                  id="name"
                  placeholder="Team name..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-muted/50 border-white/5 focus-visible:ring-primary/20 transition-all"
                  required
                />
              </div>
            </div>
            
            <div className="space-y-1.5">
              <Label htmlFor="description" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Description (optional)
              </Label>
              <Textarea
                id="description"
                placeholder="Add Team description, information, and wiki"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[100px] bg-muted/50 border-white/5 resize-none focus-visible:ring-primary/20 transition-all"
              />
            </div>
          </div>

          <DialogFooter>
            <Button 
              type="submit" 
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-10"
              disabled={isLoading || !name.trim()}
            >
              {isLoading ? "Creating..." : "Create Team"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
