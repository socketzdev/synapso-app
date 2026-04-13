import { v, ConvexError } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getOrganizationId, getUserId } from "./auth";
import { Id } from "./_generated/dataModel";

export const list = query({
  args: {
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    listId: v.optional(v.id("lists")),
    assigneeId: v.optional(v.string()),
    priority: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const orgId = await getOrganizationId(ctx);
    
    let tasksQuery = ctx.db
      .query("tasks")
      .withIndex("by_organizationId_and_listId", (q) => q.eq("organizationId", orgId));

    const eventsQuery = ctx.db
      .query("calendarEvents")
      .withIndex("by_organization_and_time", (q) => q.eq("organizationId", orgId));

    const [allTasks, allEvents] = await Promise.all([
      tasksQuery.collect(),
      eventsQuery.collect(),
    ]);

    const filteredTasks = allTasks.filter((task) => {
      const hasDate = task.startDate || task.dueDate;
      if (!hasDate) return false;
      if (args.startDate && task.dueDate && task.dueDate < args.startDate) return false;
      if (args.endDate && task.startDate && task.startDate > args.endDate) return false;
      if (args.listId && task.listId !== args.listId) return false;
      if (args.assigneeId && !task.assigneeIds.includes(args.assigneeId)) return false;
      if (args.priority && task.priority !== args.priority) return false;
      return true;
    });

    const filteredEvents = allEvents.filter((event) => {
      if (args.startDate && event.endTime < args.startDate) return false;
      if (args.endDate && event.startTime > args.endDate) return false;
      return true;
    });

    return {
      tasks: filteredTasks,
      events: filteredEvents,
    };
  },
});

export const updateTaskSchedule = mutation({
  args: {
    id: v.id("tasks"),
    startDate: v.optional(v.number()),
    dueDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const orgId = await getOrganizationId(ctx);
    const task = await ctx.db.get(args.id);

    if (!task || task.organizationId !== orgId) {
      throw new ConvexError("Unauthorized or task not found");
    }

    await ctx.db.patch(args.id, {
      startDate: args.startDate,
      dueDate: args.dueDate,
      updatedAt: Date.now(),
    });
  },
});

export const getTeamWorkload = query({
  args: {
    startDate: v.number(),
    endDate: v.number(),
  },
  handler: async (ctx, args) => {
    const orgId = await getOrganizationId(ctx);
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_organizationId_and_listId", (q) => q.eq("organizationId", orgId))
      .collect();

    const workload: Record<string, Record<string, number>> = {};

    tasks.forEach((task) => {
      if (!task.startDate || !task.dueDate) return;
      
      task.assigneeIds.forEach((userId) => {
        if (!workload[userId]) workload[userId] = {};
        
        // Simplified workload: count tasks active on each day in range
        let current = new Date(Math.max(task.startDate!, args.startDate));
        const end = new Date(Math.min(task.dueDate!, args.endDate));

        while (current <= end) {
          const dayStr = current.toISOString().split("T")[0];
          workload[userId][dayStr] = (workload[userId][dayStr] || 0) + 1;
          current.setDate(current.getDate() + 1);
        }
      });
    });

    return workload;
  },
});

export const getSettings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getUserId(ctx);
    return await ctx.db
      .query("calendarSettings")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
  },
});

export const getDefaultList = query({
  args: {},
  handler: async (ctx) => {
    const orgId = await getOrganizationId(ctx);
    return await ctx.db
      .query("lists")
      .withIndex("by_organization", (q) => q.eq("organizationId", orgId))
      .first();
  },
});

export const updateSettings = mutation({
  args: {
    defaultView: v.optional(v.union(v.literal("day"), v.literal("week"), v.literal("month"))),
    showWorkload: v.optional(v.boolean()),
    sidebarOpen: v.optional(v.boolean()),
    visibleListIds: v.optional(v.array(v.id("lists"))),
  },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    const existing = await ctx.db
      .query("calendarSettings")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        ...args,
        updatedAt: Date.now(),
      });
    } else {
      await ctx.db.insert("calendarSettings", {
        userId,
        defaultView: args.defaultView ?? "month",
        showWorkload: args.showWorkload ?? false,
        sidebarOpen: args.sidebarOpen ?? true,
        visibleListIds: args.visibleListIds ?? [],
        updatedAt: Date.now(),
      });
    }
  },
});

export const createEvent = mutation({
  args: {
    type: v.union(v.literal("event"), v.literal("task"), v.literal("focus"), v.literal("ooo")),
    title: v.string(),
    description: v.optional(v.string()),
    startTime: v.number(),
    endTime: v.number(),
    color: v.string(),
    location: v.optional(v.string()),
    videoCallUrl: v.optional(v.string()),
    participants: v.array(v.string()),
    visibility: v.union(v.literal("public"), v.literal("private")),
    status: v.union(v.literal("busy"), v.literal("free"), v.literal("outofoffice")),
  },
  handler: async (ctx, args) => {
    const orgId = await getOrganizationId(ctx);
    const creatorId = await getUserId(ctx);
    const now = Date.now();

    return await ctx.db.insert("calendarEvents", {
      ...args,
      organizationId: orgId,
      creatorId,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const deleteEvent = mutation({
  args: { id: v.id("calendarEvents") },
  handler: async (ctx, args) => {
    const orgId = await getOrganizationId(ctx);
    const event = await ctx.db.get(args.id);
    if (!event || event.organizationId !== orgId) {
      throw new ConvexError("Unauthorized or not found");
    }
    await ctx.db.delete(args.id);
  },
});

export const updateEvent = mutation({
  args: {
    id: v.id("calendarEvents"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    startTime: v.optional(v.number()),
    endTime: v.optional(v.number()),
    color: v.optional(v.string()),
    location: v.optional(v.string()),
    videoCallUrl: v.optional(v.string()),
    participants: v.optional(v.array(v.string())),
    visibility: v.optional(v.union(v.literal("public"), v.literal("private"))),
    status: v.optional(v.union(v.literal("busy"), v.literal("free"), v.literal("outofoffice"))),
  },
  handler: async (ctx, args) => {
    const orgId = await getOrganizationId(ctx);
    const { id, ...updates } = args;
    const event = await ctx.db.get(id);

    if (!event || event.organizationId !== orgId) {
      throw new ConvexError("Unauthorized or event not found");
    }

    await ctx.db.patch(id, {
      ...updates,
      updatedAt: Date.now(),
    });
  },
});
