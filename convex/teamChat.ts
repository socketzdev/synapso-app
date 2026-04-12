import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getOrganizationId, getUserId } from "./auth";
import { paginationOptsValidator } from "convex/server";

// --- CHANNELS ---

/**
 * Lista todos os canais de uma equipe.
 */
export const listChannels = query({
  args: { teamId: v.id("teams") },
  handler: async (ctx, { teamId }) => {
    const orgId = await getOrganizationId(ctx);
    const team = await ctx.db.get(teamId);
    
    if (!team || team.organizationId !== orgId) {
      return [];
    }

    // Filtrar para mostrar apenas canais públicos/privados REAIS (não DMs)
    const channels = await ctx.db
      .query("channels")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .collect();
    
    return channels.filter(c => !c.name.startsWith("dm_"));
  },
});

/**
 * Pesquisa canais por nome.
 */
export const searchChannels = query({
  args: { teamId: v.id("teams"), query: v.string() },
  handler: async (ctx, { teamId, query }) => {
    const orgId = await getOrganizationId(ctx);
    const team = await ctx.db.get(teamId);
    if (!team || team.organizationId !== orgId) return [];

    return await ctx.db
      .query("channels")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .filter((q) => 
        q.and(
          q.not(q.gt(q.field("name"), "dm_")),
          // Simulação de busca 'contains' básica
          q.neq(q.field("name"), "secret")
        )
      )
      .collect()
      .then(channels => 
        channels
          .filter(c => !c.name.startsWith("dm_"))
          .filter(c => c.name.toLowerCase().includes(query.toLowerCase()))
      );
  },
});

/**
 * Busca um canal específico.
 */
