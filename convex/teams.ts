import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getOrganizationId, getUserId } from "./auth";

export const create = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    icon: v.string(),
    color: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const orgId = await getOrganizationId(ctx);
    const userId = await getUserId(ctx);

    const teamId = await ctx.db.insert("teams", {
      name: args.name,
      description: args.description,
      icon: args.icon,
      color: args.color,
      organizationId: orgId,
      ownerId: userId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    await ctx.db.insert("teamMembers", {
      teamId,
      userId,
      role: "admin",
      joinedAt: Date.now(),
    });

    // Cria o canal padrão "Geral"
    await ctx.db.insert("channels", {
      teamId,
      name: "geral",
      description: "Canal padrão para conversas da equipe",
      type: "public",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    // Cria o canal padrão "Welcome"
    await ctx.db.insert("channels", {
      teamId,
      name: "welcome",
      description: "Welcome to your new workspace!",
      type: "public",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return teamId;
  },
});

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    const orgId = await getOrganizationId(ctx);
    const teams = await ctx.db
      .query("teams")
      .withIndex("by_organization", (q) => q.eq("organizationId", orgId))
      .order("desc")
      .collect();

    return Promise.all(
      teams.map(async (team) => {
        const members = await ctx.db
          .query("teamMembers")
          .withIndex("by_team", (q) => q.eq("teamId", team._id))
          .collect();
        return {
          ...team,
          members: members.map((m) => m.userId),
          memberCount: members.length,
        };
      })
    );
  },
});

export const get = query({
  args: { id: v.id("teams") },
  handler: async (ctx, args) => {
    const orgId = await getOrganizationId(ctx);
    const userId = await getUserId(ctx);
    const team = await ctx.db.get(args.id);

    if (!team) return null;
    if (team.organizationId !== orgId) return null;

    const membership = await ctx.db
      .query("teamMembers")
      .withIndex("by_team_and_user", (q) =>
        q.eq("teamId", team._id).eq("userId", userId),
      )
      .unique();
    if (!membership) return null;

    const members = await ctx.db
      .query("teamMembers")
      .withIndex("by_team", (q) => q.eq("teamId", team._id))
      .collect();

    return {
      ...team,
      members: members.map((m) => m.userId),
      memberCount: members.length,
      isOwner: team.ownerId === userId,
    };
  },
});

export const getMyTeams = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getUserId(ctx);
    const memberships = await ctx.db
      .query("teamMembers")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    return Promise.all(
      memberships.map(async (m) => {
        const team = await ctx.db.get(m.teamId);
        return team;
      })
    );
  },
});

export const update = mutation({
  args: {
    id: v.id("teams"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    icon: v.optional(v.string()),
    color: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    const userId = await getUserId(ctx);
    const team = await ctx.db.get(id);

    if (!team || team.ownerId !== userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.patch(id, {
      ...updates,
      updatedAt: Date.now(),
    });

    return id;
  },
});

export const remove = mutation({
  args: { id: v.id("teams") },
  handler: async (ctx, { id }) => {
    const userId = await getUserId(ctx);
    const team = await ctx.db.get(id);

    if (!team || team.ownerId !== userId) {
      throw new Error("Unauthorized");
    }

    // Remove all team members first
    const members = await ctx.db
      .query("teamMembers")
      .withIndex("by_team", (q) => q.eq("teamId", id))
      .collect();

    for (const member of members) {
      await ctx.db.delete(member._id);
    }

    await ctx.db.delete(id);
    return id;
  },
});

export const removeMember = mutation({
  args: {
    teamId: v.id("teams"),
    userId: v.string(),
  },
  handler: async (ctx, { teamId, userId }) => {
    const currentUserId = await getUserId(ctx);
    const team = await ctx.db.get(teamId);

    if (!team || team.ownerId !== currentUserId) {
      throw new Error("Unauthorized");
    }

    const membership = await ctx.db
      .query("teamMembers")
      .withIndex("by_team_and_user", (q) => q.eq("teamId", teamId).eq("userId", userId))
      .unique();

    if (membership) {
      await ctx.db.delete(membership._id);
    }

    return teamId;
  },
});

export const getMembers = query({
  args: { teamId: v.id("teams") },
  handler: async (ctx, { teamId }) => {
    const memberships = await ctx.db
      .query("teamMembers")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .collect();

    const membersWithProfiles = [];
    for (const membership of memberships) {
      const profile = await ctx.db
        .query("users")
        .withIndex("by_userId", (q) => q.eq("userId", membership.userId))
        .unique();
      
      membersWithProfiles.push({
        ...membership,
        profile: profile || {
          name: "User",
          pictureUrl: undefined,
        },
      });
    }

    return membersWithProfiles;
  },
});

export const listAllMembers = query({
  args: {},
  handler: async (ctx) => {
    const orgId = await getOrganizationId(ctx);
    
    const teams = await ctx.db
      .query("teams")
      .withIndex("by_organization", (q) => q.eq("organizationId", orgId))
      .collect();

    const teamIds = teams.map((t) => t._id);
    const allUserIds = new Set<string>();

    for (const teamId of teamIds) {
      const memberships = await ctx.db
        .query("teamMembers")
        .withIndex("by_team", (q) => q.eq("teamId", teamId))
        .collect();
      memberships.forEach(m => allUserIds.add(m.userId));
    }

    const uniqueUserIds = Array.from(allUserIds);
    const membersWithProfiles = [];

    for (const userId of uniqueUserIds) {
      const profile = await ctx.db
        .query("users")
        .withIndex("by_userId", (q) => q.eq("userId", userId))
        .unique();
      
      membersWithProfiles.push({
        userId,
        role: "Member",
        status: "online" as const,
        profile: profile || {
          name: "User",
          pictureUrl: undefined,
        },
      });
    }

    return membersWithProfiles;
  },
});
