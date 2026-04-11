"use client";

import { useEffect } from "react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { useAuth } from "@workos-inc/authkit-nextjs/components";

export function UserSync() {
  const { isAuthenticated } = useConvexAuth();
  const { user } = useAuth();
  const upsertUser = useMutation(api.users.upsertUser);
  const me = useQuery(api.teamChat.getMe);

  useEffect(() => {
    if (isAuthenticated && (user || me)) {
      const realName = user 
        ? [user.firstName, user.lastName].filter(Boolean).join(" ") 
        : me?.name;
      
      const realPicture = user?.profilePictureUrl || me?.pictureUrl;

      if (me?.userId) {
        upsertUser({
          userId: me.userId,
          name: realName || "Member",
          email: user?.email || "",
          pictureUrl: realPicture,
        });
      }
    }
  }, [isAuthenticated, user, me, upsertUser]);

  return null;
}
