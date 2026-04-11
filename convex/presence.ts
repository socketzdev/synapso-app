import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getUserId } from "./auth";

/**
 * Atualiza o status de presença do usuário.
 */
export const update = mutation({
  args: {
    teamId: v.id("teams"),
    status: v.union(v.literal("online"), v.literal("offline"), v.literal("typing")),
    channelId: v.optional(v.id("channels")),
  },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    
    const existing = await ctx.db
      .query("presence")
      .withIndex("by_team_and_user", (q) => 
        q.eq("teamId", args.teamId).eq("userId", userId)
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        status: args.status,
        channelId: args.channelId,
        lastSeen: Date.now(),
      });
    } else {
      await ctx.db.insert("presence", {
        teamId: args.teamId,
        userId,
        status: args.status,
        channelId: args.channelId,
        lastSeen: Date.now(),
      });
    }
  },
});

/**
 * Lista a presença de todos os membros de uma equipe.
 */
export const list = query({
  args: { teamId: v.id("teams") },
  handler: async (ctx, { teamId }) => {
    return await ctx.db
      .query("presence")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .collect();
  },
});
