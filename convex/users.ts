import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getUserId } from "./auth";

/**
 * Cria ou atualiza um perfil de usuário. (Chamado no login/onboarding)
 */
export const upsertUser = mutation({
  args: {
    userId: v.string(),
    name: v.string(),
    email: v.string(),
    pictureUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Segurança: Somente o sistema ou o próprio usuário pode se "upsertar"
    // Em produção, isso deve ser validado via token de identidade
    const existing = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        name: args.name,
        email: args.email,
        pictureUrl: args.pictureUrl,
        updatedAt: Date.now(),
      });
      return existing._id;
    } else {
      return await ctx.db.insert("users", {
        ...args,
        updatedAt: Date.now(),
      });
    }
  },
});

/**
 * Busca um perfil de usuário pelo seu ID externo (Clerk/WorkOS).
 */
export const getByUserId = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    return await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
  },
});

/**
 * Busca múltiplos perfis de usuário pelos seus IDs externos.
 */
export const getByIds = query({
  args: { userIds: v.array(v.string()) },
  handler: async (ctx, { userIds }) => {
    const results = [];
    for (const userId of userIds) {
      const user = await ctx.db
        .query("users")
        .withIndex("by_userId", (q) => q.eq("userId", userId))
        .unique();
      if (user) results.push(user);
    }
    return results;
  },
});

/**
 * Atualiza campos específicos do perfil do usuário.
 * SEGURANÇA: Validado para permitir apenas edição do próprio perfil.
 */
export const updateProfile = mutation({
  args: {
    userId: v.string(),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    managerId: v.optional(v.string()),
    department: v.optional(v.string()),
    timezone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const authenticatedUserId = await getUserId(ctx);
    
    if (authenticatedUserId !== args.userId) {
      throw new Error("Security Alert: Unauthorized attempt to modify another user's profile");
    }

    const { userId, ...fields } = args;
    const existing = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();

    if (!existing) throw new Error("User not found");

    await ctx.db.patch(existing._id, {
      ...fields,
      updatedAt: Date.now(),
    });
  },
});

/**
 * Busca o perfil completo do usuário.
 */
export const getFullProfile = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();

    if (!user) return null;

    let manager = null;
    if (user.managerId) {
      manager = await ctx.db
        .query("users")
        .withIndex("by_userId", (q) => q.eq("userId", user.managerId!))
        .unique();
    }

    const priorityTasks = [];
    if (user.priorityTaskIds) {
      for (const taskId of user.priorityTaskIds) {
        const task = await ctx.db.get(taskId);
        if (task) priorityTasks.push(task);
      }
    }

    return {
      ...user,
      managerName: manager?.name,
      priorityTasks,
    };
  },
});

/**
 * Adiciona uma tarefa à lista de prioridades do perfil.
 * SEGURANÇA: Validado para permitir apenas o dono do perfil gerenciar prioridades.
 */
export const addPriorityTask = mutation({
  args: { userId: v.string(), taskId: v.id("tasks") },
  handler: async (ctx, { userId, taskId }) => {
    const authenticatedUserId = await getUserId(ctx);
    
    if (authenticatedUserId !== userId) {
      throw new Error("Security Alert: Unauthorized attempt to manage another user's priorities");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();

    if (!user) throw new Error("User not found");

    const priorityTaskIds = user.priorityTaskIds || [];
    if (!priorityTaskIds.includes(taskId)) {
      await ctx.db.patch(user._id, {
        priorityTaskIds: [...priorityTaskIds, taskId],
        updatedAt: Date.now(),
      });
    }
  },
});

/**
 * Lista todos os usuários cadastrados.
 */
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("users").collect();
  },
});
