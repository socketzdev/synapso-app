import { v } from "convex/values";
import { mutation, query, action, internalMutation, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { getUserId } from "./auth";

/**
 * Salva ou atualiza uma integração do Slack.
 */
export const saveIntegration = mutation({
  args: {
    teamId: v.id("teams"),
    slackTeamId: v.string(),
    slackTeamName: v.string(),
    accessToken: v.string(),
    botUserId: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("slackIntegrations")
      .withIndex("by_team", (q) => q.eq("teamId", args.teamId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        accessToken: args.accessToken,
        slackTeamName: args.slackTeamName,
        botUserId: args.botUserId,
      });
      return existing._id;
    }

    return await ctx.db.insert("slackIntegrations", {
      ...args,
      createdAt: Date.now(),
    });
  },
});

/**
 * Busca a integração ativa de um time.
 */
export const getIntegration = query({
  args: { teamId: v.id("teams") },
  handler: async (ctx, { teamId }) => {
    return await ctx.db
      .query("slackIntegrations")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .unique();
  },
});

/**
 * Action para enviar mensagens do Synapso para o Slack.
 */
export const sendMessageToSlack = action({
  args: {
    teamId: v.id("teams"),
    text: v.string(),
    channelId: v.id("channels"),
  },
  handler: async (ctx, args) => {
    const integration = await ctx.runQuery(internal.slack.getInternalIntegration, { teamId: args.teamId });
    if (!integration || !integration.slackChannelId) return;

    await fetch("https://slack.com/api/chat.postMessage", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${integration.accessToken}`,
      },
      body: JSON.stringify({
        channel: integration.slackChannelId,
        text: args.text,
      }),
    });
  },
});

/**
 * Mutation interna para salvar mensagens vindas do Slack.
 */
export const handleIncomingMessage = internalMutation({
  args: {
    slackTeamId: v.string(),
    slackUserId: v.string(),
    text: v.string(),
    slackChannelId: v.string(),
  },
  handler: async (ctx, args) => {
    const integration = await ctx.db
      .query("slackIntegrations")
      .withIndex("by_slack_team", (q) => q.eq("slackTeamId", args.slackTeamId))
      .unique();

    if (!integration || !integration.syncChannelId) return;

    // Busca o usuário do Synapso ou usa um fallback de sistema
    const user = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.slackUserId)) // Simplificação: mapeando ID direto
      .unique();

    const messageId = await ctx.db.insert("channelMessages", {
      channelId: integration.syncChannelId,
      userId: user?.userId || "slack_bot",
      body: args.text,
      type: "text",
      createdAt: Date.now(),
    });

    // Gera embedding para busca via IA
    await ctx.scheduler.runAfter(0, internal.embeddings.generateMessageEmbedding, { messageId });
  },
});

// Helpers internos
export const getInternalIntegration = internalQuery({
  args: { teamId: v.id("teams") },
  handler: async (ctx, { teamId }) => {
    return await ctx.db
      .query("slackIntegrations")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .unique();
  },
});
