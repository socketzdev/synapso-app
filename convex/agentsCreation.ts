import {
  Agent,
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
  internalQuery,
} from "./_generated/server";
import { getOrganizationId, getUserId } from "./auth";
import {
  createOrUpdateAgent,
  listSpaces,
  getSpace,
  findSpaceByName,
  listListsBySpace,
  getList,
  findListByName,
  listTasks,
  getTask,
  findTask,
  listMembers,
} from "./tools";
import { createGroq } from "@ai-sdk/groq";

const groqProvider = createGroq({
  apiKey: process.env.GROQ_API_KEY,
});


export type CreateAgentCtx = ToolCtx & {
  organizationId: string;
  ownerId: string;
};

import { getCompatibleModel } from "./lib/ai";
import { AGENT_CREATOR_INSTRUCTIONS } from "./lib/prompts";
import { AI_MODELS } from "./lib/constants";

const groqModel = groqProvider(AI_MODELS.DEFAULT_BRAIN);
const compatibleModel = getCompatibleModel(groqModel);

const CreateAgent = new Agent<CreateAgentCtx>(components.agent, {
  name: "Create Super Agents",
  languageModel: compatibleModel,
  instructions: AGENT_CREATOR_INSTRUCTIONS,
  tools: {
    createOrUpdateAgent,
    listSpaces,
    getSpace,
    findSpaceByName,
    listListsBySpace,
    getList,
    findListByName,
    listTasks,
    getTask,
    findTask,
    listMembers,
  },
  stopWhen: stepCountIs(10),
  callSettings: {
    maxRetries: 10,
  },
});

export const sendMessage = mutation({
  args: {
    prompt: v.string(),
    threadId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const organizationId = await getOrganizationId(ctx);
    const userId = await getUserId(ctx);
    let threadId = args.threadId;
    if (!threadId) {
      const { threadId: newId } = await CreateAgent.createThread(ctx, {
        userId: organizationId,
      });
      threadId = newId;
    }

    const { messageId } = await CreateAgent.saveMessage(ctx, {
      threadId,
      prompt: args.prompt,
      skipEmbeddings: true,
    });

    await ctx.scheduler.runAfter(0, internal.agentsCreation.streamAsync, {
      threadId,
      promptMessageId: messageId,
      organizationId,
      ownerId: userId,
    });

    return { threadId };
  },
});

export const streamAsync = internalAction({
  args: {
    promptMessageId: v.string(),
    threadId: v.string(),
    organizationId: v.string(),
    ownerId: v.string(),
  },
  handler: async (
    ctx,
    { promptMessageId, threadId, organizationId, ownerId },
  ) => {
    try {
      const result = await CreateAgent.streamText(
        { ...ctx, organizationId, ownerId } as CreateAgentCtx,
        { threadId },
        {
          promptMessageId,
        },
        {
          saveStreamDeltas: { chunking: "word", throttleMs: 100 },
        },
      );
      await result.consumeStream();
    } catch (error) {
      console.error("Groq Stream Error (Super Agents):", error);

      throw error;
    }
  },
});

export const listThreads = query({
  args: {
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    const organizationId = await getOrganizationId(ctx);
    return await ctx.runQuery(components.agent.threads.listThreadsByUserId, {
      userId: organizationId,
      paginationOpts: args.paginationOpts,
    });
  },
});

export const listAgents = query({
  args: {
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, { paginationOpts }) => {
    const organizationId = await getOrganizationId(ctx);
    return ctx.db
      .query("agents")
      .withIndex("by_organization", (q) =>
        q.eq("organizationId", organizationId),
      )
      .order("desc")
      .paginate(paginationOpts);
  },
});

export const listOrgAgents = query({
  args: {},
  handler: async (ctx) => {
    const organizationId = await getOrganizationId(ctx);
    return await ctx.db
      .query("agents")
      .withIndex("by_organization", (q) =>
        q.eq("organizationId", organizationId),
      )
      .collect();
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

export const getAgentByThreadId = query({
  args: { threadId: v.string() },
  handler: async (ctx, { threadId }) => {
    await getOrganizationId(ctx);
    return await ctx.db
      .query("agents")
      .withIndex("by_threadId", (q) => q.eq("threadId", threadId))
      .first();
  },
});

export const getAgentSchedules = query({
  args: { agentId: v.id("agents") },
  handler: async (ctx, { agentId }) => {
    await getOrganizationId(ctx);
    return await ctx.db
      .query("agentSchedules")
      .withIndex("by_agent", (q) => q.eq("agentId", agentId))
      .collect();
  },
});

export const updateAgentTriggers = mutation({
  args: {
    agentId: v.id("agents"),
    manualTriggers: v.object({
      assignTask: v.boolean(),
    }),
  },
  handler: async (ctx, { agentId, manualTriggers }) => {
    await getOrganizationId(ctx);
    await ctx.db.patch(agentId, { manualTriggers, updatedAt: Date.now() });
  },
});

export const getAgent = internalQuery({
  args: { agentId: v.id("agents") },
  handler: async (ctx, { agentId }) => {
    return await ctx.db.get(agentId);
  },
});
