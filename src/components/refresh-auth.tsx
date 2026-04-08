"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export const RefreshAuth = () => {
  const router = useRouter();

  useEffect(() => {
    // Add a small grace period to allow the auth state to hydrate on refresh
    const timer = setTimeout(() => {
      // Redirect to WorkOS login instead of reloading in a loop
      router.push("/sign-in");
    }, 1500);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="flex flex-col min-h-screen items-center justify-center gap-2">
      <div className="animate-spin rounded-full size-7 border-b-2 border-foreground" />
      <p className="text-sm text-muted-foreground">Redirecionando...</p>
    </div>
  );
};
