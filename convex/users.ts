import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/**
 * Cria ou atualiza um perfil de usuário.
 */
export const upsertUser = mutation({
  args: {
    userId: v.string(),
    name: v.string(),
    email: v.string(),
    pictureUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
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
 * Lista todos os usuários cadastrados.
 */
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("users").collect();
  },
});
