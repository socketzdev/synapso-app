import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getOrganizationId, getUserId } from "./auth";
import { paginationOptsValidator } from "convex/server";

/**
 * Lista mensagens de um canal com paginação.
 */
export const list = query({
  args: { 
    channelId: v.id("channels"),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    const orgId = await getOrganizationId(ctx);
    const channel = await ctx.db.get(args.channelId);
    
    if (!channel) return null;

    const team = await ctx.db.get(channel.teamId);
    if (!team || team.organizationId !== orgId) {
      throw new Error("Unauthorized");
    }

    const messages = await ctx.db
      .query("channelMessages")
      .withIndex("by_channel_created", (q) => q.eq("channelId", args.channelId))
      .order("desc")
      .paginate(args.paginationOpts);

    return messages;
  },
});

/**
 * Busca uma mensagem específica.
 */
export const get = query({
  args: { id: v.id("channelMessages") },
  handler: async (ctx, { id }) => {
    return await ctx.db.get(id);
  },
});

/**
 * Envia uma mensagem em um canal.
 */
export const send = mutation({
  args: {
    channelId: v.id("channels"),
    body: v.string(),
    parentId: v.optional(v.id("channelMessages")),
    type: v.optional(v.union(v.literal("text"), v.literal("ai"), v.literal("system"))),
  },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    const orgId = await getOrganizationId(ctx);
    const channel = await ctx.db.get(args.channelId);

    if (!channel) throw new Error("Channel not found");

    const team = await ctx.db.get(channel.teamId);
    if (!team || team.organizationId !== orgId) {
      throw new Error("Unauthorized");
    }

    const messageId = await ctx.db.insert("channelMessages", {
      channelId: args.channelId,
      userId,
      body: args.body,
      type: args.type || "text",
      parentId: args.parentId,
      createdAt: Date.now(),
    });

    // Se for uma resposta em thread, atualiza o contador do pai
    if (args.parentId) {
      const parent = await ctx.db.get(args.parentId);
      if (parent) {
        await ctx.db.patch(args.parentId, {
          threadCount: (parent.threadCount || 0) + 1,
        });
      }
    }

    return messageId;
  },
});

/**
 * Adiciona ou remove uma reação de uma mensagem.
 */
export const toggleReaction = mutation({
  args: {
    messageId: v.id("channelMessages"),
    emoji: v.string(),
  },
  handler: async (ctx, { messageId, emoji }) => {
    const userId = await getUserId(ctx);
    
    const existing = await ctx.db
      .query("reactions")
      .withIndex("by_message_and_user", (q) => 
        q.eq("messageId", messageId).eq("userId", userId)
      )
      .filter((q) => q.eq(q.field("emoji"), emoji))
      .first();

    if (existing) {
      await ctx.db.delete(existing._id);
      return { action: "removed" };
    } else {
      await ctx.db.insert("reactions", {
        messageId,
        userId,
        emoji,
      });
      return { action: "added" };
    }
  },
});

/**
 * Lista as reações de uma mensagem.
 */
export const getReactions = query({
  args: { messageId: v.id("channelMessages") },
  handler: async (ctx, { messageId }) => {
    const reactions = await ctx.db
      .query("reactions")
      .withIndex("by_message", (q) => q.eq("messageId", messageId))
      .collect();
    
    // Agrupa por emoji
    const grouped = reactions.reduce((acc, curr) => {
      acc[curr.emoji] = (acc[curr.emoji] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped).map(([emoji, count]) => ({
      emoji,
      count,
    }));
  },
});

/**
 * Lista mensagens de uma thread específica.
 */
export const getThread = query({
  args: { parentId: v.id("channelMessages") },
  handler: async (ctx, { parentId }) => {
    return await ctx.db
      .query("channelMessages")
      .withIndex("by_parent", (q) => q.eq("parentId", parentId))
      .order("asc")
      .collect();
  },
});
