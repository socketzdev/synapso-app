import {
  Agent,
  getThreadMetadata,
  listUIMessages,
  stepCountIs,
  syncStreams,
  vStreamArgs,
  type ToolCtx,
} from "@convex-dev/agent";
import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";

import { components, internal } from "./_generated/api";
import {
  mutation,
  query,
  internalAction,
  action,
  internalQuery,
} from "./_generated/server";
import { getOrganizationId, getUserId } from "./auth";
import { tools } from "./tools";
import { z } from "zod";
import { createGroq } from "@ai-sdk/groq";

const groqProvider = createGroq({
  apiKey: process.env.GROQ_API_KEY,
});




export type BrainCtx = ToolCtx & {
  organizationId: string;
  userId: string;
};

import { getCompatibleModel } from "./lib/ai";
import { BRAIN_INSTRUCTIONS } from "./lib/prompts";
import { AI_MODELS } from "./lib/constants";

const groqBrainModel = groqProvider(AI_MODELS.DEFAULT_BRAIN);
const compatibleBrainModel = getCompatibleModel(groqBrainModel);

export const brainAgent = new Agent<BrainCtx>(components.agent, {
  name: "Brain",
  languageModel: compatibleBrainModel,
  instructions: BRAIN_INSTRUCTIONS,
  tools,
  stopWhen: stepCountIs(10),
  callSettings: {
    maxRetries: 10,
  },
});

export const sendMessage = mutation({
  args: {
    prompt: v.string(),
    threadId: v.optional(v.string()),
    spaceId: v.optional(v.id("spaces")),
    listId: v.optional(v.id("lists")),
  },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    const organizationId = await getOrganizationId(ctx);

    let threadId = args.threadId;
    if (!threadId) {
      const { threadId: newId } = await brainAgent.createThread(ctx, {
        userId,
      });
      threadId = newId;

      const existing = await ctx.db
        .query("currentThreads")
        .withIndex("by_userId", (q) => q.eq("userId", userId))
        .first();

      if (existing) {
        await ctx.db.patch(existing._id, { threadId });
      } else {
        await ctx.db.insert("currentThreads", { threadId, userId });
      }
    }

    const { messageId } = await brainAgent.saveMessage(ctx, {
      threadId,
      prompt: args.prompt,
      skipEmbeddings: true,
    });

    await ctx.scheduler.runAfter(0, internal.brain.streamAsync, {
      threadId,
      promptMessageId: messageId,
      spaceId: args.spaceId,
      listId: args.listId,
      organizationId,
      userId,
    });

    const details = await ctx.runQuery(internal.brain.getThreadDetails, {
      threadId,
    });
    if (!details?.title || !details?.summary) {
      await ctx.scheduler.runAfter(0, internal.brain.updateThreadTitle, {
        threadId,
        organizationId,
        userId,
      });
    }

    return { threadId };
  },
});

export const streamAsync = internalAction({
  args: {
    promptMessageId: v.string(),
    threadId: v.string(),
    spaceId: v.optional(v.id("spaces")),
    listId: v.optional(v.id("lists")),
    organizationId: v.string(),
    userId: v.string(),
  },
  handler: async (
    ctx,
    { promptMessageId, threadId, spaceId, listId, organizationId, userId },
  ) => {
    const contextMessages: { role: "user"; content: string }[] = [];
    let contextContent = "";

    if (spaceId || listId) {
      contextContent = `
        WORKSPACE CONTEXT:
        ${spaceId ? `Space ID: ${spaceId}` : ""}
        ${listId ? `List ID: ${listId}` : ""}

        IMPORTANT:
        1. Use the provided ID(s) directly when calling tools.
        2. Keep actions scoped to the specified ${spaceId && listId ? "space and list" : listId ? "list" : "space"} unless explicitly asked otherwise.
      `.trim();
    } else {
      contextContent = `
        WORKSPACE CONTEXT:
        Scope: Entire workspace

        IMPORTANT:
        1. Ask clarifying questions to identify which space or list the user means.
        2. Once identified, focus actions on that scope.
      `.trim();
    }

    if (contextContent.trim() !== "") {
      contextMessages.push({
        role: "user",
        content: contextContent,
      });
    }

    try {
      const result = await brainAgent.streamText(
        { ...ctx, organizationId, userId },
        { threadId },
        {
          promptMessageId,
          ...(contextMessages.length > 0 ? { messages: contextMessages } : {}),
        },
        {
          saveStreamDeltas: { chunking: "word", throttleMs: 100 },
        },
      );
      await result.consumeStream();
    } catch (error) {
      console.error("Groq Stream Error (Brain):", error);

      throw error;
    }
  },
});

