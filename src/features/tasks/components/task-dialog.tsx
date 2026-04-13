"use client";

import { useEffect, useMemo, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calendar as CalendarIcon, ChevronDown, Flag } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { cn, getMemberDisplayName, getMemberInitials } from "@/lib/utils";
import { PER_PAGE } from "@/lib/constants";
import { useTRPC } from "@/trpc/client";
import {
  useMutation as useConvexMutation,
  usePaginatedQuery,
} from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import { defaultStatuses, priorityOptions } from "../lib/constants";
import type { Task, TaskPriority, TaskFormValues } from "../lib/types";
import { taskFormSchema } from "../lib/types";
import { getDefaultValues } from "../lib/utils";
import { useMembers } from "@/features/members/components/member-provider";

type TaskDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listId: Id<"lists">;
  mode?: "create" | "edit";
  task?: Task;
  taskId?: Id<"tasks">;
  defaultStatus?: TaskFormValues["status"];
  initialData?: Partial<TaskFormValues>;
};

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "px-3 py-2 text-sm font-medium border-b-2 -mb-px",
        active
          ? "border-foreground text-foreground"
          : "border-transparent text-muted-foreground",
      )}
    >
      {children}
    </button>
  );
}

function AssigneeOption({
  selected,
  onClick,
  avatar,
  name,
  subtitle,
}: {
  selected: boolean;
  onClick: () => void;
  avatar: React.ReactNode;
  name: string;
  subtitle?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent",
        selected && "bg-accent",
      )}
    >
      {avatar}
      <div className="flex flex-col min-w-0 flex-1 text-left">
        <span className="text-sm font-medium truncate">{name}</span>
        {subtitle && (
          <span className="text-xs text-muted-foreground truncate">
            {subtitle}
          </span>
        )}
      </div>
      {selected && <span className="text-xs text-muted-foreground">✓</span>}
    </button>
  );
}