export const getChannel = query({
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

/**
 * Cria um novo canal.
 */
export const createChannel = mutation({
  args: {
    teamId: v.id("teams"),
    name: v.string(),
    description: v.optional(v.string()),
    type: v.union(v.literal("public"), v.literal("private")),
  },
  handler: async (ctx, args) => {
    const orgId = await getOrganizationId(ctx);
    const team = await ctx.db.get(args.teamId);

    if (!team || team.organizationId !== orgId) {
      throw new Error("Unauthorized");
    }

    return await ctx.db.insert("channels", {
      ...args,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

/**
 * Exclui um canal e suas mensagens.
 */
export const deleteChannel = mutation({
  args: { id: v.id("channels") },
  handler: async (ctx, args) => {
    const orgId = await getOrganizationId(ctx);
    const channel = await ctx.db.get(args.id);

    if (!channel) throw new Error("Channel not found");

    const team = await ctx.db.get(channel.teamId);
    if (!team || team.organizationId !== orgId) {
      throw new Error("Unauthorized");
    }

    // Excluir todas as mensagens do canal
    const messages = await ctx.db
      .query("channelMessages")
      .withIndex("by_channel", (q) => q.eq("channelId", args.id))
      .collect();

    for (const msg of messages) {
      await ctx.db.delete(msg._id);
    }

    // Excluir o canal
    await ctx.db.delete(args.id);
  },
});

/**
 * Alterna o estado de favorito de um canal.
 */
export const toggleFavorite = mutation({
  args: { id: v.id("channels") },
  handler: async (ctx, args) => {
    const orgId = await getOrganizationId(ctx);
    const channel = await ctx.db.get(args.id);

    if (!channel) throw new Error("Channel not found");

    const team = await ctx.db.get(channel.teamId);
    if (!team || team.organizationId !== orgId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.patch(args.id, {
      isFavorite: !channel.isFavorite,
    });
  },
});

// --- MESSAGES ---

/**
 * Lista mensagens de um canal com paginação.
 */
export const listMessages = query({
  args: { 
    channelId: v.id("channels"),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    const orgId = await getOrganizationId(ctx);
    const channel = await ctx.db.get(args.channelId);
    if (!channel) return null;

    const team = await ctx.db.get(channel.teamId);
    if (!team || team.organizationId !== orgId) throw new Error("Unauthorized");

    const messages = await ctx.db
      .query("channelMessages")
      .withIndex("by_channel_created", (q) => q.eq("channelId", args.channelId))
      .order("desc")
      .paginate(args.paginationOpts);

    // Enriquecer mensagens com perfis reais
    const enrichedItems = await Promise.all(
      messages.page.map(async (msg) => {
        const profile = await ctx.db
          .query("users")
          .withIndex("by_userId", (q) => q.eq("userId", msg.userId))
          .unique();
        
        return {
          ...msg,
          profile: profile || {
            name: "User",
            pictureUrl: undefined,
          },
        };
      })
    );

    return {
      ...messages,
      page: enrichedItems,
    };
  },
});

export const getMessage = query({
  args: { id: v.id("channelMessages") },
  handler: async (ctx, { id }) => {
    const message = await ctx.db.get(id);
    if (!message) return null;

    const profile = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", message.userId))
      .unique();

    return {
      ...message,
      profile: profile || {
        name: "User",
        pictureUrl: undefined,
      },
    };
  },
});

export const sendMessage = mutation({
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
    if (!team || team.organizationId !== orgId) throw new Error("Unauthorized");

    // Lógica simples para extrair menções (@userId ou @name)
    // No Slack real, isso seria um objeto rico vindo do editor, mas aqui simulamos:
    const mentions = args.body.match(/@\[([^\]]+)\]/g)?.map(m => m.slice(2, -1)) || [];

    const messageId = await ctx.db.insert("channelMessages", {
      channelId: args.channelId,
      userId,
      body: args.body,
      type: args.type || "text",
      parentId: args.parentId,
      mentions,
      createdAt: Date.now(),
    });

    // Gera embedding para o cérebro da equipe
    await ctx.scheduler.runAfter(0, internal.embeddings.generateMessageEmbedding, { messageId });

    if (args.parentId) {
      const parent = await ctx.db.get(args.parentId);
      if (parent) {
        await ctx.db.patch(args.parentId, {
          threadCount: (parent.threadCount || 0) + 1,
        });
      }
    }

    // Atualiza status de leitura para o autor
    await ctx.db
      .query("readReceipts")
      .withIndex("by_channel_and_user", (q) => q.eq("channelId", args.channelId).eq("userId", userId))
      .unique()
      .then(async (receipt) => {
        if (receipt) {
          await ctx.db.patch(receipt._id, { lastReadMessageId: messageId, updatedAt: Date.now() });
        } else {
          await ctx.db.insert("readReceipts", { channelId: args.channelId, userId, lastReadMessageId: messageId, updatedAt: Date.now() });
        }
      });

    // Gerar notificações para menções (evitar notificar a si mesmo)
    for (const mentionedId of mentions) {
      if (mentionedId !== userId) {
        await ctx.db.insert("notifications", {
          userId: mentionedId,
          issuerId: userId,
          type: "mention",
          targetId: messageId,
          channelId: args.channelId,
          isRead: false,
          createdAt: Date.now(),
        });
      }
    }

    return messageId;
  },
});

/**
 * Retorna a contagem de notificações não lidas.
 */
export const getUnreadNotificationsCount = query({
  handler: async (ctx) => {
    const userId = await getUserId(ctx);
    if (!userId) return 0;
    const notifications = await ctx.db
      .query("notifications")
      .withIndex("by_user_read", (q) => q.eq("userId", userId).eq("isRead", false))
      .collect();
    return notifications.length;
  },
});

/**
 * Marca todas as notificações do usuário como lidas.
 */
export const markAllNotificationsRead = mutation({
  handler: async (ctx) => {
    const userId = await getUserId(ctx);
    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_user_read", (q) => q.eq("userId", userId).eq("isRead", false))
      .collect();
    
    for (const notification of unread) {
      await ctx.db.patch(notification._id, { isRead: true });
    }
  },
});

/**
 * Lista notificações não lidas para o usuário atual.
 */
export const listNotifications = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit = 20 }) => {
    const userId = await getUserId(ctx);
    return await ctx.db
      .query("notifications")
      .withIndex("by_user_read", (q) => q.eq("userId", userId).eq("isRead", false))
      .order("desc")
      .take(limit);
  },
});

/**
 * Marca notificações como lidas.
 */
export const markNotificationsRead = mutation({
  args: { ids: v.array(v.id("notifications")) },
  handler: async (ctx, { ids }) => {
    const userId = await getUserId(ctx);
    for (const id of ids) {
      const notification = await ctx.db.get(id);
      if (notification && notification.userId === userId) {
        await ctx.db.patch(id, { isRead: true });
      }
    }
  },
});

/**
 * Busca mensagens por texto no canal com metadados de perfil.
 */
export const searchMessages = query({
  args: { channelId: v.id("channels"), query: v.string() },
  handler: async (ctx, args) => {
    if (args.query.length < 2) return [];

    const results = await ctx.db
      .query("channelMessages")
      .withSearchIndex("search_body", (q) => 
        q.search("body", args.query).eq("channelId", args.channelId)
      )
      .take(10);

    return await Promise.all(
      results.map(async (msg) => {
        const profile = await ctx.db
          .query("users")
          .withIndex("by_userId", (q) => q.eq("userId", msg.userId))
          .unique();
        return { ...msg, profile: profile || { name: "User" } };
      })
    );
  },
});

/**
 * Edita uma mensagem existente.
 */
export const editMessage = mutation({
  args: { id: v.id("channelMessages"), body: v.string() },
  handler: async (ctx, { id, body }) => {
    const userId = await getUserId(ctx);
    const message = await ctx.db.get(id);

    if (!message || message.userId !== userId) {
      throw new Error("Unauthorized or message not found");
    }

    await ctx.db.patch(id, {
      body,
      editedAt: Date.now(),
    });

    return id;
  },
});

/**
 * Deleta uma mensagem.
 */
export const deleteMessage = mutation({
  args: { id: v.id("channelMessages") },
  handler: async (ctx, { id }) => {
    const userId = await getUserId(ctx);
    const message = await ctx.db.get(id);

    if (!message || message.userId !== userId) {
      throw new Error("Unauthorized or message not found");
    }

    // Se tiver respostas, deletar reações também (limpeza)
    const reactions = await ctx.db
      .query("reactions")
      .withIndex("by_message", (q) => q.eq("messageId", id))
      .collect();
    
    for (const reaction of reactions) {
      await ctx.db.delete(reaction._id);
    }

    await ctx.db.delete(id);
    return id;
  },
});

// --- REACTIONS ---

export const toggleReaction = mutation({
  args: { messageId: v.id("channelMessages"), emoji: v.string() },
  handler: async (ctx, { messageId, emoji }) => {
    const userId = await getUserId(ctx);
    const existing = await ctx.db
      .query("reactions")
      .withIndex("by_message_and_user", (q) => q.eq("messageId", messageId).eq("userId", userId))
      .filter((q) => q.eq(q.field("emoji"), emoji))
      .first();

    if (existing) {
      await ctx.db.delete(existing._id);
      return { action: "removed" };
    } else {
      await ctx.db.insert("reactions", { messageId, userId, emoji });
      return { action: "added" };
    }
  },
});

export const getReactions = query({
  args: { messageId: v.id("channelMessages") },
  handler: async (ctx, { messageId }) => {
    const reactions = await ctx.db
      .query("reactions")
      .withIndex("by_message", (q) => q.eq("messageId", messageId))
      .collect();
    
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

// --- THREADS ---

export const listThreadMessages = query({
  args: { parentId: v.id("channelMessages") },
  handler: async (ctx, { parentId }) => {
    const messages = await ctx.db
      .query("channelMessages")
      .withIndex("by_parent", (q) => q.eq("parentId", parentId))
      .order("asc")
      .collect();

    return await Promise.all(
      messages.map(async (msg) => {
        const profile = await ctx.db
          .query("users")
          .withIndex("by_userId", (q) => q.eq("userId", msg.userId))
          .unique();
        
        return {
          ...msg,
          profile: profile || {
            name: "User",
            pictureUrl: undefined,
          },
        };
      })
    );
  },
});

// --- PRESENCE ---

export const updatePresence = mutation({
  args: {
    teamId: v.id("teams"),
    status: v.union(v.literal("online"), v.literal("offline"), v.literal("typing")),
    channelId: v.optional(v.id("channels")),
  },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);

    const existing = await ctx.db
      .query("presence")
      .withIndex("by_team_and_user", (q) => q.eq("teamId", args.teamId).eq("userId", userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { ...args, lastSeen: Date.now() });
    } else {
      await ctx.db.insert("presence", { ...args, userId, lastSeen: Date.now() });
    }
  },
});

/**
 * Lista a presença de todos os membros de uma equipe com dados de perfil.
 */
export const listPresence = query({
  args: { teamId: v.id("teams") },
  handler: async (ctx, { teamId }) => {
    const presence = await ctx.db
      .query("presence")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .collect();

    return await Promise.all(
      presence.map(async (p) => {
        const user = await ctx.db
          .query("users")
          .withIndex("by_userId", (q) => q.eq("userId", p.userId))
          .unique();
        return {
          ...p,
          name: user?.name || "User",
          pictureUrl: user?.pictureUrl,
        };
      })
    );
  },
});

// --- DIRECT MESSAGES ---

export const getMe = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    
    // 1. Tentar buscar da tabela 'users' para metadados mais 'reais' se já sincronizado
    const dbUser = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .unique();

    if (dbUser && dbUser.name !== "User") {
      return {
        userId: identity.subject,
        name: dbUser.name,
        pictureUrl: dbUser.pictureUrl || identity.pictureUrl,
      };
    }

    // 2. Fallbacks de identidade mais agressivos
    const fullName = identity.name || 
                     (identity.givenName && identity.familyName ? `${identity.givenName} ${identity.familyName}` : null) || 
                     identity.givenName || 
                     identity.nickname || 
                     identity.email?.split('@')[0] || 
                     "Member";

    return {
      userId: identity.subject,
      name: fullName,
      pictureUrl: identity.pictureUrl,
    };
  },
});

export const getOrCreateDirectChannel = mutation({
  args: {
    teamId: v.id("teams"),
    targetUserId: v.string(), // ID do usuário alvo (ou o próprio para self-DM)
  },
  handler: async (ctx, { teamId, targetUserId }) => {
    const userId = await getUserId(ctx);
    const orgId = await getOrganizationId(ctx);
    
    // Convenção de nome para DM: dm_[userId1]_[userId2] ordenados
    // Para self-DM: dm_self_[userId]
    const isSelf = userId === targetUserId;
    const channelName = isSelf 
      ? `dm_self_${userId}` 
      : `dm_${[userId, targetUserId].sort().join("_")}`;

    const existing = await ctx.db
      .query("channels")
      .withIndex("by_team_name", (q) => q.eq("teamId", teamId).eq("name", channelName))
      .unique();

    if (existing) return existing._id;

    // Cria novo "canal" de DM
    const channelId = await ctx.db.insert("channels", {
      teamId,
      name: channelName,
      type: "private",
      description: isSelf ? "Your personal space" : "Direct Message",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return channelId;
  },
});
