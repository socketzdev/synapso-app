import { v } from "convex/values";
import { internalAction, internalMutation, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { google } from "@ai-sdk/google";
import { embed, embedMany } from "ai";

const embeddingModel = google.textEmbeddingModel("text-embedding-004");

/**
 * Gera e salva o embedding para uma mensagem do canal.
 */
export const generateMessageEmbedding = internalAction({
  args: { messageId: v.id("channelMessages") },
  handler: async (ctx, { messageId }) => {
    const message = await ctx.runQuery(internal.embeddings.getMessageText, { messageId });
    if (!message || !message.body) return;

    const { embedding } = await embed({
      model: embeddingModel as any,
      value: message.body,
    });

    await ctx.runMutation(internal.embeddings.patchMessageEmbedding, {
      messageId,
      embedding,
    });
  },
});

/**
 * Gera e salva o embedding para uma tarefa.
 */
export const generateTaskEmbedding = internalAction({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, { taskId }) => {
    const task = await ctx.runQuery(internal.embeddings.getTaskText, { taskId });
    if (!task) return;

    const textToEmbed = `Task: ${task.title}. Description: ${task.description || ""}`;
    const { embedding } = await embed({
      model: embeddingModel as any,
      value: textToEmbed,
    });

    await ctx.runMutation(internal.embeddings.patchTaskEmbedding, {
      taskId,
      embedding,
    });
  },
});

/**
 * Ferramenta central de busca: Pesquisa no histórico de mensagens e tarefas.
 */
export const searchKnowledgeBase = internalAction({
  args: { query: v.string(), organizationId: v.string() },
  handler: async (ctx, { query, organizationId }) => {
    const { embedding } = await embed({
      model: embeddingModel as any,
      value: query,
    });

    // Busca mensagens
    const messageResults = await ctx.vectorSearch("channelMessages", "by_embedding", {
      vector: embedding,
      limit: 5,
    });

    // Busca tarefas
    const taskResults = await ctx.vectorSearch("tasks", "by_embedding", {
      vector: embedding,
      limit: 5,
      filter: (q) => q.eq("organizationId", organizationId),
    });

    const messages = await ctx.runQuery(internal.embeddings.fetchResults, {
      messageIds: messageResults.map((r) => r._id as any),
      taskIds: taskResults.map((r) => r._id as any),
    });

    let context = "TEAM KNOWLEDGE BASE SEARCH RESULTS:\n\n";

    if (messages.tasks.length > 0) {
      context += "RELEVANT TASKS:\n";
      messages.tasks.forEach((t) => {
        context += `- [Task] ${t.title} (${t.status}): ${t.description || "No description"}\n`;
      });
      context += "\n";
    }

    if (messages.messages.length > 0) {
      context += "RELEVANT MESSAGES:\n";
      messages.messages.forEach((m) => {
        context += `- [Message in #${m.channelName}] ${m.userName}: ${m.body}\n`;
      });
    }

    if (messages.tasks.length === 0 && messages.messages.length === 0) {
      return "No relevant historical information found in the knowledge base.";
    }

    return context;
  },
});

// --- Internal Helper Queries/Mutations ---

export const getMessageText = internalQuery({
  args: { messageId: v.id("channelMessages") },
  handler: async (ctx, { messageId }) => {
    return await ctx.db.get(messageId);
  },
});

export const getTaskText = internalQuery({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, { taskId }) => {
    return await ctx.db.get(taskId);
  },
});

export const patchMessageEmbedding = internalMutation({
  args: { messageId: v.id("channelMessages"), embedding: v.array(v.number()) },
  handler: async (ctx, { messageId, embedding }) => {
    await ctx.db.patch(messageId, { embedding });
  },
});

export const patchTaskEmbedding = internalMutation({
  args: { taskId: v.id("tasks"), embedding: v.array(v.number()) },
  handler: async (ctx, { taskId, embedding }) => {
    await ctx.db.patch(taskId, { embedding });
  },
});

export const fetchResults = internalQuery({
  args: { 
    messageIds: v.array(v.id("channelMessages")),
    taskIds: v.array(v.id("tasks"))
  },
  handler: async (ctx, { messageIds, taskIds }) => {
    const tasks = await Promise.all(taskIds.map((id) => ctx.db.get(id)));
    const rawMessages = await Promise.all(messageIds.map((id) => ctx.db.get(id)));
    
    const enrichedMessages = await Promise.all(rawMessages.filter(m => !!m).map(async (m) => {
      const channel = await ctx.db.get(m!.channelId);
      const user = await ctx.db.query("users").withIndex("by_userId", q => q.eq("userId", m!.userId)).unique();
      return {
        body: m!.body,
        channelName: channel?.name || "unknown",
        userName: user?.name || "User",
      };
    }));

    return {
      tasks: tasks.filter((t) => t !== null) as any[],
      messages: enrichedMessages,
    };
  },
});
