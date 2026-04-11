// convex/channels.ts
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getOrganizationId, getUserId } from "./auth";

/**
 * Lista todos os canais de uma equipe.
 */
export const listByTeam = query({
  args: { teamId: v.id("teams") },
  handler: async (ctx, { teamId }) => {
    const orgId = await getOrganizationId(ctx);
    const team = await ctx.db.get(teamId);
    
    if (!team || team.organizationId !== orgId) {
      return [];
    }

    return await ctx.db
      .query("channels")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .collect();
  },
});

/**
 * Cria um novo canal em uma equipe.
 */
export const create = mutation({
  args: {
    teamId: v.id("teams"),
    name: v.string(),
    description: v.optional(v.string()),
    type: v.union(v.literal("public"), v.literal("private")),
  },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    const orgId = await getOrganizationId(ctx);
    const team = await ctx.db.get(args.teamId);

    if (!team || team.organizationId !== orgId) {
      throw new Error("Team not found or unauthorized");
    }

    // Verifica se já existe um canal com esse nome
    const existing = await ctx.db
      .query("channels")
      .withIndex("by_team_name", (q) => q.eq("teamId", args.teamId).eq("name", args.name))
      .first();

    if (existing) {
      throw new Error("Channel already exists");
    }

    const channelId = await ctx.db.insert("channels", {
      ...args,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return channelId;
  },
});

/**
 * Busca um canal específico.
 */
export const get = query({
  args: { id: v.id("channels") },
  handler: async (ctx, { id }) => {
    const orgId = await getOrganizationId(ctx);
    const channel = await ctx.db.get(id);
    
    if (!channel) return null;

    const team = await ctx.db.get(channel.teamId);
    if (!team || team.organizationId !== orgId) {
      return null;
    }

    return channel;
  },
});