export const listMessages = query({
  args: {
    threadId: v.string(),
    paginationOpts: paginationOptsValidator,
    streamArgs: vStreamArgs,
  },
  handler: async (ctx, args) => {
    await getOrganizationId(ctx);

    const { threadId, streamArgs } = args;

    const streams = await syncStreams(ctx, components.agent, {
      threadId,
      streamArgs,
    });

    const paginated = await listUIMessages(ctx, components.agent, args);

    return { ...paginated, streams };
  },
});

export const listThreads = query({
  args: {
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    const user_id = await getUserId(ctx);
    return await ctx.runQuery(components.agent.threads.listThreadsByUserId, {
      userId: user_id,
      paginationOpts: args.paginationOpts,
    });
  },
});

export const setCurrentThread = mutation({
  args: {
    threadId: v.string(),
  },
  handler: async (ctx, args) => {
    const user_id = await getUserId(ctx);

    const existing = await ctx.db
      .query("currentThreads")
      .withIndex("by_userId", (q) => q.eq("userId", user_id))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, { threadId: args.threadId });
    } else {
      await ctx.db.insert("currentThreads", {
        threadId: args.threadId,
        userId: user_id,
      });
    }
  },
});

export const getCurrentThread = query({
  handler: async (ctx) => {
    const user_id = await getUserId(ctx);
    const current = await ctx.db
      .query("currentThreads")
      .withIndex("by_userId", (q) => q.eq("userId", user_id))
      .first();
    return current?.threadId ?? null;
  },
});

export const getThreadDetails = internalQuery({
  args: { threadId: v.string() },
  handler: async (ctx, { threadId }) => {
    const { title, summary } = await getThreadMetadata(ctx, components.agent, {
      threadId,
    });
    return { title, summary };
  },
});

export const updateThreadTitle = internalAction({
  args: {
    threadId: v.string(),
    organizationId: v.string(),
    userId: v.string(),
  },
  handler: async (ctx, { threadId, organizationId, userId }) => {
    const { thread } = await brainAgent.continueThread(
      { ...ctx, organizationId, userId },
      { threadId },
    );
    const {
      object: { title, summary },
    } = await thread.generateObject(
      {
        schemaDescription:
          "Generate a title and summary for the thread. The title should be a single sentence that captures the main topic of the thread. The summary should be a short description of the thread that could be used to describe it to someone who hasn't read it.",
        schema: z.object({
          title: z.string().describe("The new title for the thread"),
          summary: z.string().describe("The new summary for the thread"),
        }),
        prompt: "Generate a title and summary for this thread.",
      },
      { storageOptions: { saveMessages: "none" } },
    );
    await thread.updateMetadata({ title, summary });
  },
});

export const renameThread = action({
  args: {
    threadId: v.string(),
    title: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    const organizationId = await getOrganizationId(ctx);
    const { thread } = await brainAgent.continueThread(
      { ...ctx, organizationId, userId },
      { threadId: args.threadId },
    );
    await thread.updateMetadata({ title: args.title });
  },
});

export const deleteThread = mutation({
  args: {
    threadId: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    const current = await ctx.db
      .query("currentThreads")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    if (current?.threadId === args.threadId) {
      await ctx.db.delete(current._id);
    }

    await brainAgent.deleteThreadAsync(ctx, { threadId: args.threadId });
  },
});