export function TaskDialog({
  open,
  onOpenChange,
  listId,
  mode = "create",
  task,
  taskId,
  defaultStatus,
  initialData,
}: TaskDialogProps) {
  const trpc = useTRPC();
  const createTask = useConvexMutation(api.tasks.create);
  const updateTask = useConvexMutation(api.tasks.update);
  const [assigneesOpen, setAssigneesOpen] = useState(false);
  const [assigneeTab, setAssigneeTab] = useState<"people" | "agents">("people");
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [dueDateOpen, setDueDateOpen] = useState(false);
  const isEdit = mode === "edit";

  const { members, isLoading: isLoadingMembers } = useMembers();
  const {
    results: agents,
    isLoading: isLoadingAgents,
    status: agentsStatus,
    loadMore: loadMoreAgents,
  } = usePaginatedQuery(
    api.agentsCreation.listAgents,
    {},
    { initialNumItems: PER_PAGE },
  );

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: getDefaultValues(task, defaultStatus),
  });

  useEffect(() => {
    if (open) {
      const baseValues = getDefaultValues(
        isEdit ? task : undefined,
        isEdit ? undefined : defaultStatus,
      );
      form.reset({
        ...baseValues,
        ...(!isEdit ? initialData : {}),
      });
    }
  }, [open, isEdit, task, form, defaultStatus, initialData]);

  const assigneeIds = form.watch("assigneeIds") ?? [];
  const assignedMembers = members.filter((m) => assigneeIds.includes(m.id));
  const assignedAgents = agents.filter((a) => assigneeIds.includes(a._id));
  const totalAssigned = assignedMembers.length + assignedAgents.length;

  const toggleAssignee = (id: string) => {
    const ids = form.getValues("assigneeIds") ?? [];
    form.setValue(
      "assigneeIds",
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
    );
  };

  const membersStatus =
    isLoadingMembers && !members.length
      ? "LoadingFirstPage"
      : "Exhausted";

  const handleSubmit = async (data: TaskFormValues) => {
    if (isEdit && !taskId) return;
    try {
      const taskData = {
        title: data.title.trim(),
        description: data.description?.trim() || undefined,
        status: data.status,
        priority: data.priority || undefined,
        assigneeIds: data.assigneeIds?.length ? data.assigneeIds : [],
        startDate: data.startDate?.getTime() || undefined,
        dueDate: data.dueDate?.getTime() || undefined,
      };
      isEdit
        ? await updateTask({ id: taskId!, ...taskData })
        : await createTask({ listId, ...taskData });
      onOpenChange(false);
    } catch (error) {
      console.error(`Failed to ${isEdit ? "update" : "create"} task:`, error);
    }
  };

  const { isSubmitting } = form.formState;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-5xl max-h-[90vh] overflow-hidden p-0 bg-zinc-950 border-zinc-800 silk-grain">
        <div className="flex flex-col h-full">
          <DialogHeader className="p-6 border-b border-zinc-800 bg-zinc-900/40">
            <div className="flex items-center gap-3 mb-1">
               <div className="size-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.4)]" />
               <DialogTitle className="text-xl font-bold tracking-tight text-white">
                 {isEdit ? "Refine Task" : "New Task"}
               </DialogTitle>
            </div>
            <DialogDescription className="text-zinc-500 text-xs font-medium uppercase tracking-wider">
              {isEdit ? "Update architecture and parameters" : "Initialize a new task architecture"}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex-1 overflow-hidden flex flex-col">
            <div className="flex-1 overflow-y-auto p-8">
              <div className="grid grid-cols-12 gap-10">
                {/* Main Content Column */}
                <div className="col-span-12 lg:col-span-7 space-y-8">
                  <Controller
                    name="title"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-1">Task Title</label>
                        <Input
                          {...field}
                          className="h-14 text-xl font-semibold bg-zinc-900/50 border-zinc-800 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all placeholder:text-zinc-700"
                          placeholder="What needs to be done?"
                          autoFocus
                        />
                      </div>
                    )}
                  />

                  <Controller
                    name="description"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-1">Documentation</label>
                        <Textarea
                          {...field}
                          className="min-h-[200px] bg-zinc-900/30 border-zinc-800 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all placeholder:text-zinc-700 resize-none"
                          placeholder="Add detailed context or technical specs..."
                        />
                      </div>
                    )}
                  />
                </div>

                {/* Attributes Column */}
                <div className="col-span-12 lg:col-span-5 space-y-6 bg-zinc-900/20 rounded-xl p-6 border border-zinc-800/50">
                   <div className="space-y-4">
                      <Controller
                        name="status"
                        control={form.control}
                        render={({ field }) => (
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Status</label>
                            <Select value={field.value || "todo"} onValueChange={field.onChange}>
                              <SelectTrigger className="bg-zinc-900/80 border-zinc-800 h-10">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-zinc-900 border-zinc-800">
                                {defaultStatuses.map((s) => (
                                  <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}
                      />

                      <div className="grid grid-cols-1 gap-4">
                        <Controller
                          name="priority"
                          control={form.control}
                          render={({ field }) => (
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Priority</label>
                              <Select value={field.value || undefined} onValueChange={field.onChange}>
                                <SelectTrigger className="bg-zinc-900/80 border-zinc-800 h-10">
                                  <SelectValue placeholder="Select" />
                                </SelectTrigger>
                                <SelectContent className="bg-zinc-900 border-zinc-800">
                                  {priorityOptions.map((o) => (
                                    <SelectItem key={o.value} value={o.value}>
                                      <div className="flex items-center gap-2">
                                        <Flag className={cn("size-3.5", o.flagColor)} />
                                        <span className="text-sm">{o.label}</span>
                                      </div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}
                        />

                        <Controller
                          name="assigneeIds"
                          control={form.control}
                          render={() => (
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Assignees</label>
                              <Popover open={assigneesOpen} onOpenChange={setAssigneesOpen}>
                                <PopoverTrigger asChild>
                                  <Button variant="outline" className="w-full justify-between bg-zinc-900/80 border-zinc-800 h-10">
                                    {totalAssigned > 0 ? (
                                      <span className="text-sm text-zinc-300">{totalAssigned} Selected</span>
                                    ) : (
                                      <span className="text-zinc-500 text-sm">Select</span>
                                    )}
                                    <ChevronDown className="size-3.5 opacity-50" />
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-80 p-0 bg-zinc-900 border-zinc-800 shadow-2xl" align="end">
                                  <div className="grid grid-cols-2 border-b border-zinc-800">
                                    <TabButton active={assigneeTab === "people"} onClick={() => setAssigneeTab("people")}>People</TabButton>
                                    <TabButton active={assigneeTab === "agents"} onClick={() => setAssigneeTab("agents")}>Agents</TabButton>
                                  </div>
                                  <div className="max-h-64 overflow-y-auto p-2 silk-grain">
                                    {assigneeTab === "people" ? (
                                       members.map((m) => (
                                        <AssigneeOption
                                          key={m.id}
                                          selected={assigneeIds.includes(m.id)}
                                          onClick={() => toggleAssignee(m.id)}
                                          name={getMemberDisplayName(m)}
                                          avatar={<Avatar className="size-6"><AvatarImage src={m.profilePictureUrl || undefined} /><AvatarFallback className="text-[10px]">{getMemberInitials(m)}</AvatarFallback></Avatar>}
                                        />
                                      ))
                                    ) : (
                                       agents.map((a) => (
                                        <AssigneeOption
                                          key={a._id}
                                          selected={assigneeIds.includes(a._id)}
                                          onClick={() => toggleAssignee(a._id)}
                                          name={a.name}
                                          avatar={<Avatar className="size-6"><AvatarImage src={a.avatar} /><AvatarFallback className="text-[10px]">{a.name.slice(0,1)}</AvatarFallback></Avatar>}
                                        />
                                      ))
                                    )}
                                  </div>
                                </PopoverContent>
                              </Popover>
                            </div>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4 pb-4">
                        <Controller
                          name="startDate"
                          control={form.control}
                          render={({ field, fieldState }) => (
                            <DatePicker field={field} fieldState={fieldState} open={startDateOpen} onOpenChange={setStartDateOpen} label="Starts" placeholder="Pick" />
                          )}
                        />
                        <Controller
                          name="dueDate"
                          control={form.control}
                          render={({ field, fieldState }) => (
                            <DatePicker field={field} fieldState={fieldState} open={dueDateOpen} onOpenChange={setDueDateOpen} label="Ends" placeholder="Pick" />
                          )}
                        />
                      </div>
                   </div>
                </div>
              </div>
            </div>

            <DialogFooter className="p-6 border-t border-zinc-800 bg-zinc-900/40">
              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold h-11 px-8 rounded-lg shadow-lg shadow-indigo-500/10 active:scale-95 transition-all"
              >
                {isSubmitting ? "Processing..." : isEdit ? "Update Architecture" : "Deploy Task"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

type DatePickerProps = {
  field: {
    value: Date | null | undefined;
    onChange: (date: Date | null) => void;
  };
  fieldState: { invalid: boolean; error?: { message?: string } };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  label: string;
  placeholder: string;
};

const DatePicker = ({
  field,
  fieldState,
  open,
  onOpenChange,
  label,
  placeholder,
}: DatePickerProps) => (
  <Field className="w-full" data-invalid={fieldState.invalid}>
    <FieldLabel>{label}</FieldLabel>
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !field.value && "text-muted-foreground",
          )}
          type="button"
          aria-invalid={fieldState.invalid}
        >
          <CalendarIcon className="mr-2 size-4" />
          {field.value ? (
            field.value.toLocaleDateString()
          ) : (
            <span>{placeholder}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={field.value ?? undefined}
          onSelect={(date) => {
            field.onChange(date ?? null);
            if (date) onOpenChange(false);
          }}
          defaultMonth={field.value ?? undefined}
        />
      </PopoverContent>
    </Popover>
    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
  </Field>
);
