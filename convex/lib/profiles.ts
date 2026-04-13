import { QueryCtx } from "../_generated/server";

/**
 * Busca perfis de usuários em lote para evitar queries N+1.
 * @param ctx Contexto de query do Convex
 * @param userIds Lista de IDs de usuários (WorkOS/Identity)
 * @returns Um objeto mapeando userId para os dados do perfil
 */
export async function getProfiles(ctx: QueryCtx, userIds: string[]) {
  const uniqueIds = [...new Set(userIds)];
  
  const users = await Promise.all(
    uniqueIds.map((userId) =>
      ctx.db
        .query("users")
        .withIndex("by_userId", (q) => q.eq("userId", userId))
        .unique()
    )
  );

  const profileMap: Record<string, { name: string; pictureUrl?: string }> = {};

  users.forEach((user, index) => {
    const userId = uniqueIds[index];
    profileMap[userId] = {
      name: user?.name || "Unknown User",
      pictureUrl: user?.pictureUrl,
    };
  });

  return profileMap;
}
