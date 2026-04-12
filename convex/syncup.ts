import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getUserId } from "./auth";

import { internal } from "./_generated/api";

/**
 * Inicia uma nova chamada SyncUp em um canal.
 */
export const startCall = mutation({
  args: { channelId: v.id("channels") },
  handler: async (ctx, { channelId }) => {
    const userId = await getUserId(ctx);

    // Verifica se já existe uma call ativa
    const existing = await ctx.db
      .query("calls")
      .withIndex("by_channel_active", (q) => 
        q.eq("channelId", channelId).eq("isActive", true)
      )
      .unique();

    if (existing) return existing._id;

    const callId = await ctx.db.insert("calls", {
      channelId,
      hostId: userId,
      participants: [userId],
      isActive: true,
      startedAt: Date.now(),
    });

    // Envia mensagem automática no chat informando o início da call
    const messageId = await ctx.db.insert("channelMessages", {
      channelId,
      userId,
      body: "I started a SyncUp call. Join me!",
      type: "text",
      createdAt: Date.now(),
    });

    // Gera embedding para a mensagem automática (Team Brain)
    await ctx.scheduler.runAfter(0, internal.embeddings.generateMessageEmbedding, { messageId });

    return callId;
  },
});

/**
 * Sai de uma chamada. Se for o último, marca como inativa.
 */
export const leaveCall = mutation({
  args: { callId: v.id("calls") },
  handler: async (ctx, { callId }) => {
    const userId = await getUserId(ctx);
    const call = await ctx.db.get(callId);
    if (!call) return;

    const newParticipants = call.participants.filter(p => p !== userId);
    
    if (newParticipants.length === 0) {
      await ctx.db.patch(callId, {
        participants: [],
        isActive: false,
        endedAt: Date.now(),
      });
    } else {
      await ctx.db.patch(callId, {
        participants: newParticipants,
      });
    }
  },
});

/**
 * Busca a chamada ativa de um canal.
 */
export const getActiveCall = query({
  args: { channelId: v.id("channels") },
  handler: async (ctx, { channelId }) => {
    return await ctx.db
      .query("calls")
      .withIndex("by_channel_active", (q) => 
        q.eq("channelId", channelId).eq("isActive", true)
      )
      .unique();
  },
});

/**
 * Lista todas as chamadas ativas.
 */
export const listActiveCalls = query({
  handler: async (ctx) => {
    return await ctx.db
      .query("calls")
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();
  },
});

/**
 * Entra em uma chamada existente.
 */
export const joinCall = mutation({
  args: { callId: v.id("calls") },
  handler: async (ctx, { callId }) => {
    const userId = await getUserId(ctx);
    const call = await ctx.db.get(callId);
    if (!call || !call.isActive) throw new Error("Call not active");

    if (!call.participants.includes(userId)) {
      await ctx.db.patch(callId, {
        participants: [...call.participants, userId],
      });

      // Envia mensagem informando que o usuário entrou na call
      const messageId = await ctx.db.insert("channelMessages", {
        channelId: call.channelId,
        userId,
        body: "I joined the SyncUp call.",
        type: "text",
        createdAt: Date.now(),
      });
      await ctx.scheduler.runAfter(0, internal.embeddings.generateMessageEmbedding, { messageId });
    }
    return callId;
  },
});
